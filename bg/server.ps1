# ============================================================
# Dream City - tiny local web server (no install needed)
# Started by "start-game.bat". Serves this folder at
# http://localhost:<port>/ and opens the game in the browser.
# Close this window to stop the server.
# ============================================================

param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.htm'  = 'text/html; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp'
  '.gif'  = 'image/gif'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
  '.mp3'  = 'audio/mpeg'
  '.wav'  = 'audio/wav'
  '.mp4'  = 'video/mp4'
  '.woff' = 'font/woff'
  '.woff2'= 'font/woff2'
  '.pdf'  = 'application/pdf'
}

# find a free port between 8080 and 8099
$listener = $null
$port = 0
foreach ($p in 8080..8099) {
  try {
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add("http://localhost:$p/")
    $l.Start()
    $listener = $l
    $port = $p
    break
  } catch {
    if ($l) { $l.Close() }
  }
}
if (-not $listener) {
  Write-Host 'Could not find a free port (8080-8099).' -ForegroundColor Red
  Read-Host 'Press Enter to close'
  exit 1
}

$url = "http://localhost:$port/index.html"
Write-Host ''
Write-Host '  Dream City is running!' -ForegroundColor Magenta
Write-Host "  Open: $url" -ForegroundColor Cyan
Write-Host '  Close this window to stop the game server.' -ForegroundColor Gray
Write-Host ''
if (-not $NoBrowser) { Start-Process $url }

$rootFull = [System.IO.Path]::GetFullPath($root)

while ($listener.IsListening) {
  try {
    $ctx = $listener.GetContext()
  } catch {
    break
  }
  $res = $ctx.Response
  $req = $ctx.Request
  try {
    $rel = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq '') { $rel = 'index.html' }
    $path = [System.IO.Path]::GetFullPath((Join-Path $rootFull $rel))

    # only serve files inside this folder
    if (-not $path.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $path -PathType Leaf)) {
      $res.StatusCode = 404
      $bytes = [System.Text.Encoding]::UTF8.GetBytes('Not found')
      $res.ContentType = 'text/plain; charset=utf-8'
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $info = New-Object System.IO.FileInfo($path)
      $size = $info.Length
      $etag = '"' + $size.ToString('x') + '-' + $info.LastWriteTimeUtc.Ticks.ToString('x') + '"'
      $ext = [System.IO.Path]::GetExtension($path).ToLowerInvariant()
      $type = $mime[$ext]
      if (-not $type) { $type = 'application/octet-stream' }
      $res.ContentType = $type
      $res.Headers.Add('Cache-Control', 'no-cache')
      $res.Headers.Add('ETag', $etag)
      $res.Headers.Add('Accept-Ranges', 'bytes')

      if ($req.Headers['If-None-Match'] -eq $etag) {
        # unchanged -> nothing to download again
        $res.StatusCode = 304
      } else {
        $start = [int64]0
        $end = $size - 1
        $range = $req.Headers['Range']
        if ($range -and $range -match '^bytes=(\d*)-(\d*)$') {
          if ($Matches[1] -ne '') {
            $start = [int64]$Matches[1]
            if ($Matches[2] -ne '') { $end = [Math]::Min([int64]$Matches[2], $size - 1) }
          } elseif ($Matches[2] -ne '') {
            $start = [Math]::Max([int64]0, $size - [int64]$Matches[2])
          }
          $res.StatusCode = 206
          $res.Headers.Add('Content-Range', "bytes $start-$end/$size")
        }
        $len = $end - $start + 1
        $res.ContentLength64 = $len
        # stream the file in chunks (never load a big file into memory)
        $fs = [System.IO.File]::OpenRead($path)
        try {
          [void]$fs.Seek($start, [System.IO.SeekOrigin]::Begin)
          $buf = New-Object byte[] 65536
          $left = $len
          while ($left -gt 0) {
            $n = $fs.Read($buf, 0, [int][Math]::Min($buf.Length, $left))
            if ($n -le 0) { break }
            $res.OutputStream.Write($buf, 0, $n)
            $left -= $n
          }
        } finally {
          $fs.Dispose()
        }
      }
    }
  } catch {
    try { $res.StatusCode = 500 } catch { }
  } finally {
    try { $res.OutputStream.Close() } catch { }
  }
}
