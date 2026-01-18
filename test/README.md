# Test Suite Documentation

This folder contains comprehensive test suites for the Virtual Event Management API.

## Test Files

### 1. userRoutes.test.js
Tests for user authentication endpoints with complete failure scenarios:

**POST /api/v1/users/register**
- ✅ Success case with valid credentials
- ❌ Missing name
- ❌ Invalid email format
- ❌ Password too short
- ❌ Email already registered
- ❌ Password lacks uppercase letter
- ❌ Password lacks special character

**POST /api/v1/users/login**
- ✅ Success case with valid credentials
- ❌ Missing email
- ❌ Missing password
- ❌ User does not exist
- ❌ Incorrect password
- ❌ Invalid email format

### 2. eventRoutes.test.js
Tests for event management endpoints with complete failure scenarios:

**POST /api/v1/events (Create Event)**
- ✅ Success case with valid data
- ❌ Missing title
- ❌ Missing date
- ❌ Missing time
- ❌ Missing eventMode
- ❌ Invalid eventMode
- ❌ Description too short
- ❌ Invalid date format
- ❌ Invalid time format

**GET /api/v1/events (Get All Events)**
- ✅ Fetch all events
- ✅ Empty events array

**GET /api/v1/events/:id (Get Event By ID)**
- ✅ Fetch single event
- ❌ Invalid event ID
- ❌ Event not found

**PUT /api/v1/events/:id (Update Event)**
- ✅ Update with valid data
- ❌ Invalid field in update
- ❌ Event not found
- ❌ Invalid eventMode
- ❌ Description too short
- ❌ Invalid date format
- ❌ Invalid time format

**DELETE /api/v1/events/:id (Delete Event)**
- ✅ Delete event
- ❌ Event not found
- ❌ Invalid event ID

**POST /api/v1/events/:id/register (Register For Event)**
- ✅ Register user successfully
- ✅ Register with default role
- ❌ Event not found
- ❌ User already registered
- ❌ Invalid role

## Running Tests

### Install dependencies
```bash
npm install
```

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Generate coverage report
```bash
npm run test:coverage
```

## Mocking Strategy

### Database Mocking
- All database models (User, Event) are mocked using Jest's `jest.mock()`
- Services are mocked to avoid actual database calls
- This ensures tests run fast and are isolated

### Authentication Mocking
- Auth middleware is mocked in tests
- User ID is automatically injected as: `507f1f77bcf86cd799439011`
- Authorization checks are bypassed for update/delete operations

### Error Scenarios
All error types are mocked:
- `ValidationError` (400) - Input validation failures
- `ConflictError` (409) - Resource conflict (e.g., duplicate email)
- `NotFoundError` (404) - Resource not found

## Test Structure

Each test follows this pattern:
1. **Arrange** - Prepare test data and mock responses
2. **Act** - Make HTTP request
3. **Assert** - Verify response status, body, and mock calls

Example:
```javascript
test('should register a user successfully', async () => {
  // Arrange
  const userData = { name: 'John', email: 'john@example.com', password: 'Pass123!' };
  userService.registerUser.mockResolvedValue(mockResponse);

  // Act
  const response = await request(app)
    .post('/api/v1/users/register')
    .send(userData);

  // Assert
  expect(response.status).toBe(201);
  expect(response.body.success).toBe(true);
});
```

## Coverage

The test suite aims for high coverage across:
- All API route handlers
- Success paths
- All failure/error scenarios
- Input validation
- Authorization checks

## Future Enhancements

- Add integration tests with real MongoDB
- Add performance/load testing
- Add E2E tests with API testing tools
- Add service layer unit tests
