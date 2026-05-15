import Order from "../model/Order.js";
import OrderItem from "../model/OrderItem.js";
import Product from "../model/Product.js";
import User from "../model/User.js";
import sequelize from "../config/sequelize.js";
import {
  ensurePayPalConfigured,
  getPayPalAccessToken,
  paypalBaseUrl,
  paypalCurrency,
  paypalPublicConfig,
} from "../config/paypal.js";

const calculateOrderAmount = async (products, transaction = null) => {
  let totalAmount = 0;
  const orderProducts = [];

  for (const item of products) {
    const product = await Product.findByPk(item.product, {
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });

    if (!product) {
      const error = new Error(`Product ${item.product} not found`);
      error.statusCode = 404;
      throw error;
    }

    if (product.stock < item.quantity) {
      const error = new Error(`Insufficient stock for ${product.name}`);
      error.statusCode = 400;
      throw error;
    }

    const price = parseFloat(product.price);
    totalAmount += price * item.quantity;

    orderProducts.push({
      product,
      productId: product.id,
      quantity: item.quantity,
      price,
    });
  }

  return { totalAmount, orderProducts };
};

const fetchPayPalOrder = async (paypalOrderId) => {
  const accessToken = await getPayPalAccessToken();
  const response = await fetch(
    `${paypalBaseUrl}/v2/checkout/orders/${paypalOrderId}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to verify PayPal order");
  }

  return data;
};

const verifyPayPalOrder = async (paypalOrderId, expectedAmount, buyerId) => {
  const paypalOrder = await fetchPayPalOrder(paypalOrderId);
  const purchaseUnit = paypalOrder.purchase_units?.[0] || null;
  const capture =
    purchaseUnit?.payments?.captures?.[0] || null;
  const capturedAmount = Number(capture?.amount?.value || 0);

  return {
    paypalOrder,
    verified:
      paypalOrder.status === "COMPLETED" &&
      purchaseUnit?.custom_id === buyerId &&
      capture?.status === "COMPLETED" &&
      capture?.amount?.currency_code === paypalCurrency &&
      capturedAmount === Number(expectedAmount.toFixed(2)),
  };
};

export const getPayPalConfig = async (req, res) => {
  res.json(paypalPublicConfig);
};

export const createPayPalOrder = async (req, res) => {
  try {
    if (!ensurePayPalConfigured(res)) return;

    const { products } = req.body;
    const { totalAmount } = await calculateOrderAmount(products);

    if (totalAmount <= 0) {
      return res
        .status(400)
        .json({ message: "Order total must be greater than zero" });
    }

    const accessToken = await getPayPalAccessToken();
    const response = await fetch(`${paypalBaseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: paypalCurrency,
              value: totalAmount.toFixed(2),
            },
            custom_id: req.user.id,
          },
        ],
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      return res
        .status(response.status)
        .json({ message: data.message || "Unable to create PayPal order" });
    }

    res.json({ id: data.id });
  } catch (error) {
    res
      .status(error.statusCode || 500)
      .json({ message: error.message || "Unable to create PayPal order" });
  }
};

export const capturePayPalOrder = async (req, res) => {
  try {
    if (!ensurePayPalConfigured(res)) return;

    const accessToken = await getPayPalAccessToken();
    const response = await fetch(
      `${paypalBaseUrl}/v2/checkout/orders/${req.params.paypalOrderId}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );
    const data = await response.json();

    if (!response.ok) {
      return res
        .status(response.status)
        .json({ message: data.message || "Unable to capture PayPal order" });
    }

    res.json(data);
  } catch (error) {
    res
      .status(error.statusCode || 500)
      .json({ message: error.message || "Unable to capture PayPal order" });
  }
};

export const createOrder = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { products, shippingAddress, paypalOrderId } = req.body;
    const { totalAmount, orderProducts } = await calculateOrderAmount(
      products,
      transaction,
    );

    if (!paypalOrderId) {
      await transaction.rollback();
      return res.status(400).json({
        message: "PayPal payment is required before creating an order",
      });
    }

    if (!ensurePayPalConfigured(res)) {
      await transaction.rollback();
      return;
    }

    const { verified } = await verifyPayPalOrder(
      paypalOrderId,
      totalAmount,
      req.user.id,
    );
    if (!verified) {
      await transaction.rollback();
      return res.status(400).json({
        message: "PayPal payment could not be verified for this order",
      });
    }

    for (const item of orderProducts) {
      item.product.stock -= item.quantity;
      await item.product.save({ transaction });
    }

    const order = await Order.create({
      buyerId: req.user.id,
      totalAmount: totalAmount.toFixed(2),
      shippingStreet: shippingAddress?.street || "",
      shippingCity: shippingAddress?.city || "",
      shippingState: shippingAddress?.state || "",
      shippingZipCode: shippingAddress?.zipCode || "",
      shippingCountry: shippingAddress?.country || "",
      status: "pending",
    }, { transaction });

    // Create order items
    for (const item of orderProducts) {
      await OrderItem.create({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      }, { transaction });
    }

    await transaction.commit();

    res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { buyerId: req.user.id },
      attributes: [
        "id",
        "totalAmount",
        "status",
        "createdAt",
        "shippingCity",
        "shippingCountry",
      ],
      include: [
        {
          model: Product,
          as: "products",
          through: { attributes: ["quantity", "price"], as: "OrderItem" },
          attributes: ["name", "image", "price"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "buyer",
          attributes: ["name", "email"],
        },
        {
          model: Product,
          as: "products",
          through: { attributes: ["quantity", "price"] },
          attributes: ["name", "image", "price"],
        },
      ],
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Check if user is the buyer or admin
    if (order.buyerId !== req.user.id && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Not authorized to view this order" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Not authorized to update order status" });
    }

    order.status = status;
    await order.save();

    res.json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
