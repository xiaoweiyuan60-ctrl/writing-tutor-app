#!/bin/bash

echo "======================================"
echo "  完整自动安装脚本"
echo "======================================"
echo ""

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 加载NVM
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

cd /Users/edy/writing-tutor-app

# 安装Node.js
echo -e "${YELLOW}📦 安装 Node.js (这可能需要几分钟)...${NC}"
nvm install --lts
nvm use --lts

echo -e "${GREEN}✓ Node.js 安装完成${NC}"
node --version
npm --version

# 安装后端依赖
echo ""
echo -e "${YELLOW}📦 安装后端依赖...${NC}"
cd backend
npm install

echo -e "${GREEN}✓ 后端依赖安装完成${NC}"

# 创建上传目录
mkdir -p uploads/videos uploads/images uploads/audios

# 安装MongoDB
echo ""
echo -e "${YELLOW}📦 安装 MongoDB...${NC}"
brew tap mongodb/brew 2>/dev/null
brew install mongodb-community 2>/dev/null || echo "MongoDB 可能已安装"

# 启动MongoDB
echo -e "${YELLOW}🚀 启动 MongoDB...${NC}"
brew services start mongodb-community 2>/dev/null || mongod --fork --logpath /usr/local/var/log/mongodb/mongo.log 2>/dev/null

sleep 2

# 停止Python临时服务器
echo ""
echo -e "${YELLOW}🛑 停止临时Web服务器...${NC}"
pkill -f "python3 -m http.server 3000" 2>/dev/null

# 启动完整的Node.js后端
echo -e "${YELLOW}🚀 启动完整后端服务...${NC}"
npm run dev &
BACKEND_PID=$!

sleep 3

echo ""
echo "======================================"
echo -e "${GREEN}✅ 安装和启动完成！${NC}"
echo "======================================"
echo ""
echo "🌐 Web控制台: http://localhost:3000"
echo "📡 API健康检查: http://localhost:3000/health"
echo ""
echo "📱 启动前端应用:"
echo "  cd /Users/edy/writing-tutor-app/frontend"
echo "  flutter run"
echo ""
echo "🎮 创建演示数据:"
echo "  cd /Users/edy/writing-tutor-app"
echo "  ./demo-setup.sh"
echo ""
echo "🛑 停止服务:"
echo "  kill $BACKEND_PID"
echo ""
echo "后端PID: $BACKEND_PID"
echo $BACKEND_PID > backend.pid

wait $BACKEND_PID
