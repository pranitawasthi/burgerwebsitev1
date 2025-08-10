import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import bcrypt from "bcrypt";

dotenv.config();

async function seed() {
  await connectDB();

  const email = "owner@example.com";
  const exists = await User.findOne({ email });
  if(exists) {
    console.log("Shop owner already exists");
    process.exit(0);
  }

  const hashed = await bcrypt.hash("password123", 10);
  const user = new User({ name: "Shop Owner", email, password: hashed, role: "shopOwner" });
  await user.save();
  console.log("Shop owner created with email:", email, "password: password123");
  process.exit(0);
}

seed().catch(console.error);
