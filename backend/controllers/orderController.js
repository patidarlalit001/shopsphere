import crypto from "crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const getRazorpayClient = () =>
  new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

export const createCheckoutOrder = async (req, res) => {
  try {
    const { cartItems, shippingAddress } = req.body;
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({ message: "Cart items are required" });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const product = await Product.findById(item.productId);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product?.title || "selected item"}`,
        });
      }
      totalAmount += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        seller: product.seller,
        title: product.title,
        quantity: Number(item.quantity),
        price: product.price,
      });
    }

    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
    });

    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      shippingAddress,
      totalAmount,
      paymentGateway: "razorpay",
      paymentOrderId: rzpOrder.id,
    });

    return res.status(201).json({ order, rzpOrder });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const razorpayWebhook = async (req, res) => {
  const signature = req.headers["x-razorpay-signature"];
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(req.body)
    .digest("hex");

  if (!signature || signature !== expectedSignature) {
    return res.status(400).json({ message: "Invalid webhook signature" });
  }

  const event = JSON.parse(req.body.toString());
  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const order = await Order.findOne({ paymentOrderId: payment.order_id }).session(session);
      if (!order || order.paymentStatus === "Paid") {
        await session.abortTransaction();
        return res.status(200).json({ status: "already_processed" });
      }

      for (const item of order.items) {
        const updated = await Product.findOneAndUpdate(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { session, new: true }
        );
        if (!updated) {
          throw new Error(`Oversell prevented for product ${item.product}`);
        }
      }

      order.paymentStatus = "Paid";
      order.paymentId = payment.id;
      await order.save({ session });

      await session.commitTransaction();
    } catch (err) {
      await session.abortTransaction();
      return res.status(409).json({ message: err.message });
    } finally {
      session.endSession();
    }
  }

  return res.json({ status: "ok" });
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ "items.seller": req.user._id })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateFulfillmentStatus = async (req, res) => {
  try {
    const { orderId, itemId } = req.params;
    const { fulfillmentStatus } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const item = order.items.id(itemId);
    if (!item) return res.status(404).json({ message: "Order item not found" });

    if (item.seller.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to update this sub-order item" });
    }

    item.fulfillmentStatus = fulfillmentStatus;
    await order.save();
    return res.json({ order });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getSellerAnalytics = async (req, res) => {
  try {
    const sellerId = req.user._id;
    const stats = await Order.aggregate([
      { $match: { paymentStatus: "Paid", "items.seller": sellerId } },
      { $unwind: "$items" },
      { $match: { "items.seller": sellerId } },
      {
        $group: {
          _id: "$items.fulfillmentStatus",
          totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          totalUnits: { $sum: "$items.quantity" },
          orderCount: { $sum: 1 },
        },
      },
    ]);

    return res.json({ analytics: stats });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
