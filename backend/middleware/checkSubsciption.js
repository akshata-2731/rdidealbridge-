const User = require('../model/User');

const checkSubscription = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Allow admin, employees, and brand ambassadors without subscription
    if (['admin', 'employee', 'brand_ambassador'].includes(user.role)) {
      return next();
    }
    
    // Check subscription for entrepreneurs and investors
    if (['entrepreneur', 'investor'].includes(user.role)) {
      if (!user.subscriptionActive) {
        return res.status(403).json({ 
          message: 'Subscription required. Please complete your payment to access this feature.',
          redirectTo: '/payment'
        });
      }
      
      // Additional check for entrepreneur subscription expiry
      if (user.role === 'entrepreneur' && user.subscriptionEnd && new Date() > user.subscriptionEnd) {
        user.subscriptionActive = false;
        await user.save();
        return res.status(403).json({ 
          message: 'Your subscription has expired. Please renew to continue using the platform.',
          redirectTo: '/payment'
        });
      }
    }
    
    next();
  } catch (err) {
    console.error('Subscription check error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = checkSubscription;