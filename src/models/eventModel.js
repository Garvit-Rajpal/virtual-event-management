const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title:{
        type: String,
        required: true
    },
    description:{
        type: String,
        minlength: 10
    },
    date:{
        type: Date,
        required: true
    },
    eventMode:{
        type: String,
        enum: ['online', 'offline'],
        required: true
    },
    time:{
        type: String,
        required: true
    },
    createdAt:{
        type: Date,
        default: Date.now
    },
    participants:[
        {
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            role:{
                type: String,
                enum: ['organizer','attendee'],
                required: true
            }
        }
    ]
})

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;