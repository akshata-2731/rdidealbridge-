const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../model/User');

const signup = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (!['entrepreneur', 'investor', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role. Must be entrepreneur, investor, or admin' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists! Login instead' });
    }

    const hashedPassword = await bcrypt.hash(password, 10); // Use async for better performance
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      subscriptionActive: false,
    });

    // Mock payment check
    const paymentAmount = role === 'entrepreneur' ? 200000 : role === 'investor' ? 500000 : 0; // In paise, 0 for admin
    user.subscriptionActive = true;
    if (role === 'entrepreneur') {
      user.subscriptionEnd = new Date();
      user.subscriptionEnd.setFullYear(user.subscriptionEnd.getFullYear() + 1);
    } else if (role === 'investor') {
      user.investmentMade = false;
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
      message: 'Successfully signed up',
      user: { id: user._id, email, name, role },
      token,
    });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Server error' });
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

module.exports = { signup, login, verifyToken, getUser, refreshToken, logout };