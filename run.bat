@echo off
cd /d "%~dp0"
echo Open http://localhost:8766 in your browser
echo Press Ctrl+C to stop.
python -m http.server 8766
pause
