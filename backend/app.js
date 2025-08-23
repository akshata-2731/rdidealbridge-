const express = require('express');
const mongoose = require('mongoose');
const userRouter = require('./routes/user-routes');
const projectRouter = require('./routes/project-routes');
const cookieParser = require('cookie-parser');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use('/api', userRouter);
app.use('/api', projectRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error' });
});

mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    app.listen(5000, () => {
      console.log('Database connected and server listening on port 5000');
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });