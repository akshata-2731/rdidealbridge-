const express = require('express');
const mongoose = require('mongoose');
const router = require('./routes/user-routes');
const cookieParser = require('cookie-parser');
const cors = require('cors');
require('dotenv').config();
const app = express();

app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use('/api',router);

mongoose.connect(
    `mongodb+srv://admin:admin@cluster0.bygpxol.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`
    ).then(()=>{
    app.listen(5000);
    console.log('DataBase is mongoose connected and listening on 5000')
}).catch((err)=> console.log(err));

