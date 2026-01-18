const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const authMiddleware = require('../middlewares/authMiddleware');
const asyncHandler = require('../middlewares/asyncHandler');
const authorizationMiddleware = require('../middlewares/authorizationMiddleware');

router.post('/',authMiddleware,asyncHandler(eventController.createEvent));
router.get('/',asyncHandler(eventController.getAllEvents));
router.get('/:id',asyncHandler(eventController.getEventById));
router.put('/:id',authMiddleware,authorizationMiddleware,asyncHandler(eventController.updateEvent));
router.delete('/:id',authMiddleware,authorizationMiddleware,asyncHandler(eventController.deleteEvent));
router.post('/:id/register',authMiddleware,asyncHandler(eventController.registerForEvent));

module.exports = router;