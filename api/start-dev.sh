#!/bin/bash
# Development start script

echo "Starting UMF API in development mode..."
echo "Environment: $NODE_ENV"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

# Start the development server
npm run dev
