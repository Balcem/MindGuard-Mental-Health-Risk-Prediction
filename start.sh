#!/bin/bash
echo "🧠 Starting MindGuard..."
echo ""

# Backend
echo "→ Starting .NET API..."
cd backend/MindGuard.API
dotnet restore --nologo -q
dotnet run &
BACKEND_PID=$!
echo "  API started (PID: $BACKEND_PID)"

# Wait for backend
sleep 4

# Frontend
echo "→ Starting React frontend..."
cd ../../frontend
npm install --silent
npm run dev &
FRONTEND_PID=$!
echo "  Frontend started (PID: $FRONTEND_PID)"

echo ""
echo "✅ MindGuard is running!"
echo "   Frontend: http://localhost:5173"
echo "   API:      http://localhost:5000"
echo "   Swagger:  http://localhost:5000/swagger"
echo ""
echo "   Login: admin@mindguard.com / Admin@123"
echo ""
echo "Press Ctrl+C to stop all services"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
