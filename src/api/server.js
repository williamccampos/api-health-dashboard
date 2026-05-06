const http = require('http');
const { WebSocketServer } = require('ws');
const fs = require('fs');
const path = require('path');

function startAPI(monitors, config) {
  const PORT = process.env.PORT || 3000;

  const server = http.createServer((req, res) => {
    if (req.url === '/api/status') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(monitors.map(m => m.toJSON())));
    } else if (req.url === '/' || req.url === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(fs.readFileSync(path.resolve(__dirname, '../web/index.html')));
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  // WebSocket for real-time updates
  const wss = new WebSocketServer({ server });
  setInterval(() => {
    const data = JSON.stringify(monitors.map(m => m.toJSON()));
    wss.clients.forEach(client => {
      if (client.readyState === 1) client.send(data);
    });
  }, 5000);

  server.listen(PORT, () => {
    console.log(`\n  🌐 Dashboard: http://localhost:${PORT}`);
    console.log(`  📡 WebSocket: ws://localhost:${PORT}\n`);
  });
}

module.exports = { startAPI };
