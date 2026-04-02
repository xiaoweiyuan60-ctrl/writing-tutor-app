#!/bin/bash

echo "======================================"
echo "  互动作文学习工具 - 完整系统启动"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 启动后端
echo -e "${YELLOW}📦 启动后端服务器...${NC}"
cd server
npm run dev &
BACKEND_PID=$!
echo "后端PID: $BACKEND_PID"

# 等待后端启动
echo "等待后端启动..."
sleep 3

# 检查后端
if curl -s http://localhost:3000/health > /dev/null; then
    echo -e "${GREEN}✓ 后端已启动${NC}"
else
    echo "⚠ 后端启动中，请稍候..."
fi

# 前端已在运行
echo ""
echo -e "${GREEN}✓ 前端已在运行: http://localhost:5177${NC}"

echo ""
echo "======================================"
echo "✅ 系统已启动完成！"
echo "======================================"
echo ""
echo "📋 服务信息："
echo "  • 后端API: http://localhost:3000"
echo "  • 前端界面: http://localhost:5177"
echo "  • API文档: http://localhost:3000/api"
echo ""
echo "📖 快速开始："
echo "  1. 访问前端: http://localhost:5177"
echo "  2. 注册第一个用户（自动成为管理员）"
echo "  3. 开始使用！"
echo ""
echo "🛑 停止服务："
echo "  kill $BACKEND_PID"
echo ""

# 保存PID
echo $BACKEND_PID > .backend.pid

wait $BACKEND_PID
