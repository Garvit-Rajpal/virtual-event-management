const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const asyncHandler = require('../middlewares/asyncHandler');

router.post('/register',asyncHandler(userController.registerUser));
router.post('/login',asyncHandler(userController.loginUser));

module.exports = router;