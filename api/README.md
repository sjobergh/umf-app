# UMf API

A RESTful API built with TypeScript and Express.

## Features

- TypeScript support
- Express.js framework
- RESTful routing
- Error handling
- Logging
- Environment configuration
- CORS and security headers

## Project Structure

```
src/
├── app.ts              # Main application setup
├── server.ts           # Server entry point
├── config/             # Configuration files
├── controllers/        # Request handlers
├── routes/             # Route definitions
├── middleware/         # Custom middleware
├── models/             # Data models (if using a database)
├── utils/              # Utility functions
└── utils/logger.ts     # Logging utility
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install
```

### Running the Application

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Run in production
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Check API health status

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-here
DATABASE_URL=mongodb://localhost:27017/umf-api
```

## Scripts

- `npm run dev` - Run in development mode with watch
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start the production server
- `npm test` - Run tests (currently placeholder)