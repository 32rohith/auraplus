const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    // Set headers to enable duplex communication and HTTP/2 support
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    
    // Parse the URL
    const parsedUrl = parse(req.url, true);
    
    // Special handling for API streaming endpoints
    if (parsedUrl.pathname === '/api/stt-stream') {
      res.setHeader('X-Accel-Buffering', 'no');
      res.setHeader('Transfer-Encoding', 'chunked');
      res.setHeader('Upgrade', 'websocket'); // Allow WebSocket upgrade
    }
    
    // Special handling for TTS streaming endpoint
    if (parsedUrl.pathname === '/api/tts') {
      res.setHeader('X-Accel-Buffering', 'no');
      res.setHeader('Upgrade', 'websocket'); // Allow WebSocket upgrade
    }
    
    // Let Next.js handle the request
    handle(req, res, parsedUrl);
  });
  
  // Handle WebSocket upgrade requests
  server.on('upgrade', (req, socket, head) => {
    const { pathname } = parse(req.url);
    
    if (pathname === '/api/stt-stream' || pathname === '/api/tts') {
      console.log(`WebSocket upgrade requested for ${pathname}`);
      // Let Next.js handle the WebSocket upgrade
      handle(req, socket, { ...parse(req.url, true), pathname });
    } else {
      socket.destroy();
    }
  });
  
  server.listen(3000, (err) => {
    if (err) throw err;
    console.log('> Ready on http://localhost:3000');
  });
}); 