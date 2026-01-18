const request = require('supertest');
const express = require('express');
const userRoutes = require('../src/routes/userRoutes');
const userService = require('../src/services/userService');
const errorHandler = require('../src/middlewares/errorHandler');
const { ValidationError, NotFoundError, ConflictError } = require('../src/utils/errorClasses');

jest.mock('../src/services/userService');

const app = express();
app.use(express.json());
app.use('/api/v1/users', userRoutes);
app.use(errorHandler);

describe('User Routes', () => {
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe('POST /api/v1/users/register', () => {
    
    test('should register a user successfully with valid credentials', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePass123!'
      };

      const mockResponse = {
        id: '507f1f77bcf86cd799439011',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date().toISOString()
      };

      userService.registerUser.mockResolvedValueOnce(mockResponse);

      const response = await request(app)
        .post('/api/v1/users/register')
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User registered successfully');
      expect(response.body.data).toEqual(mockResponse);
      expect(userService.registerUser).toHaveBeenCalledWith(userData);
    });

    test('should fail when name is missing', async () => {
      const userData = {
        email: 'john@example.com',
        password: 'SecurePass123!'
      };

      const error = new ValidationError('Name is required and must be a string');
      userService.registerUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/register')
        .send(userData);

      expect(response.status).toBe(400);
      expect(userService.registerUser).toHaveBeenCalledWith(userData);
    });

    test('should fail when email is invalid', async () => {
      const userData = {
        name: 'John Doe',
        email: 'invalid-email',
        password: 'SecurePass123!'
      };

      const error = new ValidationError('A valid email is required');
      userService.registerUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/register')
        .send(userData);

      expect(response.status).toBe(400);
      expect(userService.registerUser).toHaveBeenCalledWith(userData);
    });

    test('should fail when password is too short', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Short1!'
      };

      const error = new ValidationError('Password must be at least 8 characters');
      userService.registerUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/register')
        .send(userData);

      expect(response.status).toBe(400);
      expect(userService.registerUser).toHaveBeenCalledWith(userData);
    });

    test('should fail when email is already registered', async () => {
      const userData = {
        name: 'John Doe',
        email: 'existing@example.com',
        password: 'SecurePass123!'
      };

      const error = new ConflictError('Email is already registered');
      userService.registerUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/register')
        .send(userData);

      expect(response.status).toBe(409);
      expect(userService.registerUser).toHaveBeenCalledWith(userData);
    });

    test('should fail when password lacks uppercase letter', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'secure123!'
      };

      const error = new ValidationError('Password must contain at least one uppercase letter');
      userService.registerUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/register')
        .send(userData);

      expect(response.status).toBe(400);
    });

    test('should fail when password lacks special character', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePass123'
      };

      const error = new ValidationError('Password must contain at least one special character');
      userService.registerUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/register')
        .send(userData);

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/v1/users/login', () => {
    
    test('should login user successfully with valid credentials', async () => {
      const loginData = {
        email: 'john@example.com',
        password: 'SecurePass123!'
      };

      const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
      userService.loginUser.mockResolvedValueOnce(mockToken);

      const response = await request(app)
        .post('/api/v1/users/login')
        .send(loginData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User logged in successfully');
      expect(response.body.data).toBe(mockToken);
      expect(userService.loginUser).toHaveBeenCalledWith(loginData);
    });

    test('should fail when email is missing', async () => {
      const loginData = {
        password: 'SecurePass123!'
      };

      const error = new ValidationError('A valid email is required');
      userService.loginUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/login')
        .send(loginData);

      expect(response.status).toBe(400);
      expect(userService.loginUser).toHaveBeenCalledWith(loginData);
    });

    test('should fail when password is missing', async () => {
      const loginData = {
        email: 'john@example.com'
      };

      const error = new ValidationError('Password is required and must be a string');
      userService.loginUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/login')
        .send(loginData);

      expect(response.status).toBe(400);
      expect(userService.loginUser).toHaveBeenCalledWith(loginData);
    });

    test('should fail when user does not exist', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'SecurePass123!'
      };

      const error = new NotFoundError('User with this email does not exist');
      userService.loginUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/login')
        .send(loginData);

      expect(response.status).toBe(404);
      expect(userService.loginUser).toHaveBeenCalledWith(loginData);
    });

    test('should fail when password is incorrect', async () => {
      const loginData = {
        email: 'john@example.com',
        password: 'WrongPassword123!'
      };

      const error = new ValidationError('Incorrect password');
      userService.loginUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/login')
        .send(loginData);

      expect(response.status).toBe(400);
      expect(userService.loginUser).toHaveBeenCalledWith(loginData);
    });

    test('should fail when email format is invalid', async () => {
      const loginData = {
        email: 'invalid-email',
        password: 'SecurePass123!'
      };

      const error = new ValidationError('A valid email is required');
      userService.loginUser.mockRejectedValueOnce(error);

      const response = await request(app)
        .post('/api/v1/users/login')
        .send(loginData);

      expect(response.status).toBe(400);
    });
  });
});
