@echo off
echo Starting MindGuard...
echo.

echo Starting .NET API...
start "MindGuard API" cmd /k "cd backend\MindGuard.API && dotnet restore --nologo -q && dotnet run"

timeout /t 5 /nobreak > nul

echo Starting React frontend...
start "MindGuard Frontend" cmd /k "cd frontend && npm install --silent && npm run dev"

echo.
echo MindGuard is starting...
echo   Frontend: http://localhost:5173
echo   API:      http://localhost:5000
echo   Swagger:  http://localhost:5000/swagger
echo.
echo   Login: admin@mindguard.com / Admin@123
pause
