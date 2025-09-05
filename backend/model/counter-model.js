// backend/model/counter-model.js (New file)
const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 100 } // Start from 101 -1
});

module.exports = mongoose.model('Counter', counterSchema);