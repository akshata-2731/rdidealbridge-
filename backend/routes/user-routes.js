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

module.exports = router;