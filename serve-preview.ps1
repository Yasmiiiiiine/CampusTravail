# Aperçu statique du front-end seulement; ne démarre pas Spring Boot ni PostgreSQL.
param([int]$Port = 8080)
$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'src\main\resources\static'))
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$listener.Start()
Write-Host "Campus Travail : http://127.0.0.1:$Port/"
Write-Host 'Arrête avec Ctrl+C dans cette fenêtre.'
$types = @{'.html'='text/html; charset=utf-8';'.css'='text/css; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.png'='image/png';'.svg'='image/svg+xml'}
while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
        $stream = $client.GetStream(); $reader = [System.IO.StreamReader]::new($stream)
        $request = $reader.ReadLine(); while (($line = $reader.ReadLine()) -ne $null -and $line -ne '') { }
        $path = '/'; if ($request -match '^GET\s+(\S+)\s+HTTP') { $path = [Uri]::UnescapeDataString(($Matches[1] -split '\?')[0]) }
        if ($path -eq '/') { $path = '/index.html' }
        $file = [System.IO.Path]::GetFullPath((Join-Path $root ($path.TrimStart('/') -replace '/', '\')))
        if (-not $file.StartsWith($root,[System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $file -PathType Leaf)) { $status='404 Not Found'; $body=[System.Text.Encoding]::UTF8.GetBytes('Introuvable') }
        else { $status='200 OK'; $body=[System.IO.File]::ReadAllBytes($file) }
        $type=$types[[System.IO.Path]::GetExtension($file).ToLowerInvariant()]; if (-not $type) { $type='application/octet-stream' }
        $header=[System.Text.Encoding]::ASCII.GetBytes("HTTP/1.1 $status`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nConnection: close`r`nX-Content-Type-Options: nosniff`r`n`r`n")
        $stream.Write($header,0,$header.Length); $stream.Write($body,0,$body.Length); $stream.Flush()
    } catch { Write-Warning $_.Exception.Message } finally { if ($client) { $client.Close() } }
}
