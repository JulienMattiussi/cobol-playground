#!/bin/bash

echo "🖥️  Starting COBOL Playground..."
echo ""

# Check if GnuCOBOL is installed
if ! command -v cobc &> /dev/null; then
    echo "❌ GnuCOBOL not found. Please install it:"
    echo "   sudo apt install gnucobol (Debian/Ubuntu)"
    echo "   brew install gnucobol (macOS)"
    exit 1
fi

echo "✅ GnuCOBOL found: $(cobc --version | head -1)"
echo ""

# Start backend in background
echo "🚀 Starting backend server on http://localhost:3001..."
cd backend && npm start > ../backend.log 2>&1 &
BACKEND_PID=$!

# Wait for backend to be ready
sleep 2
# Start frontend in background
echo "🚀 Starting frontend server on http://localhost:5173..."
cd frontend && npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!

# Wait for frontend to be ready
sleep 3

echo ""
echo "✨ COBOL Playground is running!"
echo ""
echo "📝 Frontend: http://localhost:5173"
echo "🔌 Backend:  http://localhost:3001"
echo ""
echo "📋 Logs:"
echo "   Backend:  tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "🛑 To stop: kill $BACKEND_PID $FRONTEND_PID"
echo "   Or: pkill -f 'node.*server.js' && pkill -f 'vite'"
echo ""

# Keep script running and wait for Ctrl+C
trap "echo ''; echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT

echo "Press Ctrl+C to stop all servers..."
wait
