import { DataTypes } from "sequelize";
import sequelize from "../config/sequelize.js";

const Order = sequelize.define(
  "Order",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    buyerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    status: {
      type: DataTypes.ENUM(
        "pending",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ),
      defaultValue: "pending",
    },
    shippingStreet: {
      type: DataTypes.STRING,
    },
    shippingCity: {
      type: DataTypes.STRING,
    },
    shippingState: {
      type: DataTypes.STRING,
    },
    shippingZipCode: {
      type: DataTypes.STRING,
    },
    shippingCountry: {
      type: DataTypes.STRING,
    },
  },
  {
    tableName: "orders",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: "updatedAt",
  },
);

Order.associate = (models) => {
  Order.belongsTo(models.User, {
    foreignKey: "buyerId",
    as: "buyer",
  });
  Order.hasMany(models.OrderItem, {
    foreignKey: "orderId",
    as: "orderItems",
  });
  Order.belongsToMany(models.Product, {
    through: models.OrderItem,
    foreignKey: "orderId",
    otherKey: "productId",
    as: "products",
  });
};

export default Order;
