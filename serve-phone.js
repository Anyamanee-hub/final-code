// ============================================================
// Dream City - small web server for this folder
//   start-phone.bat  -> share the game with phones on the same Wi-Fi
//   start-game.bat   -> play on this computer (adds --open)
// Prints the link to open on a phone, e.g. http://192.168.1.23:8080
// Close the window to stop.
//
// What it does for smooth loading:
//  - Range requests (HTTP 206): iPhone Safari needs these to play music /
//    video at all, and every browser uses them to stream big files
//  - ETag + Last-Modified: a reload only re-checks files (304), it doesn't
//    download the music / pictures again
//  - gzip for html / js / css
//  - files are streamed, never read whole into memory
// ============================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const zlib = require('zlib');
const { exec } = require('child_process');

const ROOT = __dirname;
const OPEN_BROWSER = process.argv.includes('--open');
const LOCAL_ONLY = process.argv.includes('--local');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
  '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.pdf': 'application/pdf'
};
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg']);
const gzipCache = new Map(); // etag -> gzipped buffer (text files are small)

function send404(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }
  let rel;
  try {
    rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  } catch (e) {
    return send404(res);
  }
  const file = path.resolve(ROOT, rel);
  // only files inside this folder
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) return send404(res);

  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send404(res);
    const ext = path.extname(file).toLowerCase();
    const type = TYPES[ext] || 'application/octet-stream';
    const etag = `"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
    const headers = {
      'Content-Type': type,
      'Cache-Control': 'no-cache', // always re-check, but a 304 costs almost nothing
      'ETag': etag,
      'Last-Modified': st.mtime.toUTCString(),
      'Accept-Ranges': 'bytes'
    };

    // unchanged since last time -> 304, nothing re-downloaded
    const inm = req.headers['if-none-match'];
    const ims = req.headers['if-modified-since'];
    if ((inm && inm.split(/\s*,\s*/).includes(etag)) ||
      (!inm && ims && Math.floor(st.mtimeMs / 1000) <= Math.floor(Date.parse(ims) / 1000))) {
      res.writeHead(304, headers);
      return res.end();
    }

    // Range request (music / video streaming)
    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      let start, end;
      if (m && (m[1] !== '' || m[2] !== '')) {
        if (m[1] === '') { // last N bytes
          start = Math.max(0, st.size - Number(m[2]));
          end = st.size - 1;
        } else {
          start = Number(m[1]);
          end = m[2] === '' ? st.size - 1 : Math.min(Number(m[2]), st.size - 1);
        }
      }
      if (start === undefined || start > end || start >= st.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${st.size}`, 'Accept-Ranges': 'bytes' });
        return res.end();
      }
      res.writeHead(206, Object.assign(headers, {
        'Content-Range': `bytes ${start}-${end}/${st.size}`,
        'Content-Length': end - start + 1
      }));
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
    }

    // small text files: gzip when the browser supports it
    const wantsGzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    if (COMPRESSIBLE.has(ext) && wantsGzip && st.size > 1024 && st.size < 8 * 1024 * 1024) {
      const done = (buf) => {
        res.writeHead(200, Object.assign(headers, {
          'Content-Encoding': 'gzip', 'Vary': 'Accept-Encoding', 'Content-Length': buf.length
        }));
        res.end(req.method === 'HEAD' ? undefined : buf);
      };
      const hit = gzipCache.get(file);
      if (hit && hit.etag === etag) return done(hit.buf);
      return fs.readFile(file, (e2, raw) => {
        if (e2) return send404(res);
        zlib.gzip(raw, (e3, buf) => {
          if (e3) { res.writeHead(200, Object.assign(headers, { 'Content-Length': raw.length })); return res.end(raw); }
          gzipCache.set(file, { etag, buf });
          done(buf);
        });
      });
    }

    res.writeHead(200, Object.assign(headers, { 'Content-Length': st.size }));
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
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

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? `start "" "${url}"`
    : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => { });
}

function listen(port) {
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && port < 8099) listen(port + 1);
    else { console.error('Could not start the server:', e.message); }
  });
  server.listen(port, LOCAL_ONLY ? '127.0.0.1' : '0.0.0.0', () => {
    console.log('');
    console.log('  Dream City is running!');
    if (!LOCAL_ONLY) {
      console.log('  Phones: connect to the SAME Wi-Fi as this computer,');
      console.log('  then open one of these links on the phone:');
      console.log('');
      const ips = lanAddresses();
      if (!ips.length) console.log('   (no Wi-Fi/LAN address found - is this computer connected?)');
      ips.forEach(ip => console.log(`     http://${ip}:${port}`));
      console.log('');
      console.log('  If Windows asks about the firewall, allow "Private networks".');
    }
    console.log(`  On this computer: http://localhost:${port}`);
    console.log('  Close this window to stop.');
    if (OPEN_BROWSER) openBrowser(`http://localhost:${port}/index.html`);
  });
}

listen(8080);
