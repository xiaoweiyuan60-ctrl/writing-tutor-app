#!/bin/bash

# 演示数据初始化脚本
# 此脚本会创建测试账号、章节和兑换码

echo "======================================"
echo "  创建演示数据"
echo "======================================"
echo ""

API_BASE="http://localhost:3000/api"

# 检查后端是否运行
if ! curl -s $API_BASE/../health > /dev/null; then
    echo "❌ 错误: 后端服务未运行"
    echo "请先启动后端服务: cd backend && npm run dev"
    exit 1
fi

echo "✓ 后端服务运行正常"
echo ""

# 1. 注册管理员账号
echo "步骤 1/4: 注册管理员账号..."
ADMIN_RESPONSE=$(curl -s -X POST $API_BASE/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "测试管理员",
    "grade": "三年级",
    "username": "admin",
    "password": "admin123"
  }')

ADMIN_TOKEN=$(echo $ADMIN_RESPONSE | grep -o '"token":"[^"]*' | sed 's/"token":"//')

if [ -z "$ADMIN_TOKEN" ]; then
    echo "❌ 管理员注册失败"
    echo "可能已存在管理员账号，尝试登录..."
    
    LOGIN_RESPONSE=$(curl -s -X POST $API_BASE/auth/login \
      -H "Content-Type: application/json" \
      -d '{
        "username": "admin",
        "password": "admin123"
      }')
    
    ADMIN_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | sed 's/"token":"//')
    
    if [ -z "$ADMIN_TOKEN" ]; then
        echo "❌ 登录也失败了，请手动检查"
        exit 1
    fi
    echo "✓ 使用现有管理员账号"
else
    echo "✓ 管理员账号创建成功 (用户名: admin, 密码: admin123)"
fi

echo ""

# 2. 创建章节
echo "步骤 2/4: 创建测试章节..."

# 三年级上册
curl -s -X POST $API_BASE/chapters \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "grade": "三年级",
    "semester": "上册",
    "unit": "第一单元同步作文"
  }' > /dev/null

curl -s -X POST $API_BASE/chapters \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "grade": "三年级",
    "semester": "上册",
    "unit": "期中复习"
  }' > /dev/null

# 四年级上册
curl -s -X POST $API_BASE/chapters \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "grade": "四年级",
    "semester": "上册",
    "unit": "第一单元同步作文"
  }' > /dev/null

echo "✓ 创建了 3 个测试章节"
echo ""

# 3. 创建兑换码
echo "步骤 3/4: 创建兑换码..."

curl -s -X POST $API_BASE/redeem-codes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "code": "WELCOME2024",
    "isUniversal": true
  }' > /dev/null

curl -s -X POST $API_BASE/redeem-codes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "code": "TEST123",
    "isUniversal": true
  }' > /dev/null

echo "✓ 创建了 2 个兑换码: WELCOME2024, TEST123"
echo ""

# 4. 注册学生账号
echo "步骤 4/4: 注册测试学生账号..."

curl -s -X POST $API_BASE/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "张三",
    "grade": "三年级",
    "username": "student1",
    "password": "123456"
  }' > /dev/null

curl -s -X POST $API_BASE/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "李四",
    "grade": "四年级",
    "username": "student2",
    "password": "123456"
  }' > /dev/null

echo "✓ 创建了 2 个学生账号"
echo ""

echo "======================================"
echo "✅ 演示数据创建完成！"
echo "======================================"
echo ""
echo "📋 账号信息："
echo ""
echo "管理员账号:"
echo "  用户名: admin"
echo "  密码: admin123"
echo ""
echo "学生账号 1:"
echo "  用户名: student1"
echo "  密码: 123456"
echo "  年级: 三年级"
echo ""
echo "学生账号 2:"
echo "  用户名: student2"
echo "  密码: 123456"
echo "  年级: 四年级"
echo ""
echo "🎫 兑换码:"
echo "  • WELCOME2024 (通用)"
echo "  • TEST123 (通用)"
echo ""
echo "📚 已创建章节:"
echo "  • 三年级 上册 第一单元同步作文"
echo "  • 三年级 上册 期中复习"
echo "  • 四年级 上册 第一单元同步作文"
echo ""
echo "💡 下一步:"
echo "  1. 启动前端应用: cd frontend && flutter run"
echo "  2. 使用学生账号登录"
echo "  3. 使用兑换码解锁章节"
echo "  4. (可选) 使用管理员账号上传视频和配置内容"
echo ""
