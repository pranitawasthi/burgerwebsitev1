import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    quantity: Number,
    price: Number,
    name: String
  }],
  status: { type: String, enum: ["pending","confirmed","paid"], default: "pending" },
  total: Number
}, { timestamps: true });

export default mongoose.model("Order", OrderSchema);
