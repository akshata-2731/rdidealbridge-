// routes/payment-routes.js
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const User = require('../model/User');
// Don't initialize Razorpay at the top level
let razorpayInstance = null;

const getRazorpayInstance = () => {
  if (!razorpayInstance) {
    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    
    if (!key_id || !key_secret) {
      throw new Error('Razorpay API keys are not configured');
    }
    
    razorpayInstance = new Razorpay({
      key_id: key_id,
      key_secret: key_secret
    });
  }
  return razorpayInstance;
};

// Create order endpoint
router.post('/create-order', async (req, res) => {
  try {
    const razorpay = getRazorpayInstance();
    const options = {
      amount: req.body.amount || 200000, // amount in paise (₹2000 = 200000 paise)
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1 // Auto capture payment
    };

    const order = await razorpay.orders.create(options);
    
    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

router.post('/verify-payment', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, userId } = req.body;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      const user = await User.findById(userId);

      if (!user) return res.status(404).json({ error: "User not found" });

      let updateData = {
        subscriptionActive: true,
        subscriptionStart: new Date(),
        subscriptionId: razorpay_order_id,
        paymentId: razorpay_payment_id,
      };

      if (user.role === "entrepreneur") {
        const endDate = new Date();
        endDate.setFullYear(endDate.getFullYear() + 1); // 1 year validity
        updateData.subscriptionEnd = endDate;
        updateData.subscriptionType = "entrepreneur";
      }

      if (user.role === "investor") {
        updateData.subscriptionEnd = null; // not time bound
        updateData.subscriptionType = "investor";
      }

      await User.findByIdAndUpdate(userId, updateData);

      return res.status(200).json({
        success: true,
        message: "Payment verified & subscription activated",
      });
    } else {
      return res.status(400).json({ success: false, error: "Invalid signature" });
    }
  } catch (err) {
    console.error("Payment verification error:", err);
    return res.status(500).json({ error: "Payment verification failed" });
  }
});



module.exports = router;