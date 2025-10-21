param([string]$RootDir = (Get-Location).Path, [string]$Port = "8000")

Add-Type -AssemblyName System.Net.HttpListener

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Serving $RootDir on http://localhost:$Port/"

while ($true) {
    $context = $listener.GetContext()
    $u = $context.Request.Url.LocalPath.TrimStart("/")
    if ([string]::IsNullOrEmpty($u)) { $u = "index.html" }
    $p = Join-Path $RootDir $u
    if (-not (Test-Path $p)) {
        $context.Response.StatusCode = 404
        $buf = [Text.Encoding]::UTF8.GetBytes("Not Found")
        $context.Response.OutputStream.Write($buf, 0, $buf.Length)
        $context.Response.Close()
        continue
    }
    $bytes = [System.IO.File]::ReadAllBytes($p)
    switch -Wildcard ($p) {
        "*.html" { $context.Response.ContentType = "text/html" }
        "*.js"   { $context.Response.ContentType = "application/javascript" }
        "*.css"  { $context.Response.ContentType = "text/css" }
        "*.json" { $context.Response.ContentType = "application/json" }
        "*.svg"  { $context.Response.ContentType = "image/svg+xml" }
        "*.png"  { $context.Response.ContentType = "image/png" }
        "*.jpg"  { $context.Response.ContentType = "image/jpeg" }
        default  { $context.Response.ContentType = "application/octet-stream" }
    }
    $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $context.Response.Close()
}