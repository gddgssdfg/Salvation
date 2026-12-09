@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo 请先安装 Node.js 20 或以上版本。
  pause
  exit /b 1
)
echo Salvation 归生
echo 启动后请在浏览器打开 http://127.0.0.1:4173
echo 关闭此窗口即可停止游戏服务。
node server.mjs
pause
