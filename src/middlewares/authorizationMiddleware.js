const event = require('../models/eventModel');

module.exports = async (req, res, next) => {
    try {
        const eventId = req.params.id || req.body.eventId;
        const userId = req.user.id;

        const eventData = await event.findById(eventId);
        if (!eventData) {
            return res.status(404).json({ message: 'Event not found' });
        }
        if(eventData.participants.includes(userId)){
            const participant = eventData.participants.find(participant=> participant.user === userId);
            if(participant.role !== 'organizer'){
                return res.status(403).json({ message: 'Forbidden: You do not have permission to perform this action' });
            }   
        }
    } catch(err){
        return res.status(500).json({ message: 'Internal Server Error' });
    }
    next();
}