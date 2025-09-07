const express = require('express');
const { 
  signup, 
  login, 
  staffLogin, // Add this import
  verifyToken, 
  getUser, 
  refreshToken, 
  logout, 
  createUserByAdmin, 
  getMyReferrals 
} = require('../controllers/user-controller');
const multer = require('multer');

// Configure multer for profile pictures
const profilePicStorage = multer.memoryStorage();
const uploadProfilePic = multer({
  storage: profilePicStorage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, JPG, and GIF are allowed'), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const router = express.Router();

// Updated routes with profile picture upload
router.post('/signup', uploadProfilePic.single('profilePic'), signup);
router.post('/login', login);
router.post('/staff-login', staffLogin); // Add staff login route
router.post('/create-user', verifyToken, uploadProfilePic.single('profilePic'), createUserByAdmin);

// Other routes remain the same
router.get('/user', verifyToken, getUser);
router.post('/refresh-token', refreshToken);
router.post('/logout', logout);
router.get('/my-referrals', verifyToken, getMyReferrals);
router.put('/users/:id/referral', verifyToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update referrals' });
    }

    const { referredBy } = req.body;
    const userId = req.params.id;

    // Validate that the referredBy user exists and is an employee or brand ambassador
    if (referredBy) {
      const referrer = await User.findById(referredBy);
      if (!referrer || !['employee', 'brand_ambassador'].includes(referrer.role)) {
        return res.status(400).json({ message: 'Invalid referrer. Must be an employee or brand ambassador' });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { referredBy: referredBy || null },
      { new: true }
    ).populate('referredBy', 'name email customId');

    res.status(200).json({ 
      message: 'Referral updated successfully',
      user: updatedUser 
    });
  } catch (err) {
    console.error('Update referral error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});




router.get('/users/find-by-custom-id/:customId', verifyToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can search users' });
    }

    const { customId } = req.params;
    const user = await User.findOne({ customId });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ user });
  } catch (err) {
    console.error('Find user by customId error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;