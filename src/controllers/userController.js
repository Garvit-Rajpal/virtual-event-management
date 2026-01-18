const userService = require('../services/userService');

exports.registerUser = async(req,res,next)=>{
    try{
        const registerUser = await userService.registerUser(req.body);
        return res.status(201).send({
            message: "User registered successfully",
            success: true,
            data: registerUser,
            timestamp: new Date().toISOString()
        });
    }
    catch(err){
        next(err);
    }
}

exports.loginUser = async(req,res,next)=>{
    try{
        const loginData = await userService.loginUser(req.body);
        return res.status(200).send({
            message: "User logged in successfully",
            success: true,
            data: loginData,
            timestamp: new Date().toISOString()
        });
    }
    catch(err){
        next(err);
    }
}