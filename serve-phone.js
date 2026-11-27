// ============================================================
// Dream City - share the game with phones on the same Wi-Fi
// Run with "start-phone.bat" (needs Node.js, already on this PC).
// Prints the link to open on a phone, e.g. http://192.168.1.23:8080
// Close the window to stop.
// ============================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.pdf': 'application/pdf'
};

const server = http.createServer((req, res) => {
  let rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  const file = path.resolve(ROOT, rel);
  // only files inside this folder
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) { res.writeHead(404); return res.end('Not found'); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(file).pipe(res);
  });
});

// Wi-Fi / LAN addresses of this computer
function lanAddresses() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal) out.push(a.address);
    }
  }
  return out;
}

function listen(port) {
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && port < 8099) listen(port + 1);
    else { console.error('Could not start the server:', e.message); }
  });
  server.listen(port, '0.0.0.0', () => {
    console.log('');
    console.log('  Dream City is ready for phones!');
    console.log('  Make sure the phone is on the SAME Wi-Fi as this computer,');
    console.log('  then open one of these links on the phone:');
    console.log('');
    const ips = lanAddresses();
    if (!ips.length) console.log('   (no Wi-Fi/LAN address found - is this computer connected?)');
    ips.forEach(ip => console.log(`     http://${ip}:${port}`));
    console.log('');
    console.log(`  On this computer: http://localhost:${port}`);
    console.log('  If Windows asks about the firewall, allow "Private networks".');
    console.log('  Close this window to stop.');
  });
}

listen(8080);
