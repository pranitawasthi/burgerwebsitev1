import express from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Place order (customer)
router.post("/", authMiddleware, roleMiddleware(["customer"]), async (req, res) => {
  const { items } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ success:false, message: "Invalid items" });

  try {
    const productIds = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });

    let total = 0;
    const orderItems = items.map(i => {
      const p = products.find(prod => prod._id.toString() === i.productId);
      if(!p) throw new Error("Invalid product in order");
      const price = p.price;
      const sub = price * i.quantity;
      total += sub;
      return { product: p._id, quantity: i.quantity, price, name: p.name };
    });

    const order = await Order.create({
      customerId: req.user.id,
      items: orderItems,
      total,
      status: "pending"
    });

    // Notify shop owners
    const io = req.app.get("io");
    io.to("shopOwners").emit("orderPlaced", { orderId: order._id });

    res.json({ success:true, message: "Order placed", data: order });
  } catch (err) {
    res.status(400).json({ success:false, message: err.message || "Invalid order" });
  }
});

// Get orders (all for shopOwner, only own for customer)
router.get("/", authMiddleware, async (req, res) => {
  try {
    let orders;
    if(req.user.role === "shopOwner") {
      orders = await Order.find().populate("items.product").sort({ createdAt: -1 });
    } else {
      orders = await Order.find({ customerId: req.user.id }).populate("items.product").sort({ createdAt: -1 });
    }
    res.json({ success:true, data: orders });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

// Confirm order (shopOwner)
router.patch("/:id/confirm", authMiddleware, roleMiddleware(["shopOwner"]), async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if(!order) return res.status(404).json({ success:false, message: "Not found" });
    if(order.status !== "pending") return res.status(400).json({ success:false, message: "Invalid status transition" });

    order.status = "confirmed";
    await order.save();

    const io = req.app.get("io");
    io.to("shopOwners").emit("orderConfirmed", { orderId: order._id });

    res.json({ success:true, message: "Order confirmed", data: order });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

// Pay order (customer)
router.post("/:id/pay", authMiddleware, roleMiddleware(["customer"]), async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if(!order) return res.status(404).json({ success:false, message: "Not found" });
    if(order.customerId.toString() !== req.user.id) return res.status(403).json({ success:false, message: "Forbidden" });
    if(order.status !== "confirmed") return res.status(400).json({ success:false, message: "Order not confirmed" });

    // Mock payment success
    order.status = "paid";
    await order.save();

    const io = req.app.get("io");
    io.to("shopOwners").emit("paymentCompleted", { orderId: order._id });

    res.json({ success:true, message: "Payment completed", data: order });
  } catch (err) {
    res.status(500).json({ success:false, message: "Server error" });
  }
});

export default router;
