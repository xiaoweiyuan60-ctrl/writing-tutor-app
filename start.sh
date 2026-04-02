#!/bin/bash

echo "======================================"
echo "  互动作文学习工具 - 启动脚本"
echo "======================================"
echo ""

# 检查是否在项目根目录
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "❌ 错误：请在项目根目录运行此脚本"
    exit 1
fi

# 启动后端
echo "📦 启动后端服务..."
cd backend

# 检查.env文件
if [ ! -f ".env" ]; then
    echo "⚠️  未找到.env文件，正在复制.env.example..."
    cp .env.example .env
    echo "⚠️  请编辑 backend/.env 文件，填入必要的配置后重新运行此脚本"
    exit 1
fi

# 检查node_modules
if [ ! -d "node_modules" ]; then
    echo "📥 安装后端依赖..."
    npm install
fi

# 启动后端服务
echo "🚀 启动后端服务（端口3000）..."
npm run dev &
BACKEND_PID=$!

cd ..

echo ""
echo "======================================"
echo "✅ 后端服务已启动"
echo "======================================"
echo ""
echo "后端服务运行在: http://localhost:3000"
echo "API文档: /Users/edy/writing-tutor-app/docs/API.md"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo ""

# 等待用户中断
wait $BACKEND_PID
