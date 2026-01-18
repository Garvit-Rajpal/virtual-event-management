# Virtual Event Management API

A comprehensive Node.js/Express-based REST API for managing virtual and in-person events. Users can register, authenticate, create events, and manage event participants with full role-based access control.

## Features

### User Management
- **User Registration** - Register new users with secure password hashing (bcrypt)
- **User Login** - Authenticate users and receive JWT tokens
- **Password Validation** - Strong password requirements (minimum 8 chars, uppercase, lowercase, numbers, special characters)
- **Email Validation** - Unique email addresses with format validation

### Event Management
- **Create Events** - Organize new events (online/offline)
- **View Events** - Browse all events or fetch specific event details
- **Update Events** - Modify event details (title, description, date, time, mode)
- **Delete Events** - Remove events from the system
- **Event Participants** - Track event attendees and organizers

### Event Registration
- **Register for Events** - Users can register as attendees for events
- **Prevent Duplicates** - Automatic validation to prevent duplicate registrations
- **Role Management** - Support for organizer and attendee roles
- **Email Notifications** - Automatic confirmation emails sent upon successful registration

### Email Notifications
- **Event Registration Confirmation** - Sends confirmation email when users register for events
- **Nodemailer Integration** - Uses Nodemailer with Gmail SMTP for reliable email delivery
- **HTML Email Templates** - Formatted HTML emails with event details

### Security Features
- **JWT Authentication** - Secure token-based authentication (24-hour expiry)
- **Authorization** - Role-based access control for event modifications
- **Error Handling** - Comprehensive error handling with proper HTTP status codes
- **Data Validation** - Input validation for all endpoints

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Email Service**: Nodemailer (Gmail SMTP)
- **Testing**: Jest + Supertest
- **Environment**: dotenv

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Setup Steps

1. **Clone the repository**
```bash
git clone <repository-url>
cd virtual-event-management
```

2. **Install dependencies**
```bash
npm install
```

3. **Create .env file**
```bash
cp .env.example .env
```

4. **Configure environment variables**
Create a `.env` file in the root directory with the following:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/virtual-event-management
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/virtual-event-management

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRY=24h

# Bcrypt Configuration
SALT_ROUNDS=10

# Email Configuration (Nodemailer - Gmail)
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_app_password_or_gmail_password

# Logging
LOG_LEVEL=info
```

**Note**: For Gmail SMTP, you may need to:
1. Enable "Less secure app access" or
2. Generate an "App Password" if you have 2-factor authentication enabled
See [Gmail SMTP Setup Guide](https://support.google.com/accounts/answer/185833)

5. **Start MongoDB**
```bash
# Local MongoDB
mongod

# OR use MongoDB Atlas connection string
```

6. **Run the application**
```bash
# Development mode
npm start

# Watch mode (auto-restart on file changes)
npm run dev
```

The API will be available at `http://localhost:5000`

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## API Endpoints

### User Endpoints

#### Register User
```
POST /api/v1/users/register
Content-Type: application/json

Request Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}

Success Response (201):
{
  "message": "User registered successfully",
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2026-01-18T10:00:00.000Z"
  },
  "timestamp": "2026-01-18T10:00:00.000Z"
}
```

#### Login User
```
POST /api/v1/users/login
Content-Type: application/json

Request Body:
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}

Success Response (200):
{
  "message": "User logged in successfully",
  "success": true,
  "data": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "timestamp": "2026-01-18T10:00:00.000Z"
}
```

### Event Endpoints

#### Create Event
```
POST /api/v1/events
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body:
{
  "title": "Tech Conference 2024",
  "description": "A comprehensive tech conference covering modern web technologies",
  "date": "2024-12-15",
  "time": "10:00",
  "eventMode": "online"
}

Success Response (201):
{
  "message": "Event created successfully",
  "success": true,
  "data": {
    "_id": "607f1f77bcf86cd799439012",
    "title": "Tech Conference 2024",
    "description": "A comprehensive tech conference covering modern web technologies",
    "date": "2024-12-15",
    "time": "10:00",
    "eventMode": "online",
    "participants": [
      {
        "user": "507f1f77bcf86cd799439011",
        "role": "organizer"
      }
    ],
    "createdAt": "2026-01-18T10:00:00.000Z"
  },
  "timestamp": "2026-01-18T10:00:00.000Z"
}
```

#### Get All Events
```
GET /api/v1/events
(No Authentication Required)

Success Response (200):
{
  "message": "All events fetched successfully",
  "success": true,
  "data": [
    {
      "_id": "607f1f77bcf86cd799439012",
      "title": "Tech Conference 2024",
      "description": "A comprehensive tech conference",
      "date": "2024-12-15",
      "time": "10:00",
      "eventMode": "online",
      "participants": [...]
    }
  ],
  "timestamp": "2026-01-18T10:00:00.000Z"
}
```

#### Get Event by ID
```
GET /api/v1/events/:id
(No Authentication Required)

Success Response (200):
{
  "message": "Event details fetched successfully",
  "success": true,
  "data": {
    "_id": "607f1f77bcf86cd799439012",
    "title": "Tech Conference 2024",
    "description": "A comprehensive tech conference",
    "date": "2024-12-15",
    "time": "10:00",
    "eventMode": "online",
    "participants": [
      {
        "user": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "John Doe",
          "email": "john@example.com"
        },
        "role": "organizer"
      }
    ]
  },
  "timestamp": "2026-01-18T10:00:00.000Z"
}
```

#### Update Event
```
PUT /api/v1/events/:id
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body (Any of these fields):
{
  "title": "Updated Tech Conference",
  "description": "Updated description with at least 10 characters",
  "date": "2024-12-20",
  "time": "14:00",
  "eventMode": "offline"
}

Success Response (200):
{
  "message": "Event updated successfully",
  "success": true,
  "data": {
    "_id": "607f1f77bcf86cd799439012",
    "title": "Updated Tech Conference",
    "description": "Updated description with at least 10 characters",
    "date": "2024-12-20",
    "time": "14:00",
    "eventMode": "offline",
    "participants": [...]
  },
  "timestamp": "2026-01-18T10:00:00.000Z"
}
```

#### Delete Event
```
DELETE /api/v1/events/:id
Authorization: Bearer <JWT_TOKEN>

Success Response (200):
{
  "message": "Event deleted successfully",
  "success": true,
  "timestamp": "2026-01-18T10:00:00.000Z"
}
```

#### Register for Event
```
POST /api/v1/events/:id/register
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body (Optional - defaults to "attendee"):
{
  "role": "attendee"
}

Success Response (200):
{
  "message": "User registered for event successfully",
  "success": true,
  "data": {
    "_id": "607f1f77bcf86cd799439012",
    "title": "Tech Conference 2024",
    "participants": [
      {
        "user": "507f1f77bcf86cd799439011",
        "role": "organizer"

Note: A confirmation email with event details will be automatically sent to the registered user's email address.
      },
      {
        "user": "507f1f77bcf86cd799439012",
        "role": "attendee"
      }
    ]
  },
  "timestamp": "2026-01-18T10:00:00.000Z"
}
```

## Validation Rules

### User Registration
- **Name**: Required, must be a string
- **Email**: Required, must be valid email format, must be unique
- **Password**: Required, minimum 8 characters, must contain:
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character (!@#$%^&*()_+-=[]{}`;':"\\|,.<>/?`~)
  - Cannot be a common password or contain spaces

### Event Creation/Update
- **Title**: Required
- **Date**: Required, must be valid date format
- **Time**: Required, must be in HH:MM 24-hour format (00:00-23:59)
- **Event Mode**: Required, must be either "online" or "offline"
- **Description**: Optional, but if provided must be at least 10 characters

## Error Responses

### Common Error Codes
- `400 Bad Request` - Validation error or invalid input
- `401 Unauthorized` - Missing or invalid JWT token
- `403 Forbidden` - User lacks permission to perform action
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists (e.g., duplicate email)
- `500 Internal Server Error` - Server-side error

### Error Response Format
```json
{
  "success": false,
  "error": "Error message describing what went wrong",
  "statusCode": 400,
  "timestamp": "2026-01-18T10:00:00.000Z"
}
```

## Project Structure

```
virtual-event-management/
├── src/
│   ├── app.js                 # Express app configuration
│   ├── index.js               # Server entry point
│   ├── config/
│   │   ├── index.js           # Configuration management
│   │   └── mailer.js          # Nodemailer configuration for email service
│   ├── controllers/           # Route handlers
│   │   ├── userController.js
│   │   └── eventController.js
│   ├── middlewares/           # Custom middlewares
│   │   ├── authMiddleware.js
│   │   ├── authorizationMiddleware.js
│   │   ├── asyncHandler.js
│   │   └── errorHandler.js
│   ├── models/                # Mongoose schemas
│   │   ├── userModel.js
│   │   └── eventModel.js
│   ├── routes/                # API routes
│   │   ├── userRoutes.js
│   │   └── eventRoutes.js
│   ├── services/              # Business logic
│   │   ├── userService.js
│   │   └── eventService.js
│   └── utils/
│       └── errorClasses.js    # Custom error classes
├── test/                      # Test files
│   ├── userRoutes.test.js
│   ├── eventRoutes.test.js
│   ├── setup.js
│   └── README.md
├── package.json
├── jest.config.js
└── README.md
```

## Example Usage with cURL

### Register a User
```bash
curl -X POST http://localhost:5000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### Login User
```bash
curl -X POST http://localhost:5000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### Create Event (Replace TOKEN with JWT)
```bash
curl -X POST http://localhost:5000/api/v1/events \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Tech Conference 2024",
    "description": "A comprehensive tech conference",
    "date": "2024-12-15",
    "time": "10:00",
    "eventMode": "online"
  }'
```

###

### Register for Event (Replace TOKEN and EVENT_ID)
```bash
curl -X POST http://localhost:5000/api/v1/events/EVENT_ID/register \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "attendee"
  }'
# This will automatically send a confirmation email to the registered user
``` Get All Events
```bash
curl http://localhost:5000/api/v1/events
```

## Contributing

1. Create a feature branch (`git checkout -b feature/AmazingFeature`)
2. Commit changes (`git commit -m 'Add AmazingFeature'`)
3. Push to branch (`git push origin feature/AmazingFeature`)
4. Open a Pull Request

