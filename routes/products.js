import express from "express";
import multer from "multer";
import fs from "fs";
import Product from "../models/Product.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";
import path from "path";

const router = express.Router();

const storage = multer.diskStorage({
  destination(req, file, cb) { cb(null, "uploads/"); },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  }
});
const upload = multer({ storage });

// Create product (shopOwner)
router.post("/", authMiddleware, roleMiddleware(["shopOwner"]), upload.single("image"), async (req, res) => {
  try {
    const { name, price, description } = req.body;
    if (!name || !price) return res.status(400).json({ success:false, message: "Missing fields" });
    const imagePath = req.file ? "/" + req.file.path.replace(/\\/g,"/") : null;

    const product = await Product.create({ name, price, description, image: imagePath });
    res.json({ success:true, message: "Product created", data: product });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

// List products (public)
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ success:true, data: products });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

// Update product (shopOwner)
router.patch("/:id", authMiddleware, roleMiddleware(["shopOwner"]), upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    if(req.file) updates.image = "/" + req.file.path.replace(/\\/g,"/");

    const product = await Product.findById(id);
    if(!product) return res.status(404).json({ success:false, message: "Not found" });

    if(updates.image && product.image) {
      const oldPath = product.image.replace("/", "");
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    Object.assign(product, updates);
    await product.save();
    res.json({ success:true, message: "Product updated", data: product });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

// Delete product (shopOwner)
router.delete("/:id", authMiddleware, roleMiddleware(["shopOwner"]), async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if(!product) return res.status(404).json({ success:false, message: "Not found" });

    if(product.image) {
      const imgPath = product.image.replace("/", "");
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await product.remove();
    res.json({ success:true, message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

export default router;
