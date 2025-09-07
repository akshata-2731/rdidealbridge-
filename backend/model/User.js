const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['entrepreneur', 'investor', 'admin', 'employee', 'brand_ambassador'], 
    required: true 
  },
  name: { type: String },
  phone: { type: String },
  profilePic: { type: String },
  collegeName: { type: String },
  subscriptionActive: { type: Boolean, default: false },
  subscriptionStart: { type: Date },
  subscriptionEnd: { type: Date }, // used only for entrepreneurs
  subscriptionType: { type: String, enum: ['entrepreneur', 'investor'], default: null },
  subscriptionId: { type: String },
  paymentId: { type: String },
  investmentMade: { type: Boolean, default: false },
  investmentMade: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false },
  customId: { type: String, unique: true, sparse: true },
  referredBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);