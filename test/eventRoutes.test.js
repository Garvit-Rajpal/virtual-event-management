const request = require('supertest');
const express = require('express');
const eventRoutes = require('../src/routes/eventRoutes');
const eventService = require('../src/services/eventService');
const errorHandler = require('../src/middlewares/errorHandler');
const { ValidationError, NotFoundError, ConflictError } = require('../src/utils/errorClasses');

jest.mock('../src/services/eventService');

// Mock auth middleware to inject user without requiring JWT
jest.mock('../src/middlewares/authMiddleware', () => {
  return (req, res, next) => {
    req.user = { id: '507f1f77bcf86cd799439011', email: 'test@example.com' };
    next();
  };
});

// Mock authorization middleware
jest.mock('../src/middlewares/authorizationMiddleware', () => {
  return (req, res, next) => {
    next();
  };
});

const app = express();
app.use(express.json());
app.use('/api/v1/events', eventRoutes);
app.use(errorHandler);

describe('Event Routes', () => {
  
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/events (Create Event)', () => {

    test('should create an event successfully with valid data', async () => {
      const eventData = {
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        date: '2024-12-15',
        time: '10:00',
        eventMode: 'online'
      };

      const mockResponse = {
        _id: '607f1f77bcf86cd799439012',
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        date: '2024-12-15',
        time: '10:00',
        eventMode: 'online',
        participants: [{ user: '507f1f77bcf86cd799439011', role: 'organizer' }],
        createdAt: new Date().toISOString()
      };

      eventService.createEvent.mockResolvedValueOnce(mockResponse);

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Event created successfully');
      expect(response.body.data).toEqual(mockResponse);
    });

    test('should fail when title is missing', async () => {
      const eventData = {
        description: 'A comprehensive tech conference',
        date: '2024-12-15',
        time: '10:00',
        eventMode: 'online'
      };

      const error = new ValidationError('Title, Date, Time and Event Mode are required fields');
      eventService.createEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail when date is missing', async () => {
      const eventData = {
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        time: '10:00',
        eventMode: 'online'
      };

      const error = new ValidationError('Title, Date, Time and Event Mode are required fields');
      eventService.createEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail when time is missing', async () => {
      const eventData = {
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        date: '2024-12-15',
        eventMode: 'online'
      };

      const error = new ValidationError('Title, Date, Time and Event Mode are required fields');
      eventService.createEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail when eventMode is missing', async () => {
      const eventData = {
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        date: '2024-12-15',
        time: '10:00'
      };

      const error = new ValidationError('Title, Date, Time and Event Mode are required fields');
      eventService.createEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail when eventMode is invalid', async () => {
      const eventData = {
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        date: '2024-12-15',
        time: '10:00',
        eventMode: 'hybrid'
      };

      const error = new ValidationError('Event Mode must be either online or offline');
      eventService.createEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail when description is too short', async () => {
      const eventData = {
        title: 'Tech Conference 2024',
        description: 'Short',
        date: '2024-12-15',
        time: '10:00',
        eventMode: 'online'
      };

      const error = new ValidationError('Description must be at least 10 characters long');
      eventService.createEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail when date format is invalid', async () => {
      const eventData = {
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        date: 'invalid-date',
        time: '10:00',
        eventMode: 'online'
      };

      const error = new ValidationError('Invalid date format');
      eventService.createEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail when time format is invalid', async () => {
      const eventData = {
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        date: '2024-12-15',
        time: '25:00',
        eventMode: 'online'
      };

      const error = new ValidationError('Time must be in HH:MM 24-hour format');
      eventService.createEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/events (Get All Events)', () => {

    test('should fetch all events successfully', async () => {
      const mockEvents = [
        {
          _id: '607f1f77bcf86cd799439012',
          title: 'Tech Conference 2024',
          description: 'A comprehensive tech conference',
          date: '2024-12-15',
          time: '10:00',
          eventMode: 'online',
          participants: []
        },
        {
          _id: '607f1f77bcf86cd799439013',
          title: 'Web Development Workshop',
          description: 'Learn modern web development',
          date: '2024-12-20',
          time: '14:00',
          eventMode: 'offline',
          participants: []
        }
      ];

      eventService.getAllEvents.mockResolvedValueOnce(mockEvents);

      const response = await request(app)
        .get('/api/v1/events');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('All events fetched successfully');
      expect(response.body.data).toEqual(mockEvents);
      expect(eventService.getAllEvents).toHaveBeenCalled();
    });

    test('should return empty array when no events exist', async () => {
      eventService.getAllEvents.mockResolvedValueOnce([]);

      const response = await request(app)
        .get('/api/v1/events');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
    });
  });

  describe('GET /api/v1/events/:id (Get Event By ID)', () => {

    test('should fetch event by ID successfully', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const mockEvent = {
        _id: eventId,
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        date: '2024-12-15',
        time: '10:00',
        eventMode: 'online',
        participants: [{ user: { _id: '507f1f77bcf86cd799439011', name: 'John', email: 'john@example.com' }, role: 'organizer' }]
      };

      eventService.getEventById.mockResolvedValueOnce(mockEvent);

      const response = await request(app)
        .get(`/api/v1/events/${eventId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Event details fetched successfully');
      expect(response.body.data).toEqual(mockEvent);
      expect(eventService.getEventById).toHaveBeenCalledWith(eventId);
    });

    test('should fail when event ID is invalid', async () => {
      const eventId = 'invalid-id';

      const error = new ValidationError('Invalid event ID');
      eventService.getEventById.mockRejectedValueOnce(error);

      const response = await request(app)
        .get(`/api/v1/events/${eventId}`);

      expect(response.status).toBe(400);
    });

    test('should fail when event does not exist', async () => {
      const eventId = '607f1f77bcf86cd799439999';

      const error = new NotFoundError('Event not found');
      eventService.getEventById.mockRejectedValueOnce(error);

      const response = await request(app)
        .get(`/api/v1/events/${eventId}`);

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /api/v1/events/:id (Update Event)', () => {

    test('should update event successfully with valid data', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const updateData = {
        title: 'Updated Tech Conference',
        description: 'Updated description with more than 10 characters'
      };

      const mockUpdatedEvent = {
        _id: eventId,
        title: 'Updated Tech Conference',
        description: 'Updated description with more than 10 characters',
        date: '2024-12-15',
        time: '10:00',
        eventMode: 'online',
        participants: []
      };

      eventService.updateEvent.mockResolvedValueOnce(mockUpdatedEvent);

      const response = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Event updated successfully');
      expect(response.body.data).toEqual(mockUpdatedEvent);
      expect(eventService.updateEvent).toHaveBeenCalledWith(eventId, updateData);
    });

    test('should fail when trying to update with invalid field', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const updateData = {
        invalidField: 'some value'
      };

      const error = new ValidationError('Invalid updates!');
      eventService.updateEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .send(updateData);

      expect(response.status).toBe(400);
    });

    test('should fail when event does not exist', async () => {
      const eventId = '607f1f77bcf86cd799439999';
      const updateData = {
        title: 'Updated Title'
      };

      const error = new ValidationError('Event not found');
      eventService.updateEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .send(updateData);

      expect(response.status).toBe(400);
    });

    test('should fail when updating with invalid eventMode', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const updateData = {
        eventMode: 'hybrid'
      };

      const error = new ValidationError('Event Mode must be either online or offline');
      eventService.updateEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .send(updateData);

      expect(response.status).toBe(400);
    });

    test('should fail when description is too short', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const updateData = {
        description: 'Short'
      };

      const error = new ValidationError('Description must be at least 10 characters long');
      eventService.updateEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .send(updateData);

      expect(response.status).toBe(400);
    });

    test('should fail when date format is invalid', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const updateData = {
        date: 'invalid-date'
      };

      const error = new ValidationError('Invalid date format');
      eventService.updateEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .send(updateData);

      expect(response.status).toBe(400);
    });

    test('should fail when time format is invalid', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const updateData = {
        time: '25:00'
      };

      const error = new ValidationError('Time must be in HH:MM 24-hour format');
      eventService.updateEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .send(updateData);

      expect(response.status).toBe(400);
    });
  });

  describe('DELETE /api/v1/events/:id (Delete Event)', () => {

    test('should delete event successfully', async () => {
      const eventId = '607f1f77bcf86cd799439012';

      eventService.deleteEvent.mockResolvedValueOnce({});

      const response = await request(app)
        .delete(`/api/v1/events/${eventId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Event deleted successfully');
      expect(eventService.deleteEvent).toHaveBeenCalledWith(eventId);
    });

    test('should fail when event does not exist', async () => {
      const eventId = '607f1f77bcf86cd799439999';

      const error = new ValidationError('Event not found');
      eventService.deleteEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .delete(`/api/v1/events/${eventId}`);

      expect(response.status).toBe(400);
    });

    test('should fail when event ID is invalid', async () => {
      const eventId = 'invalid-id';

      const error = new ValidationError('Invalid event ID');
      eventService.deleteEvent.mockRejectedValueOnce(error);

      const response = await request(app)
        .delete(`/api/v1/events/${eventId}`);

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/v1/events/:id/register (Register For Event)', () => {

    test('should register user for event successfully and send confirmation email', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const registerData = { role: 'attendee' };

      const mockUpdatedEvent = {
        _id: eventId,
        title: 'Tech Conference 2024',
        description: 'A comprehensive tech conference',
        date: '2024-12-15',
        time: '10:00',
        eventMode: 'online',
        participants: [
          { user: '507f1f77bcf86cd799439011', role: 'organizer' },
          { user: '507f1f77bcf86cd799439011', role: 'attendee' }
        ]
      };

      eventService.registerParticipant.mockResolvedValueOnce(mockUpdatedEvent);

      const response = await request(app)
        .post(`/api/v1/events/${eventId}/register`)
        .send(registerData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User registered for event successfully');
      expect(response.body.data).toEqual(mockUpdatedEvent);
      expect(eventService.registerParticipant).toHaveBeenCalled();
      // Verify email is passed to the service for confirmation email
      expect(eventService.registerParticipant).toHaveBeenCalledWith(
        eventId,
        '507f1f77bcf86cd799439011',
        'attendee',
        'test@example.com'
      );
    });

    test('should register with default attendee role if not specified and send email', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const registerData = {};

      const mockUpdatedEvent = {
        _id: eventId,
        title: 'Tech Conference 2024',
        participants: [
          { user: '507f1f77bcf86cd799439011', role: 'attendee' }
        ]
      };

      eventService.registerParticipant.mockResolvedValueOnce(mockUpdatedEvent);

      const response = await request(app)
        .post(`/api/v1/events/${eventId}/register`)
        .send(registerData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      // Verify confirmation email is sent with user email
      expect(eventService.registerParticipant).toHaveBeenCalledWith(
        eventId,
        '507f1f77bcf86cd799439011',
        'attendee',
        'test@example.com'
      );
    });

    test('should fail when event does not exist and not send email', async () => {
      const eventId = '607f1f77bcf86cd799439999';
      const registerData = { role: 'attendee' };

      const error = new ValidationError('Event not found');
      eventService.registerParticipant.mockRejectedValueOnce(error);

      const response = await request(app)
        .post(`/api/v1/events/${eventId}/register`)
        .send(registerData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail when user is already registered and not send duplicate email', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const registerData = { role: 'attendee' };

      const error = new ConflictError('User is already registered for this event');
      eventService.registerParticipant.mockRejectedValueOnce(error);

      const response = await request(app)
        .post(`/api/v1/events/${eventId}/register`)
        .send(registerData);

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });

    test('should fail when role is not attendee', async () => {
      const eventId = '607f1f77bcf86cd799439012';
      const registerData = { role: 'organizer' };

      const error = new ValidationError('Role must be attendee');
      eventService.registerParticipant.mockRejectedValueOnce(error);

      const response = await request(app)
        .post(`/api/v1/events/${eventId}/register`)
        .send(registerData);

      expect(response.status).toBe(400);
    });
  });
});
