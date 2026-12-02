import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Product from "./models/Product.js";
import Order from "./models/Order.js";

dotenv.config();

const catalogItems = [
  // ELECTRONICS (15 items)
  { title: "Keychron K2 Pro Mechanical Keyboard", category: "Electronics", brand: "Keychron", price: 8499, stock: 22, rating: 4.8, reviews: 142, img: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600" },
  { title: "Sony WH-1000XM5 ANC Headphones", category: "Electronics", brand: "Sony", price: 26990, stock: 12, rating: 4.9, reviews: 310, img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600" },
  { title: "Logitech MX Master 3S Wireless Mouse", category: "Electronics", brand: "Logitech", price: 8995, stock: 30, rating: 4.8, reviews: 215, img: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600" },
  { title: "Apple AirPods Pro (2nd Gen USB-C)", category: "Electronics", brand: "Apple", price: 22900, stock: 15, rating: 4.9, reviews: 412, img: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600" },
  { title: "Samsung 27-Inch Odyssey G5 144Hz Monitor", category: "Electronics", brand: "Samsung", price: 21499, stock: 8, rating: 4.6, reviews: 98, img: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600" },
  { title: "Anker 737 Power Bank 24,000mAh 140W", category: "Electronics", brand: "Anker", price: 11999, stock: 19, rating: 4.7, reviews: 134, img: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600" },
  { title: "Nothing Ear (a) Wireless Earbuds", category: "Electronics", brand: "Nothing", price: 7999, stock: 27, rating: 4.5, reviews: 88, img: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600" },
  { title: "ASUS ROG Strix USB-C NVMe Enclosure", category: "Electronics", brand: "ASUS", price: 3499, stock: 35, rating: 4.6, reviews: 54, img: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600" },
  { title: "JBL Flip 6 Portable Waterproof Speaker", category: "Electronics", brand: "JBL", price: 9999, stock: 21, rating: 4.7, reviews: 276, img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600" },
  { title: "SanDisk Extreme 1TB Portable SSD", category: "Electronics", brand: "SanDisk", price: 8799, stock: 24, rating: 4.8, reviews: 190, img: "https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=600" },
  { title: "Garmin Forerunner 255 GPS Running Watch", category: "Electronics", brand: "Garmin", price: 29990, stock: 7, rating: 4.8, reviews: 67, img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600" },
  { title: "Elgato Stream Deck MK.2 Studio Controller", category: "Electronics", brand: "Elgato", price: 14499, stock: 11, rating: 4.9, reviews: 112, img: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600" },
  { title: "Razer DeathAdder V3 Pro Gaming Mouse", category: "Electronics", brand: "Razer", price: 12499, stock: 14, rating: 4.7, reviews: 156, img: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600" },
  { title: "Belkin 3-in-1 MagSafe Wireless Charger", category: "Electronics", brand: "Belkin", price: 11500, stock: 16, rating: 4.6, reviews: 79, img: "https://images.unsplash.com/photo-1586816879360-004f5b0c51e5?w=600" },
  { title: "Fujifilm Instax Mini 12 Instant Camera", category: "Electronics", brand: "Fujifilm", price: 6499, stock: 20, rating: 4.7, reviews: 203, img: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600" },

  // FASHION (13 items)
  { title: "420 GSM Oversized Heavyweight Hoodie", category: "Fashion", brand: "UrbanThread", price: 2199, stock: 45, rating: 4.6, reviews: 92, img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600" },
  { title: "Classic White Leather Low-Top Sneakers", category: "Fashion", brand: "StrideLab", price: 3499, stock: 28, rating: 4.7, reviews: 164, img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600" },
  { title: "Water-Resistant Tech Commuter Backpack", category: "Fashion", brand: "NomadGear", price: 4299, stock: 19, rating: 4.8, reviews: 118, img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600" },
  { title: "Selvedge Slim-Tapered Indigo Denim Jeans", category: "Fashion", brand: "DenimCo", price: 2999, stock: 32, rating: 4.5, reviews: 74, img: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600" },
  { title: "Polarized Wayfarer Acetate Sunglasses", category: "Fashion", brand: "SunCraft", price: 1799, stock: 50, rating: 4.6, reviews: 141, img: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600" },
  { title: "Supima Cotton Essential Crewneck Tee (Pack of 2)", category: "Fashion", brand: "UrbanThread", price: 1499, stock: 60, rating: 4.7, reviews: 229, img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600" },
  { title: "Quilted Lightweight Olive Bomber Jacket", category: "Fashion", brand: "NorthPeak", price: 3899, stock: 17, rating: 4.6, reviews: 63, img: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600" },
  { title: "Full-Grain Leather Minimalist Bifold Wallet", category: "Fashion", brand: "HideCraft", price: 1299, stock: 42, rating: 4.8, reviews: 185, img: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600" },
  { title: "Merino Wool Ribbed Winter Beanie", category: "Fashion", brand: "NorthPeak", price: 899, stock: 55, rating: 4.5, reviews: 49, img: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=600" },
  { title: "Chronograph Stainless Steel Mesh Watch", category: "Fashion", brand: "Aurelia", price: 5499, stock: 14, rating: 4.7, reviews: 108, img: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600" },
  { title: "Breathable Mesh Ultralight Running Shoes", category: "Fashion", brand: "StrideLab", price: 4199, stock: 23, rating: 4.8, reviews: 197, img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600" },
  { title: "Linen Relaxed-Fit Mandarin Collar Shirt", category: "Fashion", brand: "UrbanThread", price: 1999, stock: 34, rating: 4.6, reviews: 82, img: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600" },
  { title: "Canvas Weekender Duffel Travel Bag", category: "Fashion", brand: "NomadGear", price: 3299, stock: 20, rating: 4.7, reviews: 91, img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600" },

  // HOME (12 items)
  { title: "Nordic Matte Ceramic Desk & Bedside Lamp", category: "Home", brand: "CasaNord", price: 2499, stock: 24, rating: 4.7, reviews: 84, img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600" },
  { title: "Ergonomic Mesh Lumbar Office Chair", category: "Home", brand: "ErgoWork", price: 12999, stock: 10, rating: 4.8, reviews: 152, img: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=600" },
  { title: "Pour-Over Borosilicate Glass Coffee Maker", category: "Home", brand: "BrewCraft", price: 1899, stock: 36, rating: 4.8, reviews: 210, img: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600" },
  { title: "Solid Walnut Monitor Riser Desk Shelf", category: "Home", brand: "ErgoWork", price: 3499, stock: 18, rating: 4.7, reviews: 95, img: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600" },
  { title: "Ultrasonic Aromatherapy Essential Oil Diffuser", category: "Home", brand: "CasaNord", price: 1599, stock: 40, rating: 4.5, reviews: 128, img: "https://images.unsplash.com/photo-1602928321679-560bb453f190?w=600" },
  { title: "Cast Iron Pre-Seasoned Skillet (12-Inch)", category: "Home", brand: "ChefForge", price: 2299, stock: 29, rating: 4.9, reviews: 314, img: "https://images.unsplash.com/photo-1584990347449-a5d9f800a783?w=600" },
  { title: "HEPA H13 True Air Purifier for Bedroom", category: "Home", brand: "PureAir", price: 8999, stock: 13, rating: 4.7, reviews: 167, img: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600" },
  { title: "Woven Cotton Chunky Knit Throw Blanket", category: "Home", brand: "CasaNord", price: 2799, stock: 22, rating: 4.6, reviews: 73, img: "https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?w=600" },
  { title: "Electric Gooseneck Precision Kettle (0.9L)", category: "Home", brand: "BrewCraft", price: 4599, stock: 16, rating: 4.8, reviews: 144, img: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600" },
  { title: "Minimalist Silent Non-Ticking Wall Clock", category: "Home", brand: "CasaNord", price: 1299, stock: 48, rating: 4.5, reviews: 89, img: "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=600" },
  { title: "Self-Watering Ceramic Indoor Planter Trio", category: "Home", brand: "GreenNest", price: 1499, stock: 31, rating: 4.6, reviews: 62, img: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600" },
  { title: "Smart Wi-Fi RGBIC Ambient Desk Light Bar", category: "Home", brand: "LumiTech", price: 2999, stock: 25, rating: 4.7, reviews: 119, img: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600" },

  // BOOKS (10 items)
  { title: "Designing Data-Intensive Applications", category: "Books", brand: "O'Reilly Media", price: 1650, stock: 35, rating: 4.9, reviews: 420, img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600" },
  { title: "Clean Code: Agile Software Craftsmanship", category: "Books", brand: "Pearson", price: 1299, stock: 40, rating: 4.8, reviews: 380, img: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600" },
  { title: "System Design Interview – An Insider's Guide", category: "Books", brand: "ByteByteGo", price: 1899, stock: 28, rating: 4.9, reviews: 295, img: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600" },
  { title: "Atomic Habits by James Clear (Hardcover)", category: "Books", brand: "Penguin", price: 549, stock: 75, rating: 4.9, reviews: 890, img: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600" },
  { title: "Introduction to Algorithms (CLRS 4th Ed.)", category: "Books", brand: "MIT Press", price: 3299, stock: 15, rating: 4.8, reviews: 210, img: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600" },
  { title: "The Pragmatic Programmer (20th Anniversary)", category: "Books", brand: "Addison-Wesley", price: 1499, stock: 33, rating: 4.9, reviews: 340, img: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600" },
  { title: "Deep Work by Cal Newport", category: "Books", brand: "Grand Central", price: 449, stock: 64, rating: 4.7, reviews: 512, img: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600" },
  { title: "Computer Networking: A Top-Down Approach", category: "Books", brand: "Pearson", price: 1199, stock: 22, rating: 4.7, reviews: 178, img: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600" },
  { title: "Zero to One by Peter Thiel", category: "Books", brand: "Crown Business", price: 499, stock: 58, rating: 4.6, reviews: 430, img: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=600" },
  { title: "Operating System Concepts (10th Edition)", category: "Books", brand: "Wiley", price: 1399, stock: 26, rating: 4.6, reviews: 145, img: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600" },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
    ]);

    const users = await User.create([
      {
        name: "Lalit Admin",
        email: "admin@shopsphere.com",
        password: "Password@123",
        role: "admin",
      },
      {
        name: "Aarav Sharma",
        email: "tech@shopsphere.com",
        password: "Password@123",
        role: "seller",
        storeName: "VoltTech Electronics",
      },
      {
        name: "Meera Verma",
        email: "style@shopsphere.com",
        password: "Password@123",
        role: "seller",
        storeName: "UrbanThread & Living",
      },
      {
        name: "Rohan Das",
        email: "customer@shopsphere.com",
        password: "Password@123",
        role: "customer",
      },
    ]);

    const [, sellerTech, sellerLifestyle, customer] = users;

    const productDocs = catalogItems.map((item, idx) => ({
      seller: item.category === "Electronics" ? sellerTech._id : sellerLifestyle._id,
      title: item.title,
      description: `Authentic ${item.brand} ${item.title}. Engineered for everyday durability, backed by verified seller warranty and fast dispatch.`,
      category: item.category,
      brand: item.brand,
      price: item.price,
      stock: idx === 11 ? 0 : item.stock, // 1 item out-of-stock to showcase badge state
      ratingsAverage: item.rating,
      ratingsCount: item.reviews,
      images: [{ url: item.img, public_id: `seed_prod_${idx + 1}` }],
    }));

    const createdProducts = await Product.create(productDocs);

    await Order.create([
      {
        customer: customer._id,
        items: [
          {
            product: createdProducts[0]._id,
            seller: sellerTech._id,
            title: createdProducts[0].title,
            quantity: 2,
            price: createdProducts[0].price,
            fulfillmentStatus: "Delivered",
          },
          {
            product: createdProducts[1]._id,
            seller: sellerTech._id,
            title: createdProducts[1].title,
            quantity: 1,
            price: createdProducts[1].price,
            fulfillmentStatus: "Shipped",
          },
          {
            product: createdProducts[15]._id,
            seller: sellerLifestyle._id,
            title: createdProducts[15].title,
            quantity: 3,
            price: createdProducts[15].price,
            fulfillmentStatus: "Processing",
          },
        ],
        shippingAddress: {
          street: "GE Road, NIT Raipur",
          city: "Raipur",
          state: "Chhattisgarh",
          postalCode: "492010",
        },
        totalAmount: createdProducts[0].price * 2 + createdProducts[1].price + createdProducts[15].price * 3,
        paymentGateway: "razorpay",
        paymentOrderId: "order_seed_50cat_01",
        paymentId: "pay_seed_50cat_01",
        paymentStatus: "Paid",
      },
    ]);

    console.log(`Successfully seeded ${createdProducts.length} products across 4 categories!`);
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seedDatabase();