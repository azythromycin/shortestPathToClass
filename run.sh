#!/bin/bash

# Start backend in background
cd backend
python -m uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 2

# Start frontend
cd ..
npm run dev

# Cleanup on exit
trap "kill $BACKEND_PID" EXIT

