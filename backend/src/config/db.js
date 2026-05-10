import sequelize from "./sequelize.js";

// Import models
import User from "../model/User.js";
import Product from "../model/Product.js";
import Order from "../model/Order.js";
import OrderItem from "../model/OrderItem.js";

const models = { User, Product, Order, OrderItem };

// Set up associations
Object.values(models).forEach((model) => {
  if (model.associate) {
    model.associate(models);
  }
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL connected");

    // Sync database (create tables if they don't exist)
    await sequelize.sync({ force: false });
    console.log("Database synced");
  } catch (error) {
    console.error("Unable to connect to the database:", error);
    process.exit(1);
  }
};

export { sequelize, connectDB, models };
export default connectDB;
