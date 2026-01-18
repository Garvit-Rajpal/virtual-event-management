const eventModel = require("../models/eventModel");
const {
  ValidationError,
  ConflictError,
  NotFoundError,
} = require("../utils/errorClasses");
const { transporter } = require("../config/mailer"); // adjust path

const createEvent = async (eventData) => {
  const { title, description, date, time, eventMode } = eventData.body;
  const userId = eventData.user.id;
  if (!title || !date || !time || !eventMode) {
    throw new ValidationError(
      "Title, Date, Time and Event Mode are required fields"
    );
  }
  if (eventMode !== "online" && eventMode !== "offline") {
    throw new ValidationError("Event Mode must be either online or offline");
  }
  if (description && description.length < 10) {
    throw new ValidationError(
      "Description must be at least 10 characters long"
    );
  }
  if (isNaN(Date.parse(date))) {
    throw new ValidationError("Invalid date format");
  }
  if (time && !/^(0[0-9]|1[0-9]|2[0-3]):([0-5][0-9])$/.test(time)) {
    throw new ValidationError("Time must be in HH:MM 24-hour format");
  }
  const participant = {
    user: userId,
    role: "organizer",
  };
  const newEvent = {
    title,
    description,
    date,
    time,
    eventMode,
    participants: [participant],
  };
  const createdEvent = await eventModel.create(newEvent);
  return createdEvent;
};

const getEventById = async (eventId) => {
  const eventData = await eventModel
    .findById(eventId)
    .populate("participants.user", "name email");
  if (!eventData) {
    throw new NotFoundError("Event not found");
  }
  return eventData;
};
const getAllEvents = async () => {
  const events = await eventModel
    .find()
    .populate("participants.user", "name email");
  return events;
};
const updateEvent = async (eventId, updateData) => {
  const allowedUpdates = ["title", "description", "date", "time", "eventMode"];
  const updates = Object.keys(updateData);
  console.log("Updates:", updates);
  const isValidOperation = updates.every((update) =>
    allowedUpdates.includes(update)
  );
  if (!isValidOperation) {
    throw new ValidationError("Invalid updates!");
  }
  const eventData = await eventModel.findById(eventId);
  if (!eventData) {
    throw new ValidationError("Event not found");
  }
  updates.forEach((update) => {
    eventData[update] = updateData[update];
  });
  await eventData.save();
  return eventData;
};
const deleteEvent = async (eventId) => {
  const eventData = await eventModel.findByIdAndDelete(eventId);
  if (!eventData) {
    throw new ValidationError("Event not found");
  }
  return eventData;
};

const registerParticipant = async (eventId, userId, role,email) => {
  if (!role || role !== "attendee") {
    throw new ValidationError("Role must be attendee");
  }
  const eventData = await eventModel.findById(eventId);
  if (!eventData) {
    throw new NotFoundError("Event not found");
  }
  const isAlreadyParticipant = eventData.participants.some(
    (participant) => participant.user.toString() === userId
  );
  if (isAlreadyParticipant) {
    throw new ConflictError("User is already registered for this event");
  }
  const participant = {
    user: userId,
    role: role,
  };
  eventData.participants.push(participant);
  await eventData.save();
    console.log("User email:", email);
  try{

      await transporter.sendMail({
        to: email,
        subject: "Event Registration Confirmed",
        html: `<h3>You are registered for ${eventData.title}</h3>`,
      });
  }catch(err){
        console.error("Error sending email:", err);
  }
  return eventData;
};

module.exports = {
  createEvent,
  getEventById,
  getAllEvents,
  updateEvent,
  deleteEvent,
  registerParticipant,
};
