@echo off
REM CCTV 央视频音频提取工具 - Windows 启动脚本

setlocal enabledelayedexpansion

cls
echo.
echo ╔════════════════════════════════════════════════════════╗
echo ║    CCTV 央视频音频提取工具启动脚本                    ║
echo ╚════════════════════════════════════════════════════════╝
echo.

REM 检查是否在项目目录
if not exist "package.json" (
    echo ❌ 错误：未在项目根目录运行此脚本
    echo 💡 请在项目根目录执行此脚本
    pause
    exit /b 1
)

REM 检查 Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误：未检测到 Node.js
    echo 💡 请先安装 Node.js: https://nodejs.org/
    pause
    exit /b 1
)

REM 检查 FFmpeg
where ffmpeg >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误：未检测到 FFmpeg
    echo 💡 请先安装 FFmpeg
    echo    Windows: choco install ffmpeg
    echo    或从 https://ffmpeg.org/download.html 下载
    pause
    exit /b 1
)

REM 显示版本信息
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i

echo ✓ Node.js: %NODE_VERSION%
echo ✓ npm: %NPM_VERSION%
echo ✓ FFmpeg: 已安装
echo.

REM 检查 node_modules
if not exist "node_modules" (
    echo 📦 检测到未安装依赖，正在安装...
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
    echo.
)

REM 启动服务
echo 🚀 正在启动服务...
echo.
call npm start

pause
