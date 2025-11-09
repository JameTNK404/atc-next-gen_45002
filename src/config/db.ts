import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri || uri.includes("<user>") || uri.includes("<password>")) {
      console.log("⚠️  MongoDB URI not configured properly in .env file");
      console.log("⚠️  Server will run without database connection");
      console.log("⚠️  Please update MONGO_URI in .env with your MongoDB Atlas credentials");
      return;
    }
    await mongoose.connect(uri);
    console.log("✅ MongoDB Connected Successfully");
  } catch (err) {
    console.error("❌ DB Connection Error:", err);
    console.log("⚠️  Server will continue running without database");
  }
};

export default connectDB;
