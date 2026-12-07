import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken'
import userModel from '../models/userModels.js';
import transporter from '../config/nodemailer.js';

//user registration function
export const register = async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.json({
            success: false,
            message: 'missing Details'
        })
    }
    try {
        const existingUser = await userModel.findOne({ email })
        if (existingUser) {
            return res.json({
                success: false,
                message: 'User already exist'
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10); //encrypt the password by bcrypt
        const user = new userModel({ name, email, password: hashedPassword });
        await user.save();

        //generate the tokken for authentication and we will send these tokken using cookies
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' }) //new user -- expires in 7days
        //sending tokken to user using cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', //false for development env and true for production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 //time in ms
        });

        //sending welcome email
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: 'Welcome to MSN',
            text: `Welcome to MSN. Your account hasbeen created with email Id: ${email}`
        }

        await transporter.sendMail(mailOptions);

        return res.json({
            success: true
        })
    }
    catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
}



//user logi function
export const login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.json({
            success: false,
            message: "Email and Password are required"
        })
    }
    try {
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({
                success: false,
                message: "invalid email"
            })
        }
        const isMatch = await bcrypt.compare(password, user.password); // compare the password from req body and password stored in DB
        if (!isMatch) {
            return res.json({
                success: false,
                message: "invalid password"
            })
        }

        //email id already exist and user also exsist with correct credential
        //creating tokken -- user will be authenticated and log in the website
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' }) //new user -- expires in 7days
        //sending tokken to user using cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', //false for development env and true for production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 //time in ms
        })

        return res.json({
            success: true
        })
    }
    catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }
}



//user log out function
export const logout = async (req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', //false for development env and true for production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        })

        return res.json({
            success: true,
            message: "Logged Out"
        })
    }
    catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }

}



//user email verification function --> to verify there account send OTP
export const sendVerifyOtp = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await userModel.findById(userId);

        if (user.isAcountVerified) {
            return res.json({ success: false, message: "Account Already verified" })
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.verifyotp = otp;
        user.verifyotpExpireAt = Date.now() + 24 * 60 * 60 * 1000;

        await user.save();
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Account Verification OTP',
            text: `Your OTP is ${otp}. Verify your account using this OTP`
        }
        await transporter.sendMail(mailOptions);

        return res.json({
            success: true,
            message: "Verification OTP sent on email"
        });
    }
    catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }
}



//verify yhe otp is correct or not
export const verifyEmail = async (req, res) => {
    const { otp } = req.body;
    const userId = req.userId;
    if (!userId || !otp) {
        return res.json({
            success: false,
            message: "Missing Detail"
        });
    }
    try {
        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({
                success: false,
                message: "User not found"
            })
        }

        if (user.verifyotp === '' || user.verifyotp != otp) {
            return res.json({
                success: false,
                message: "Invalid OTP"
            })
        }
        if (user.verifyotpExpireAt < Date.now()) {
            return res.json({
                success: false,
                message: "OTP Expired"
            })
        }

        user.isAcountVerified = true;
        user.verifyotp = '';
        user.verifyotpExpireAt = 0;

        await user.save(); //to save the user data
        return res.json({
            success: true,
            message: 'Email verified successfully'
        })

    }
    catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }
}



//check if user is logged in or not
export const isAuthenticated = async (req, res) => {
    try {
        res.json({ success: true });
    }
    catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }

}



//send password reset OTP
export const sendResetOtp = async (req, res) => {

    const { email } = req.body;
    if (!email) {
        return res.json({ success: false, message: "Email is required" })
    }
    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "User not found" })
        }
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.resetOtp = otp;
        user.resetotpExpireAt = Date.now() + 15 * 60 * 60 * 1000;
        await user.save();
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Password reset OTP',
            text: `Your OTP is ${otp}. Reset your password using this OTP`
        }
        await transporter.sendMail(mailOptions);
        return res.json({
            success: true,
            message: 'OTP sent to your email'
        })
    }
    catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }

}



//reset user Password
export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
        return res.json({
            success: true,
            message: 'Email, otp and new password are required'
        })
    }
    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({
                success: false,
                message: 'User not found'
            })
        }
        if(user.resetOtp === "" || user.resetOtp != otp){
            return res.json({
                success: false,
                message: 'Invalid OTP'
            })
        }
        if(user.resetotpExpireAt < Date.now()){
            return res.json({
                success: false,
                message: 'OTP Expired'
            })
        }
        const hashedPassword = await bcrypt.hash(newPassword,10);
        user.password = hashedPassword;
        user.resetOtp = "";
        user.resetotpExpireAt = 0;
        await user.save();
        return res.json({
            success:true,
            message: 'Password has been reset successfully'
        })
    }
    catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }

}