// backend/index.js (or a separate config file)
const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: 'rzp_live_RCl6go1RBJf0sJ',
  key_secret: 'nq1Lsk5h5Je2035xa9BDCghk',
});

module.exports = { razorpay };