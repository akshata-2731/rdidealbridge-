// Load environment variables FIRST
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const userRoutes = require('./routes/user-routes');
const projectRoutes = require('./routes/project-routes');
const multer = require('multer');
const paymentRoutes = require('./routes/payment-routes');
const AWS = require('aws-sdk');
const path = require('path');
const app = express();

// Debug: Check if Razorpay environment variables are loaded
console.log('RAZORPAY_KEY_ID:', process.env.RAZORPAY_KEY_ID ? 'Loaded' : 'Missing');
console.log('RAZORPAY_KEY_SECRET:', process.env.RAZORPAY_KEY_SECRET ? 'Loaded' : 'Missing');

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

const storage = multer.memoryStorage();
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (allowedTypes.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Invalid file type. Only PDF and DOCX are allowed'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: ['http://localhost:5173','https://rdidealbridge.com','http://13.61.192.167:5000'],
  credentials: true
}));

// Routes
app.use('/api', userRoutes);
app.use('/api', projectRoutes);
app.use('/api', paymentRoutes);

// Multer for project routes
app.use('/api/projects', upload.array('documents', 3));


// Temporary admin creation route - REMOVE THIS AFTER CREATING ADMIN
app.post('/api/create-first-admin', async (req, res) => {
  try {
    const bcrypt = require('bcryptjs');
    const User = require('./model/User');

    const { email, password, name } = req.body;
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin user already exists' });
    }
    
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    
    // Create admin user
    const hashedPassword = await bcrypt.hash(password, 10);
    const adminUser = new User({
      email,
      password: hashedPassword,
      role: 'admin',
      name: name || 'Admin',
      subscriptionActive: true
    });
    
    await adminUser.save();
    
    res.status(201).json({ 
      message: 'Admin user created successfully',
      user: {
        id: adminUser._id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role
      }
    });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({ message: 'Failed to create admin user' });
  }
});

// --------------------
// Serve Frontend (Static)
// --------------------
const frontendPath = path.join(__dirname, '../project/dist');
app.use(express.static(frontendPath));
app.get('*', (req, res) => {
  res.sendFile(path.resolve(frontendPath, 'index.html'));
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('MongoDB connected locally'))
  .catch(err => console.error('MongoDB connection error:', err));
// Start server
const PORT = process.env.PORT || 5000;
// At the bottom of your server.js file, modify the app.listen call
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));