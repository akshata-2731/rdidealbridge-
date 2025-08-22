const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['entrepreneur', 'investor', 'admin'], required: true },
  name: { type: String },
  subscriptionActive: { type: Boolean, default: false }, // Activated after payment
  subscriptionEnd: { type: Date }, // For entrepreneurs: 1 year
  investmentMade: { type: Boolean, default: false }, // For investors: expires after investment
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);