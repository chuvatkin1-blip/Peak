param([switch]$LoopbackOnly)
$ErrorActionPreference = 'Stop'
$site = Join-Path $PSScriptRoot 'site'
$types = @{
  'index.html'='text/html; charset=utf-8'
  'free-bridge.js'='application/javascript; charset=utf-8'
  'sw.js'='application/javascript; charset=utf-8'
  'manifest.webmanifest'='application/manifest+json'
  'icon-warm-192.png'='image/png'
  'icon-warm-512.png'='image/png'
  'icon-warm-180.png'='image/png'
  'exercise-data.js'='application/javascript; charset=utf-8'
  'picker.js'='application/javascript; charset=utf-8'
  'history-v5.js'='application/javascript; charset=utf-8'
  'muscle-groups.js'='application/javascript; charset=utf-8'
  'groups.css'='text/css; charset=utf-8'
  'warm.css'='text/css; charset=utf-8'
  'mark-warm.svg'='image/svg+xml'
}
$bind = if ($LoopbackOnly) { [System.Net.IPAddress]::Loopback } else { [System.Net.IPAddress]::Any }
$listener = [System.Net.Sockets.TcpListener]::new($bind,8765)
try {
  $listener.Start()
  Write-Host 'PEAK: http://localhost:8765/' -ForegroundColor Cyan
  Write-Host 'Open one of these addresses on your iPhone on the same Wi-Fi'
  foreach ($adapter in [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
    if ($adapter.OperationalStatus -ne 'Up') { continue }
    foreach ($address in $adapter.GetIPProperties().UnicastAddresses) {
      if ($address.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and $address.Address.ToString() -notmatch '^(127\.|169\.254\.)') {
        Write-Host ('  http://' + $address.Address.ToString() + ':8765/') -ForegroundColor Green
      }
    }
  }
  Write-Host 'Keep this window open. Ctrl+C stops the server.'
  Write-Host 'If Windows asks, allow access on private networks only.'
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 1500
      $client.SendTimeout = 3000
      $stream = $client.GetStream()
      $buffer = New-Object byte[] 16384
      $count = 0
      while ($count -lt $buffer.Length) {
        $read = $stream.Read($buffer,$count,$buffer.Length-$count)
        if ($read -le 0) { break }
        $count += $read
        $header = [System.Text.Encoding]::ASCII.GetString($buffer,0,$count)
        if ($header.Contains("`r`n`r`n")) { break }
      }
      $line = ($header -split "`r`n")[0]
      $parts = $line -split ' '
      $name = ''
      if ($parts.Length -ge 2 -and $parts[0] -in @('GET','HEAD')) {
        $path = ($parts[1] -split '\?')[0]
        if ($path -eq '/') { $name = 'index.html' }
        elseif ($path.StartsWith('/')) { $name = $path.Substring(1) }
      }
      if ($types.ContainsKey($name) -and (Test-Path -LiteralPath (Join-Path $site $name))) {
        $body = [System.IO.File]::ReadAllBytes((Join-Path $site $name))
        $head = "HTTP/1.1 200 OK`r`nContent-Type: $($types[$name])`r`nContent-Length: $($body.Length)`r`nConnection: close`r`nX-Content-Type-Options: nosniff`r`n`r`n"
      } else {
        $body = [System.Text.Encoding]::UTF8.GetBytes('Not found')
        $head = "HTTP/1.1 404 Not Found`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
      }
      $bytes = [System.Text.Encoding]::ASCII.GetBytes($head)
      $stream.Write($bytes,0,$bytes.Length)
      if ($parts[0] -ne 'HEAD') { $stream.Write($body,0,$body.Length) }
    } catch { } finally { $client.Close() }
  }
} finally { $listener.Stop() }
