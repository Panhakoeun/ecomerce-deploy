import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./model/User.js";
import Product from "./model/Product.js";

// Comprehensive seed script: creates admin user + sample products
const seedAll = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log("✅ Database connected");

    // ============================================
    // 1. CREATE ADMIN USER
    // ============================================
    const adminEmail = "admin@example.com";
    const adminPassword = "admin123";
    const adminName = "Admin User";

    let admin = await User.findOne({ where: { email: adminEmail } });
    if (admin) {
      console.log("✓ Admin user already exists");
    } else {
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);

      admin = await User.create({
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
      });
      console.log("✓ Admin user created");
    }

    // ============================================
    // 2. CREATE SAMPLE PRODUCTS
    // ============================================
    const sampleProducts = [
      {
        name: "iPhone 15 Pro",
        description: "Latest Apple smartphone with A17 Pro chip, titanium design, and advanced camera system.",
        price: 999.99,
        stock: 50,
        category: "Electronics",
        image: "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium?wid=5120&hei=2880&fmt=p-jpg&qlt=80&.v=1692845702708",
        sellerId: admin.id,
      },
      {
        name: "MacBook Air M2",
        description: "Supercharged by M2 chip, 15.3-inch Liquid Retina display, all-day battery life.",
        price: 1299.00,
        stock: 30,
        category: "Electronics",
        image: "https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/macbook-air-midnight-select-20220606?wid=904&hei=840&fmt=jpeg&qlt=90&.v=1653084303021",
        sellerId: admin.id,
      },
      {
        name: "Sony WH-1000XM5",
        description: "Industry-leading noise canceling wireless headphones with exceptional sound quality.",
        price: 349.99,
        stock: 100,
        category: "Audio",
        image: "https://m.media-amazon.com/images/I/61+btxzpfDL._AC_SL1500_.jpg",
        sellerId: admin.id,
      },
      {
        name: "Nike Air Max 90",
        description: "Classic sneakers with visible Air cushioning and timeless style.",
        price: 120.00,
        stock: 75,
        category: "Footwear",
        image: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/08a8a1c0-7da4-4f58-8484-53a12a9c7e2c/air-max-90-shoes-4wWDqj.png",
        sellerId: admin.id,
      },
      {
        name: "The Legend of Zelda: Tears of the Kingdom",
        description: "Nintendo Switch game - Epic adventure in Hyrule.",
        price: 59.99,
        stock: 200,
        category: "Gaming",
        image: "https://assets.nintendo.com/image/upload/c_fill,w_300/ncom/en_US/switch/tears-of-the-kingdom/hero",
        sellerId: admin.id,
      },
      {
        name: "Kindle Paperwhite",
        description: "6.8\" display, waterproof, 16GB, ad-supported.",
        price: 139.99,
        stock: 60,
        category: "Electronics",
        image: "https://m.media-amazon.com/images/I/61f7Vb6+XAL._AC_SL1500_.jpg",
        sellerId: admin.id,
      },
      {
        name: "Levi's 501 Original Fit Jeans",
        description: "Classic straight-leg jeans with signature button fly.",
        price: 79.50,
        stock: 120,
        category: "Clothing",
        image: "https://m.media-amazon.com/images/I/71Z7j0q6xDL._AC_SL1500_.jpg",
        sellerId: admin.id,
      },
      {
        name: "Instant Pot Duo 7-in-1",
        description: "Electric pressure cooker, slow cooker, rice cooker, steamer, sauté, yogurt maker, warmer.",
        price: 89.95,
        stock: 45,
        category: "Home & Kitchen",
        image: "https://m.media-amazon.com/images/I/71W3eNQe5lL._AC_SL1500_.jpg",
        sellerId: admin.id,
      },
    ];

    // Clear existing products
    const deleted = await Product.destroy({ where: {} });
    console.log(`✓ Cleared ${deleted} existing products`);

    // Create products
    for (const product of sampleProducts) {
      await Product.create(product);
      console.log(`✓ Created: ${product.name}`);
    }

    console.log("\n" + "=".repeat(50));
    console.log("✅ SEEDING COMPLETE!");
    console.log("=".repeat(50));
    console.log(`Admin: ${adminEmail} / admin123`);
    console.log(`Register at /register to create a user account`);
    console.log("=".repeat(50));

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding:", error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

seedAll();
