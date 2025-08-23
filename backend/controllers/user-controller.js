const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../model/User');

const signup = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (!['entrepreneur', 'investor'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role. Must be entrepreneur or investor' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists! Login instead' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      subscriptionActive: false,
    });

    // Mock payment check
    const paymentAmount = role === 'entrepreneur' ? 200000 : 500000; // In paise
    user.subscriptionActive = true;
    if (role === 'entrepreneur') {
      user.subscriptionEnd = new Date();
      user.subscriptionEnd.setFullYear(user.subscriptionEnd.getFullYear() + 1);
    } else {
      user.investmentMade = false;
    }

    await user.save();

    const token = jwt.sign({ id: user._id, role }, process.env.JWT_SECRET_KEY, {
      expiresIn: '1h',
    });

    res.cookie(String(user._id), token, {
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
    const existingUser = await User.findOne({ email });
    if (!existingUser) return res.status(400).json({ message: 'User not found. Signup' });

    const isPasswordCorrect = bcrypt.compareSync(password, existingUser.password);
    if (!isPasswordCorrect) return res.status(400).json({ message: 'Invalid email/password' });

    const token = jwt.sign({ id: existingUser._id, role: existingUser.role }, process.env.JWT_SECRET_KEY, {
      expiresIn: '1h',
    });

    if (req.cookies[`${existingUser._id}`]) {
      req.cookies[`${existingUser._id}`] = '';
    }

    res.cookie(String(existingUser._id), token, {
      path: '/',
      expires: new Date(Date.now() + 1000 * 60 * 60),
      httpOnly: true,
      sameSite: 'lax',
    });

    return res.status(200).json({
      message: 'Successfully logged in',
      user: { id: existingUser._id, email: existingUser.email, role: existingUser.role, name: existingUser.name },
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

    // 1. Check Authorization header (recommended way)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    // 2. If not in header, check cookies
    if (!token && req.cookies) {
      const cookieKeys = Object.keys(req.cookies);
      if (cookieKeys.length > 0) {
        token = req.cookies[cookieKeys[0]]; // first cookie value (since you stored under userId)
      }
    }

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    // ✅ Use the SAME secret you used in signup/login
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    const user = await User.findById(decoded.id).select("name email role");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = { id: user._id, role: user.role, email: user.email, name: user.name };
    next();
  } catch (err) {
    console.error("Token verification error:", err);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};


const getUser = async (req, res, next) => {
  const userId = req.id;
  try {
    const user = await User.findById(userId, '-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.status(200).json({ user });
  } catch (err) {
    console.error('Get user error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const refreshToken = (req, res, next) => {
  const cookies = req.headers.cookie;
  if (!cookies) return res.status(400).json({ message: 'Could not find token' });

  const prevToken = cookies
    .split('; ')
    .find((row) => row.includes('='))
    ?.split('=')[1];
  if (!prevToken) return res.status(400).json({ message: 'Could not find token' });

  jwt.verify(String(prevToken), process.env.JWT_SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ message: 'Authentication failed' });

    res.clearCookie(String(user.id), { path: '/', httpOnly: true, sameSite: 'lax' });
    req.cookies[`${user.id}`] = '';

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET_KEY, {
      expiresIn: '1h',
    });

    res.cookie(String(user.id), token, {
      path: '/',
      expires: new Date(Date.now() + 1000 * 60 * 60),
      httpOnly: true,
      sameSite: 'lax',
    });

    req.id = user.id;
    req.role = user.role;
    next();
  });
};

const logout = (req, res, next) => {
  const cookies = req.headers.cookie;
  if (!cookies) return res.status(400).json({ message: 'Could not find token' });

  const prevToken = cookies
    .split('; ')
    .find((row) => row.includes('='))
    ?.split('=')[1];
  if (!prevToken) return res.status(400).json({ message: 'Could not find token' });

  jwt.verify(String(prevToken), process.env.JWT_SECRET_KEY, (err, user) => {
    if (err) {
      console.error('Logout token verification error:', err);
      return res.status(403).json({ message: 'Authentication failed' });
    }

    res.clearCookie(String(user.id), { path: '/', httpOnly: true, sameSite: 'lax' });
    req.cookies[`${user.id}`] = '';
    return res.status(200).json({ message: 'Successfully logged out' });
  });
};

exports.signup = signup;
exports.login = login;
exports.verifyToken = verifyToken;
exports.getUser = getUser;
exports.refreshToken = refreshToken;
exports.logout = logout;