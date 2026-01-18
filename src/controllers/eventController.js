const eventService = require('../services/eventService');

exports.createEvent = async(req,res,next)=>{
    try{
        const eventData = await eventService.createEvent(req);
        return res.status(201).send({
            message: "Event created successfully",
            success: true,
            data: eventData,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
}

exports.getEventById = async(req,res,next)=>{
    try{
        const eventId = req.params.id;
        const eventData = await eventService.getEventById(eventId);
        return res.status(200).send({
            message: "Event details fetched successfully",
            success: true,
            data: eventData,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
}
exports.getAllEvents = async(req,res,next)=>{  
    try{
        const events = await eventService.getAllEvents();
        return res.status(200).send({
            message: "All events fetched successfully",
            success: true,
            data: events,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
}

exports.updateEvent = async(req,res,next)=>{
    try{
        const eventId = req.params.id;
        const updatedEvent = await eventService.updateEvent(eventId, req.body);
        return res.status(200).send({
            message: "Event updated successfully",
            success: true,
            data: updatedEvent,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
}
exports.deleteEvent = async(req,res,next)=>{
    try{
        const eventId = req.params.id;
        await eventService.deleteEvent(eventId);
        return res.status(200).send({
            message: "Event deleted successfully",
            success: true,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
}

exports.registerForEvent= async(req,res,next)=>{
    try{
        const eventId = req.params.id;
        console.log("Event ID:", eventId);
        const userId = req.user.id;
        const role = req.body.role || 'attendee';
        const email = req.user.email;
        const updatedEvent = await eventService.registerParticipant(eventId,userId,role,email);
        return res.status(200).send({
            message: "User registered for event successfully",
            success: true,
            data: updatedEvent,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
}