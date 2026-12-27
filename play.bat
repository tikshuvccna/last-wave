@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
if not exist dist call npm run build
call npx vite preview --port 5221 --open
