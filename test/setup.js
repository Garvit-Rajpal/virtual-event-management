// Mock MongoDB models before importing services
jest.mock('../src/models/userModel');
jest.mock('../src/models/eventModel');

// Mock console to reduce noise during tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  // Keep error output for debugging
  error: console.error,
};
