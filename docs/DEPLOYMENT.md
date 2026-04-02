# 部署指南

## 服务器要求

### 硬件要求
- CPU: 2核及以上
- 内存: 4GB及以上
- 存储: 50GB及以上（视频文件较多时需更大空间）

### 软件要求
- 操作系统: Ubuntu 20.04+ / CentOS 7+
- Node.js: 16.x 或更高版本
- MongoDB: 5.x 或更高版本
- Nginx: 1.18+ (可选，用于反向代理)

## 后端部署

### 1. 安装依赖

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 安装 MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# 启动 MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 2. 部署应用

```bash
# 克隆或上传代码
cd /var/www
git clone <your-repo-url> writing-tutor-app
# 或使用 scp 上传文件

cd writing-tutor-app/backend

# 安装依赖
npm install --production

# 配置环境变量
cp .env.example .env
nano .env
```

### 3. 配置 .env

```env
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/writing-tutor
JWT_SECRET=your-very-secure-random-secret-key-change-this
OPENAI_API_KEY=sk-your-openai-api-key
UPLOAD_PATH=/var/www/writing-tutor-app/backend/uploads
MAX_FILE_SIZE=100000000
FRONTEND_URL=https://your-domain.com
```

### 4. 使用 PM2 管理进程

```bash
# 安装 PM2
sudo npm install -g pm2

# 启动应用
pm2 start src/server.js --name writing-tutor-backend

# 设置开机自启
pm2 startup
pm2 save

# 查看日志
pm2 logs writing-tutor-backend

# 重启应用
pm2 restart writing-tutor-backend
```

### 5. 配置 Nginx 反向代理

```bash
# 安装 Nginx
sudo apt install -y nginx

# 创建配置文件
sudo nano /etc/nginx/sites-available/writing-tutor
```

**Nginx 配置内容：**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # API 代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态文件服务
    location /uploads {
        alias /var/www/writing-tutor-app/backend/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # 文件上传大小限制
    client_max_body_size 100M;
}
```

```bash
# 启用站点
sudo ln -s /etc/nginx/sites-available/writing-tutor /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### 6. 配置 SSL (使用 Let's Encrypt)

```bash
# 安装 Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

## 移动应用部署

### Android 打包

```bash
cd frontend

# 构建 APK
flutter build apk --release

# 构建 App Bundle (Google Play)
flutter build appbundle --release

# 输出位置
# APK: build/app/outputs/flutter-apk/app-release.apk
# Bundle: build/app/outputs/bundle/release/app-release.aab
```

### iOS 打包

```bash
cd frontend

# 构建 iOS 应用
flutter build ios --release

# 使用 Xcode 进行签名和发布
# 1. 打开 ios/Runner.xcworkspace
# 2. 配置签名证书
# 3. Archive 并上传到 App Store Connect
```

## 数据库备份

### 自动备份脚本

创建 `/var/scripts/backup-mongodb.sh`：

```bash
#!/bin/bash

# 配置
BACKUP_DIR="/var/backups/mongodb"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="writing-tutor"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份数据库
mongodump --db $DB_NAME --out $BACKUP_DIR/$DATE

# 压缩备份
tar -czf $BACKUP_DIR/$DATE.tar.gz -C $BACKUP_DIR $DATE
rm -rf $BACKUP_DIR/$DATE

# 删除30天前的备份
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_DIR/$DATE.tar.gz"
```

```bash
# 设置执行权限
chmod +x /var/scripts/backup-mongodb.sh

# 添加到 crontab (每天凌晨2点执行)
crontab -e
# 添加：0 2 * * * /var/scripts/backup-mongodb.sh
```

### 恢复备份

```bash
# 解压备份
tar -xzf /var/backups/mongodb/20240101_020000.tar.gz -C /tmp

# 恢复数据库
mongorestore --db writing-tutor /tmp/20240101_020000/writing-tutor
```

## 监控和日志

### 应用监控

```bash
# 查看 PM2 状态
pm2 status

# 查看应用日志
pm2 logs writing-tutor-backend

# 查看错误日志
pm2 logs writing-tutor-backend --err

# 清空日志
pm2 flush
```

### 系统监控

```bash
# 安装 htop
sudo apt install htop

# 监控系统资源
htop

# 查看磁盘使用
df -h

# 查看 MongoDB 状态
sudo systemctl status mongod
```

### Nginx 日志

```bash
# 访问日志
tail -f /var/log/nginx/access.log

# 错误日志
tail -f /var/log/nginx/error.log
```

## 性能优化

### 1. MongoDB 优化

```javascript
// 连接 MongoDB shell
mongosh

// 使用数据库
use writing-tutor

// 创建索引
db.users.createIndex({ username: 1 }, { unique: true })
db.chapters.createIndex({ grade: 1, semester: 1, unit: 1 }, { unique: true })
db.useractivities.createIndex({ userId: 1, sessionStart: -1 })
db.chapteraccesses.createIndex({ userId: 1, chapterId: 1 }, { unique: true })
```

### 2. Nginx 缓存配置

```nginx
# 添加到 http 块
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=1g inactive=60m;

server {
    # ... 其他配置 ...

    location /api {
        proxy_cache api_cache;
        proxy_cache_valid 200 5m;
        proxy_cache_bypass $http_cache_control;
        add_header X-Cache-Status $upstream_cache_status;
        
        proxy_pass http://localhost:3000;
        # ... 其他 proxy 设置 ...
    }
}
```

### 3. 使用 CDN

建议将以下资源托管到 CDN：
- 视频文件
- 图片文件
- 音频文件

可以使用：
- 阿里云 OSS + CDN
- 腾讯云 COS + CDN
- AWS S3 + CloudFront

## 安全加固

### 1. 防火墙配置

```bash
# 安装 ufw
sudo apt install ufw

# 允许 SSH
sudo ufw allow 22

# 允许 HTTP/HTTPS
sudo ufw allow 80
sudo ufw allow 443

# 启用防火墙
sudo ufw enable
```

### 2. MongoDB 安全

```javascript
// 创建管理员用户
mongosh

use admin
db.createUser({
  user: "admin",
  pwd: "secure-password",
  roles: [ { role: "userAdminAnyDatabase", db: "admin" } ]
})

use writing-tutor
db.createUser({
  user: "writing_tutor_user",
  pwd: "another-secure-password",
  roles: [ { role: "readWrite", db: "writing-tutor" } ]
})
```

更新 MongoDB 配置 `/etc/mongod.conf`：

```yaml
security:
  authorization: enabled

net:
  bindIp: 127.0.0.1
```

重启 MongoDB：

```bash
sudo systemctl restart mongod
```

更新应用 `.env`：

```env
MONGODB_URI=mongodb://writing_tutor_user:another-secure-password@localhost:27017/writing-tutor
```

### 3. 限流保护

安装依赖：

```bash
npm install express-rate-limit
```

在 `server.js` 中添加：

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 限制100个请求
});

app.use('/api/', limiter);
```

## 故障排查

### 常见问题

1. **应用无法启动**
   - 检查端口是否被占用：`lsof -i :3000`
   - 查看 PM2 日志：`pm2 logs`
   - 检查环境变量配置

2. **MongoDB 连接失败**
   - 确认 MongoDB 运行状态：`sudo systemctl status mongod`
   - 检查连接字符串
   - 查看 MongoDB 日志：`sudo tail -f /var/log/mongodb/mongod.log`

3. **文件上传失败**
   - 检查上传目录权限：`ls -la /var/www/writing-tutor-app/backend/uploads`
   - 确认 Nginx 上传大小限制
   - 查看磁盘空间：`df -h`

4. **视频播放问题**
   - 确认视频文件存在
   - 检查 Nginx 静态文件配置
   - 验证 CORS 设置

## 更新部署

```bash
# 拉取最新代码
cd /var/www/writing-tutor-app
git pull origin main

# 更新后端
cd backend
npm install
pm2 restart writing-tutor-backend

# 清空缓存
pm2 flush
```

## 回滚操作

```bash
# 查看 Git 历史
git log --oneline

# 回滚到指定版本
git checkout <commit-hash>

# 重启应用
pm2 restart writing-tutor-backend
```
