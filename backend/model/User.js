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
  collegeName: { 
    type: String,
    required: function() { return this.role === 'employee' || this.role === 'brand_ambassador'; }
  },
  subscriptionActive: { type: Boolean, default: false },
  subscriptionStart: { type: Date },
  subscriptionEnd: { type: Date },
  subscriptionType: { type: String, enum: ['entrepreneur', 'investor'], default: null },
  subscriptionId: { type: String },
  paymentId: { type: String },
  investmentMade: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false },
  customId: { 
    type: String, 
    unique: true, 
    sparse: true,
    required: function() { return this.role === 'employee' || this.role === 'brand_ambassador'; },
    validate: {
      validator: function(v) {
        // Allow customId only for employee or brand_ambassador, and enforce format
        if (this.role === 'employee' || this.role === 'brand_ambassador') {
          return /^[a-zA-Z0-9_-]{3,20}$/.test(v); // Alphanumeric, underscores, hyphens, 3-20 characters
        }
        return true; // No validation for other roles
      },
      message: 'Custom ID must be 3-20 characters long and contain only letters, numbers, underscores, or hyphens'
    }
  },
  referredBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  hasCreatedProject: { 
    type: Boolean, 
    default: false 
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);