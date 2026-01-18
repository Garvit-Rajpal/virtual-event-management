require('dotenv').config();

module.exports ={
    PORT: process.env.PORT || 3000,
    DB_URI: process.env.DB_URI || 'mongodb://localhost:27017/virtual-event-management',
    JWT_SECRET: process.env.JWT_SECRET || 'your_secret_key',
    SALT_ROUNDS: parseInt(process.env.SALT_ROUNDS)|| 10,
}