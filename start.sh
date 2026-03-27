#!/bin/bash

echo "🚀 Starting Fingerprint Enrollment Application..."
echo ""

# Function to check if a port is in use
is_port_in_use() {
    lsof -i :$1 > /dev/null 2>&1
    return $?
}

# Check Python dependencies
echo "📦 Checking Python dependencies..."
cd /workspace/backend
if ! python -c "import flask" 2>/dev/null; then
    echo "Installing Python dependencies..."
    pip install -r requirements.txt
fi

# Check Node dependencies
echo "📦 Checking Node.js dependencies..."
cd /workspace/frontend
if [ ! -d "node_modules" ]; then
    echo "Installing Node.js dependencies..."
    npm install
fi

echo ""
echo "🎯 Starting services..."
echo ""

# Start Python backend in background
echo "🐍 Starting Python Flask backend on port 5000..."
cd /workspace/backend
python app/main.py > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait for backend to start
sleep 3

# Check if backend started successfully
if kill -0 $BACKEND_PID 2>/dev/null; then
    echo "✅ Backend started successfully"
else
    echo "❌ Backend failed to start. Check /tmp/backend.log for details"
    exit 1
fi

# Start Node.js frontend
echo ""
echo "🟢 Starting Node.js frontend on port 3000..."
cd /workspace/frontend
npm start

# Cleanup on exit
trap "kill $BACKEND_PID 2>/dev/null; echo 'Stopped all services'; exit" INT TERM EXIT
