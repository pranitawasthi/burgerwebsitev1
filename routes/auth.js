import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Register customer
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if(!name || !email || !password) return res.status(400).json({ success:false, message: "Missing fields" });

  try {
    const exists = await User.findOne({ email });
    if(exists) return res.status(400).json({ success:false, message: "Email taken" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: "customer" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);

    res.json({ success:true, message: "Registered", data: { user: { name: user.name, email: user.email, role: user.role, id: user._id }, token } });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

// Register shop owner (with secret)
router.post("/register-shop", async (req, res) => {
  const { name, email, password, secret } = req.body;
  if(secret !== process.env.SHOP_SECRET) return res.status(403).json({ success:false, message: "Invalid secret" });
  if(!name || !email || !password) return res.status(400).json({ success:false, message: "Missing fields" });

  try {
    const exists = await User.findOne({ email });
    if(exists) return res.status(400).json({ success:false, message: "Email taken" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: "shopOwner" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);

    res.json({ success:true, message: "Shop owner registered", data: { user: { name: user.name, email: user.email, role: user.role, id: user._id }, token } });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ success:false, message: "Missing fields" });

  try {
    const user = await User.findOne({ email });
    if(!user) return res.status(400).json({ success:false, message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if(!match) return res.status(400).json({ success:false, message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);

    res.json({ success:true, message: "Logged in", data: { user: { name: user.name, email: user.email, role: user.role, id: user._id }, token } });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

export default router;
