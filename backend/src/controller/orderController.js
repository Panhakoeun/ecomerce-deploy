import Order from "../model/Order.js";
import OrderItem from "../model/OrderItem.js";
import Product from "../model/Product.js";
import User from "../model/User.js";
import sequelize from "../config/sequelize.js";

export const createOrder = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { products, shippingAddress } = req.body;
    let totalAmount = 0;
    const orderProducts = [];

    for (const item of products) {
      const product = await Product.findByPk(item.product, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!product) {
        await transaction.rollback();
        return res
          .status(404)
          .json({ message: `Product ${item.product} not found` });
      }

      if (product.stock < item.quantity) {
        await transaction.rollback();
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${product.name}` });
      }

      // Reduce stock
      product.stock -= item.quantity;
      await product.save({ transaction });

      const price = parseFloat(product.price);
      totalAmount += price * item.quantity;

      orderProducts.push({
        productId: product.id,
        quantity: item.quantity,
        price: price,
      });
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
