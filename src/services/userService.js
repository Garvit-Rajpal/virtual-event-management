const userModel = require('../models/userModel');
const bcrypt = require('bcrypt');
const { SALT_ROUNDS,JWT_SECRET} = require('../config');
const jwt = require('jsonwebtoken');
const {
  ValidationError,
  ConflictError,
  NotFoundError,
} = require("../utils/errorClasses");
const emailRegex = /^\S+@\S+\.\S+$/;
const commonPasswords = new Set([
  "password",
  "123456",
  "12345678",
  "qwerty",
  "abc123",
  "password1",
  "iloveyou",
  "admin",
]);

const validatePassword = (password) => {
  if (typeof password !== "string") return "Password must be a string";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 128) return "Password is too long";
  if (!/[a-z]/.test(password))
    return "Password must contain at least one lowercase letter";
  if (!/[A-Z]/.test(password))
    return "Password must contain at least one uppercase letter";
  if (!/[0-9]/.test(password))
    return "Password must contain at least one number";
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password))
    return "Password must contain at least one special character";
  if (/\s/.test(password)) return "Password must not contain spaces";
  if (commonPasswords.has(password.toLowerCase()))
    return "Password is too common";
  return null;
};

const registerUser = async(userData)=>{
    const { name, email, password } = userData;
    if(!name || typeof name !== 'string'){
        throw new ValidationError("Name is required and must be a string");
    }
    if(!email || !emailRegex.test(email)){
        throw new ValidationError("A valid email is required");
    }
    const passwordError = validatePassword(password);
    if(passwordError || !password || typeof password !== 'string'|| commonPasswords.has(password.toLowerCase())){
        throw new ValidationError(passwordError || "A valid password is required");
    };
    const existingUser = await userModel.findOne({
        email: email,
    });
    if(existingUser){
        throw new ConflictError("Email is already registered");
    }
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password,salt);
    const newUser = {
        name,
        email,
        password: hashedPassword
    };
    const createdUser = await userModel.create(newUser);
    return {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        createdAt: createdUser.createdAt
    };
    
}

const loginUser = async(loginData)=>{
    const { email,password } =loginData;
    if(!email || !emailRegex.test(email)){
        throw new ValidationError("A valid email is required");
    }
    if(!password || typeof password !== 'string'){
        throw new ValidationError("Password is required and must be a string");
    }
    const user = await userModel.findOne({ email: email });
    if(!user){
        throw new NotFoundError("User with this email does not exist");
    }
    const isPasswordValid = await bcrypt.compare(password,user.password);
    if(!isPasswordValid){
        throw new ValidationError("Incorrect password");
    }
    const tokenPayload = {
        id: user._id,
        email: user.email,
        name: user.name
    };
    const token = jwt.sign(tokenPayload,JWT_SECRET,{
        expiresIn: '24h'
    });
    return token;
}

module.exports = { registerUser, loginUser };
