const User = require('../model/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const signup = async (req, res, next) => {
    const { name, email, password } = req.body;
    let existingUSer;
    try {
        existingUSer = await User.findOne({ email: email });
    } catch (err) {
        console.log(err);
    }

    if (existingUSer) {
        return res.status(400).json({ message: 'user already exits! login instead' });
    }

    const hashedPassword = bcrypt.hashSync(password);
    const user = new User({
        name,
        email,
        password: hashedPassword
    });

    try {
        await user.save();
    } catch (err) {
        console.log(err)
    }

    return res.status(201).json({ message: user })
}

const login = async (req, res, next) => {
    const { email, password } = req.body;
    let existingUSer;
    try {
        existingUSer = await User.findOne({ email: email });
    } catch (err) {
        return new Error(err);
    }
    if (!existingUSer) {
        return res.status(400).json({ message: "user not found . signup" });
    }
    const isPasswordCorrect = bcrypt.compareSync(password, existingUSer.password);

    if (!isPasswordCorrect) {
        return res.status(400).json({ message: "invaild email / password" })
    }
    const token = jwt.sign({ id: existingUSer._id }, process.env.JWT_SECRET_KEY, {
        expiresIn: '35s',
    });

    if(req.cookies[`${existingUSer.__id}`]){
        req.cookies[`${existingUser.__id}`] = ""
    }
    console.log("generated token \n",token)
    res.cookie(String(existingUSer._id), token, {
        path: '/',
        expires: new Date(Date.now() + 1000 * 30),
        httpOnly: true,
        sameSite: 'lax',
    })
    return res.status(200).json({ message: "succesfully login", user: existingUSer, token })
}

const verifyToken = (req, res, next) => {
    const cookies = req.headers.cookie;
    const token = cookies.split("=")[1];
    console.log(token)
    // const headers = req.headers['authorization'];
    // console.log(headers)
    // const token = headers.split(" ")[1];
    if (!token) {
        res.status(404).json({ message: "No token found" })
    }
    jwt.verify(String(token), process.env.JWT_SECRET_KEY, (err, user) => {
        if (err) {
            res.status(400).json({ message: "Invalid Token" })
        }
        console.log(user.id);
        req.id = user.id;
    });
    next();
};


const getUser = async (req, res, next) => {
    const userId = req.id;
    let user;
    try {
        user = await User.findById(userId, "-password");
    } catch (err) {
        return new Error(err)
    }
    if (!user) {
        return res.status(404).json({ message: "user not found" });
    }
    return res.status(200).json({ user });
}

const refreshToken = (req,res,next) => {
    const cookies = req.headers.cookie;
    const prevToken = cookies.split("=")[1];
    if(!prevToken) {
        return res.status(400).json({message: "couldnot find token"})
    }
    jwt.verify(String(prevToken), process.env.JWT_SECRET_KEY, (err, user)=> {
        if(err) {
            console.log(err);
            return res.status(403).json({message: "Authentication failed"})
        }
        res.clearCookie(`${user.id}`);
        req.cookies[`${user.id}`] ="";

        const token = jwt.sign({id: user.id}, process.env.JWT_SECRET_KEY,{
            expiresIn: '35s',
        })
        console.log("regenerated Token\n", token)

        res.cookie(String(user.id), token, {
            path: '/',
            expires: new Date(Date.now() + 1000 * 30),
            httpOnly: true,
            sameSite: 'lax',
        });

        req.id = user.id;
        next();
    });
} 

const logout  = (req,res,next)=> {
    const cookies = req.headers.cookie;
    const prevToken = cookies.split("=")[1];
    if(!prevToken) {
        return res.status(400).json({message: "couldnot find token"})
    }
    jwt.verify(String(prevToken), process.env.JWT_SECRET_KEY, (err, user)=> {
        if(err) {
            console.log(err);
            return res.status(403).json({message: "Authentication failed"})
        }
        res.clearCookie(`${user.id}`);
        req.cookies[`${user.id}`] ="";
        return res.status(200).json({message: "successfully logged out"})
    });
}

exports.signup = signup;
exports.login = login;
exports.verifyToken = verifyToken;
exports.getUser = getUser;
exports.refreshToken = refreshToken;
exports.logout = logout;