// 简化版服务器 - 无需MongoDB和OpenAI，可以立即运行
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;

// 简单的路由处理
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // 健康检查
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'ok', 
      message: '服务器运行正常',
      mode: 'simplified',
      note: '简化版服务器，完整功能请运行 ./complete-install.sh'
    }));
    return;
  }

  // 主页 - Web控制台
  if (pathname === '/' || pathname === '/index.html') {
    const htmlPath = path.join(__dirname, 'public', 'index.html');
    fs.readFile(htmlPath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('404 Not Found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
    return;
  }

  // 静态文件
  if (pathname.startsWith('/uploads/') || pathname.match(/\.(css|js|png|jpg|jpeg|gif|svg)$/)) {
    const filePath = path.join(__dirname, pathname.substring(1));
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('File not found');
        return;
      }
      
      const ext = path.extname(filePath);
      const contentType = {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml'
      }[ext] || 'application/octet-stream';
      
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
    return;
  }

  // 其他API请求 - 返回友好提示
  if (pathname.startsWith('/api/')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: '完整API功能需要安装依赖',
      instructions: '请运行: cd /Users/edy/writing-tutor-app && ./complete-install.sh',
      currentMode: 'simplified',
      availableEndpoints: [
        'GET  /health - 健康检查',
        'GET  / - Web控制台'
      ]
    }));
    return;
  }

  // 404
  res.writeHead(404);
  res.end('404 Not Found');
});

server.listen(PORT, () => {
  console.log('====================================');
  console.log('  互动作文学习工具 - 简化版服务器');
  console.log('====================================');
  console.log('');
  console.log(`✅ 服务器运行在: http://localhost:${PORT}`);
  console.log(`✅ Web控制台: http://localhost:${PORT}`);
  console.log(`✅ 健康检查: http://localhost:${PORT}/health`);
  console.log('');
  console.log('📋 当前模式: 简化版（无需数据库）');
  console.log('');
  console.log('🔧 获取完整功能:');
  console.log('   cd /Users/edy/writing-tutor-app');
  console.log('   ./complete-install.sh');
  console.log('');
  console.log('按 Ctrl+C 停止服务器');
  console.log('====================================');
});

// 优雅关闭
process.on('SIGTERM', () => {
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});
