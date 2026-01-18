const { ValidationError } = require('../utils/errorClasses');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');

const authMiddleware = (req,res,next)=>{
    const authHeader = req.headers.authorizaton || req.get('Authorization');
    if(!authHeader || !authHeader.startsWith('Bearer ')){
        return res.status(401).send({
            message:" Authorization header missing or malformed",
            success:false,
            timestamp: new Date().toISOString()
        });
    }
    const token = authHeader.startsWith('Bearer ')? authHeader.split(' ')[1].trim(): authHeader.trim();
    try{
        const decoded = jwt.verify(token,JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch(err){
        if (err instanceof jwt.TokenExpiredError) {
            return res.status(401).send({ message: "Token expired" });
        }
        if (err instanceof jwt.JsonWebTokenError) {
            return res.status(401).send({ message: "Invalid token" });
        }
        if (err instanceof jwt.NotBeforeError) {
            return res.status(401).send({ message: "Token not active yet" });
        }
        // fallback
         throw new ValidationError("Authentication failed");
    }
}
module.exports = authMiddleware;