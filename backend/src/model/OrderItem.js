import { DataTypes } from "sequelize";
import sequelize from "../config/sequelize.js";

const OrderItem = sequelize.define(
  "OrderItem",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0 },
    },
  },
  {
    tableName: "order_items",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: "updatedAt",
  },
);

OrderItem.associate = (models) => {
  OrderItem.belongsTo(models.Order, {
    foreignKey: "orderId",
    as: "order",
  });
  OrderItem.belongsTo(models.Product, {
    foreignKey: "productId",
    as: "product",
  });
};

export default OrderItem;
