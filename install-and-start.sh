#!/bin/bash

echo "======================================"
echo "  互动作文学习工具 - 自动安装脚本"
echo "======================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查是否在项目根目录
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo -e "${RED}❌ 错误：请在项目根目录运行此脚本${NC}"
    exit 1
fi

# 1. 检查并安装 Homebrew
echo -e "${YELLOW}📦 步骤 1/7: 检查 Homebrew...${NC}"
if ! command -v brew &> /dev/null; then
    echo "Homebrew 未安装，正在安装..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
else
    echo -e "${GREEN}✓ Homebrew 已安装${NC}"
fi

# 2. 检查并安装 Node.js
echo ""
echo -e "${YELLOW}📦 步骤 2/7: 检查 Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo "Node.js 未安装，正在安装..."
    brew install node
else
    echo -e "${GREEN}✓ Node.js 已安装 ($(node --version))${NC}"
fi

# 3. 检查并安装 MongoDB
echo ""
echo -e "${YELLOW}📦 步骤 3/7: 检查 MongoDB...${NC}"
if ! command -v mongod &> /dev/null; then
    echo "MongoDB 未安装，正在安装..."
    brew tap mongodb/brew
    brew install mongodb-community
else
    echo -e "${GREEN}✓ MongoDB 已安装${NC}"
fi

# 4. 检查并安装 Flutter
echo ""
echo -e "${YELLOW}📦 步骤 4/7: 检查 Flutter...${NC}"
if ! command -v flutter &> /dev/null; then
    echo "Flutter 未安装"
    echo "请访问 https://flutter.dev/docs/get-started/install 手动安装 Flutter"
    echo "或运行: brew install --cask flutter"
    read -p "是否现在安装 Flutter? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        brew install --cask flutter
    fi
else
    echo -e "${GREEN}✓ Flutter 已安装 ($(flutter --version | head -1))${NC}"
fi

# 5. 安装后端依赖
echo ""
echo -e "${YELLOW}📦 步骤 5/7: 安装后端依赖...${NC}"
cd backend
if [ ! -d "node_modules" ]; then
    npm install
    echo -e "${GREEN}✓ 后端依赖安装完成${NC}"
else
    echo -e "${GREEN}✓ 后端依赖已存在${NC}"
fi

# 创建上传目录
mkdir -p uploads/videos uploads/images uploads/audios
echo -e "${GREEN}✓ 上传目录已创建${NC}"

cd ..

# 6. 安装前端依赖
echo ""
echo -e "${YELLOW}📦 步骤 6/7: 安装前端依赖...${NC}"
cd frontend
if [ ! -d ".dart_tool" ]; then
    flutter pub get
    echo -e "${GREEN}✓ 前端依赖安装完成${NC}"
else
    echo -e "${GREEN}✓ 前端依赖已存在${NC}"
fi
cd ..

# 7. 启动 MongoDB
echo ""
echo -e "${YELLOW}🚀 步骤 7/7: 启动服务...${NC}"
echo "正在启动 MongoDB..."
brew services start mongodb-community 2>/dev/null || mongod --fork --logpath /usr/local/var/log/mongodb/mongo.log

sleep 2

# 检查 MongoDB 是否运行
if pgrep -x "mongod" > /dev/null; then
    echo -e "${GREEN}✓ MongoDB 已启动${NC}"
else
    echo -e "${YELLOW}⚠ MongoDB 启动可能失败，请手动检查${NC}"
fi

# 8. 启动后端服务
echo ""
echo "正在启动后端服务..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

sleep 3

# 检查后端是否启动成功
if curl -s http://localhost:3000/health > /dev/null; then
    echo -e "${GREEN}✓ 后端服务已启动 (http://localhost:3000)${NC}"
else
    echo -e "${YELLOW}⚠ 后端服务启动中，请稍候...${NC}"
fi

echo ""
echo "======================================"
echo -e "${GREEN}✅ 安装和配置完成！${NC}"
echo "======================================"
echo ""
echo "📋 服务信息："
echo "  • 后端 API: http://localhost:3000"
echo "  • 健康检查: http://localhost:3000/health"
echo "  • API 文档: $(pwd)/docs/API.md"
echo ""
echo "📱 启动前端应用："
echo "  cd $(pwd)/frontend"
echo "  flutter run"
echo ""
echo "⚠️  注意事项："
echo "  1. 如需使用 AI 功能，请在 backend/.env 中配置 OPENAI_API_KEY"
echo "  2. 第一个注册的用户将自动成为管理员"
echo "  3. 前端需要在 iOS/Android 模拟器或真机上运行"
echo ""
echo "📖 详细文档："
echo "  • 项目说明: $(pwd)/README.md"
echo "  • 用户手册: $(pwd)/docs/USER_GUIDE.md"
echo "  • 部署指南: $(pwd)/docs/DEPLOYMENT.md"
echo ""
echo "🛑 停止服务："
echo "  • 后端: kill $BACKEND_PID"
echo "  • MongoDB: brew services stop mongodb-community"
echo ""
echo "按 Ctrl+C 停止后端服务"
echo ""

# 保存 PID
echo $BACKEND_PID > backend.pid

# 等待用户中断
wait $BACKEND_PID
