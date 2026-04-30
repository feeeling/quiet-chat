@echo off
REM DeepSeek对话工具 - 构建脚本
REM 将多文件版本合并为单文件版本

echo 正在构建单文件版本...

REM 创建输出目录
if not exist "dist" mkdir dist

REM 创建单文件版本
(
echo ^<!DOCTYPE html^>
echo ^<html lang="zh-CN"^>
echo ^<head^>
echo   ^<meta charset="UTF-8"^>
echo   ^<meta name="viewport" content="width=device-width, initial-scale=1.0"^>
echo   ^<title^>DeepSeek对话工具^</title^>
echo   ^<link rel="icon" href="data:image/svg+xml,^<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'^>^<text y='.9em' font-size='90'^>🤖^</text^>^</svg^>"^>
echo   ^<style^>
type styles.css
echo   ^</style^>
echo ^</head^>
echo ^<body^>
type index-body.html
echo.
echo   ^<script^>
echo     // ============ 配置文件 ============
type config.js
echo.
echo     // ============ 加密模块 ============
type crypto.js
echo.
echo     // ============ 会话管理 ============
type session.js
echo.
echo     // ============ API封装 ============
type api.js
echo.
echo     // ============ 存储管理 ============
type storage.js
echo.
echo     // ============ 主应用 ============
type app.js
echo   ^</script^>
echo ^</body^>
echo ^</html^>
) > dist\deepseek-chat.html

echo 构建完成！输出文件：dist\deepseek-chat.html
echo 文件大小：
dir dist\deepseek-chat.html
