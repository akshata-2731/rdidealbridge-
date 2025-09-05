const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../model/User');
const Counter = require('../model/counter-model');
const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

// AWS S3 Config
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

// Helper: Upload profile picture to S3
const uploadProfilePicToS3 = async (file) => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: `profile-pics/${uuidv4()}-${file.originalname}`,
    Body: file.buffer,
    ContentType: file.mimetype,
    ACL: 'public-read',
  };
  const result = await s3.upload(params).promise();
  return result.Location;
};

// Helper function for sequential IDs
async function getNextSequence(name) {
  const counter = await Counter.findByIdAndUpdate(name, { $inc: { seq: 1 } }, { new: true, upsert: true });
  return counter.seq + 1;
}

const signup = async (req, res, next) => {
  const { name, email, password, role, referralId, phone } = req.body;

  if (!['entrepreneur', 'investor'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role for signup. Must be entrepreneur or investor' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists! Login instead' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      phone: phone || '',
      subscriptionActive: false,
    });

    // Upload profile picture if provided
    if (req.file) {
      const profilePicUrl = await uploadProfilePicToS3(req.file);
      user.profilePic = profilePicUrl;
    }

    // Handle referral ID - improved logic
    if (referralId && referralId.trim() !== '') {
      console.log('Looking for referrer with ID:', referralId);
      
      // Look for referrer by customId or email
      const referrer = await User.findOne({
        $or: [
          { customId: referralId.trim() },
          { email: referralId.trim().toLowerCase() }
        ],
        role: { $in: ['employee', 'brand_ambassador'] }
      });

      console.log('Found referrer:', referrer);
      
      if (referrer) {
        user.referredBy = referrer._id;
        console.log('Referral successfully linked');
      } else {
        console.log('No valid referrer found, continuing without referral');
        // Don't return error, just continue without referral
      }
    }

    await user.save();

    const token = jwt.sign({ id: user._id, role }, process.env.JWT_SECRET_KEY, {
      expiresIn: '1h',
    });

    res.cookie('user_id', token, {
      path: '/',
      expires: new Date(Date.now() + 1000 * 60 * 60),
      httpOnly: true,
      sameSite: 'lax',
    });

    return res.status(201).json({
      message: 'Successfully signed up, proceed to payment',
      user: { 
        id: user._id, 
        email, 
        name, 
        role, 
        phone: user.phone,
        profilePic: user.profilePic,
        customId: user.customId,
        referredBy: user.referredBy 
      },
      token,
    });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};


// Updated createUserByAdmin with college name
const createUserByAdmin = async (req, res) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Only admins can create users' });
  }

  const { name, email, password, role, phone, collegeName } = req.body;

  if (!['entrepreneur', 'investor', 'admin', 'employee', 'brand_ambassador'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      phone: phone || '',
      collegeName: collegeName || '',
    });

    // Upload profile picture if provided
    if (req.file) {
      const profilePicUrl = await uploadProfilePicToS3(req.file);
      user.profilePic = profilePicUrl;
    }

    if (role === 'employee') {
      const seq = await getNextSequence('employee');
      user.customId = `EMP${seq}`;
    } else if (role === 'brand_ambassador') {
      const seq = await getNextSequence('brand_ambassador');
      user.customId = `BA${seq}`;
    }

    await user.save();

    return res.status(201).json({
      message: 'User created successfully',
      user: { 
        id: user._id, 
        email, 
        name, 
        role, 
        phone: user.phone,
        profilePic: user.profilePic,
        customId: user.customId,
        collegeName: user.collegeName
      },
    });
  } catch (err) {
    console.error('Create user error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// New endpoint for employee/brand ambassador login
const staffLogin = async (req, res) => {
  const { email, password, role } = req.body;

  if (!['employee', 'brand_ambassador'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role for staff login' });
  }

  try {
    const user = await User.findOne({ email, role });
    if (!user) return res.status(400).json({ message: 'User not found or invalid role' });

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return res.status(400).json({ message: 'Invalid email/password' });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET_KEY, {
      expiresIn: '1h',
    });

    // Clear any existing cookie
    if (req.cookies['user_id']) {
      res.clearCookie('user_id', { path: '/', httpOnly: true, sameSite: 'lax' });
    }

    res.cookie('user_id', token, {
      path: '/',
      expires: new Date(Date.now() + 1000 * 60 * 60),
      httpOnly: true,
      sameSite: 'lax',
    });

    return res.status(200).json({
      message: 'Successfully logged in',
      user: { 
        id: user._id, 
        email: user.email, 
        role: user.role, 
        name: user.name,
        customId: user.customId,
        collegeName: user.collegeName
      },
      token,
    });
  } catch (err) {
    console.error('Staff login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// New endpoint for referrals
const getMyReferrals = async (req, res) => {
  try {
    if (!req.user || !['employee', 'brand_ambassador'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Only employees and brand ambassadors can view referrals' });
    }

    const referredUsers = await User.find({ referredBy: req.user.id }).select('name email role createdAt');

    res.status(200).json({ referredUsers });
  } catch (err) {
    console.error('Get referrals error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const login = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'User not found. Signup' });

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return res.status(400).json({ message: 'Invalid email/password' });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET_KEY, {
      expiresIn: '1h',
    });

    // Clear any existing cookie
    if (req.cookies['user_id']) {
      res.clearCookie('user_id', { path: '/', httpOnly: true, sameSite: 'lax' });
    }

    res.cookie('user_id', token, {
      path: '/',
      expires: new Date(Date.now() + 1000 * 60 * 60),
      httpOnly: true,
      sameSite: 'lax',
    });

    return res.status(200).json({
      message: 'Successfully logged in',
      user: { id: user._id, email: user.email, role: user.role, name: user.name },
      token,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const verifyToken = async (req, res, next) => {
  try {
    let token;
    console.log('Request Headers:', req.headers);
    console.log('Cookies:', req.cookies);

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
      console.log('Token from Authorization header:', token);
    } else {
      token = req.cookies['user_id'];
      console.log('Token from cookie:', token);
    }

    if (!token) {
      console.log('No token provided');
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    console.log('Decoded JWT:', decoded);

    const user = await User.findById(decoded.id).select('name email role');
    if (!user) {
      console.log('User not found for ID:', decoded.id);
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = { id: user._id, role: user.role, email: user.email, name: user.name };
    console.log('req.user set:', req.user);
    next();
  } catch (err) {
    console.error('Token verification error:', err.message);
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.status(200).json({ user });
  } catch (err) {
    console.error('Get user error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies['user_id'];
    if (!token) return res.status(400).json({ message: 'Could not find token' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'User not found' });

    const newToken = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET_KEY, {
      expiresIn: '1h',
    });

    res.clearCookie('user_id', { path: '/', httpOnly: true, sameSite: 'lax' });
    res.cookie('user_id', newToken, {
      path: '/',
      expires: new Date(Date.now() + 1000 * 60 * 60),
      httpOnly: true,
      sameSite: 'lax',
    });

    req.user = { id: user._id, role: user.role };
    next();
  } catch (err) {
    console.error('Refresh token error:', err);
    res.status(403).json({ message: 'Authentication failed' });
  }
};

const logout = async (req, res, next) => {
  try {
    const token = req.cookies['user_id'];
    if (!token) return res.status(400).json({ message: 'Could not find token' });

    res.clearCookie('user_id', { path: '/', httpOnly: true, sameSite: 'lax' });
    return res.status(200).json({ message: 'Successfully logged out' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};


module.exports = { signup, login, staffLogin,verifyToken, getUser, refreshToken, logout, createUserByAdmin, getMyReferrals };