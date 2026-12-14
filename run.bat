@echo off
cd /d "%~dp0"
echo Starting Star Men's Park E-Commerce Server...
start "" http://127.0.0.1:8000
python server.py
pause
