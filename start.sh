#!/bin/bash

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "🚀 Starting Fingerprint Enrollment Application..."
echo ""

# Function to check if a port is in use and kill the process
kill_port() {
    local port=$1
    local pid=$(lsof -ti:$port 2>/dev/null)
    if [ ! -z "$pid" ]; then
        echo "⚠️  Port $port is in use, killing process..."
        kill -9 $pid 2>/dev/null
        sleep 1
    fi
}

# Kill any existing processes on our ports
kill_port 5000
kill_port 3000
kill_port 3001

# Install Python dependencies
echo "📦 Checking Python dependencies..."
cd "$SCRIPT_DIR/backend"
if [ -f "requirements.txt" ]; then
    echo "Installing Python dependencies..."
    pip install -q -r requirements.txt
fi

# Install Node.js dependencies for both frontend and backend
echo "📦 Checking Node.js dependencies..."
cd "$SCRIPT_DIR/frontend"
if [ -f "package.json" ]; then
    npm install --silent
fi
cd "$SCRIPT_DIR/backend"
if [ -f "package.json" ]; then
    npm install --silent
fi

echo ""
echo "🎯 Starting services..."
echo ""

# Start Python Flask backend
echo "🐍 Starting Python Flask backend on port 5000..."
cd "$SCRIPT_DIR/backend/app"
python3 main.py > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
sleep 3

# Check if backend started successfully
if ps -p $BACKEND_PID > /dev/null; then
    echo "✅ Backend started successfully (PID: $BACKEND_PID)"
else
    echo "❌ Backend failed to start. Check /tmp/backend.log for details"
    cat /tmp/backend.log
    exit 1
fi

# Start Node.js frontend
echo ""
echo "🟢 Starting Node.js frontend on port 3000..."
cd "$SCRIPT_DIR/frontend"
npm start > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
sleep 2

# Check if frontend started successfully
if ps -p $FRONTEND_PID > /dev/null; then
    echo "✅ Frontend started successfully (PID: $FRONTEND_PID)"
else
    echo "❌ Frontend failed to start. Check /tmp/frontend.log for details"
    cat /tmp/frontend.log
    exit 1
fi

echo ""
echo "🎉 Application is running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for both processes
wait
