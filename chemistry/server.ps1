$root = (Resolve-Path .).Path
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add('http://127.0.0.1:5500/')
$listener.Start()

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    $relativePath = [Uri]::UnescapeDataString($request.Url.AbsolutePath.TrimStart('/'))
    if ([string]::IsNullOrWhiteSpace($relativePath)) { $relativePath = 'index.html' }
    $filePath = Join-Path $root $relativePath

    if (-not (Test-Path -LiteralPath $filePath -PathType Leaf) -and
        [string]::IsNullOrWhiteSpace([IO.Path]::GetExtension($relativePath))) {
      $htmlFilePath = "$filePath.html"
      if (Test-Path -LiteralPath $htmlFilePath -PathType Leaf) {
        $filePath = $htmlFilePath
      }
    }

    if (-not (Test-Path -LiteralPath $filePath -PathType Leaf)) {
      $response.StatusCode = 404
      $response.Close()
      continue
    }

    $bytes = [System.IO.File]::ReadAllBytes($filePath)
    $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
    $contentTypes = @{
      '.html' = 'text/html; charset=utf-8'
      '.css' = 'text/css; charset=utf-8'
      '.js' = 'application/javascript; charset=utf-8'
      '.mp4' = 'video/mp4'
      '.svg' = 'image/svg+xml'
      '.webmanifest' = 'application/manifest+json'
      '.png' = 'image/png'
    }
    $response.ContentType = if ($contentTypes.ContainsKey($extension)) { $contentTypes[$extension] } else { 'application/octet-stream' }
    $response.Headers.Add('Accept-Ranges', 'bytes')
    $response.Headers.Add('Cache-Control', 'no-cache, no-store, must-revalidate')
    $response.Headers.Add('Pragma', 'no-cache')
    $response.Headers.Add('Expires', '0')

    $range = $request.Headers['Range']
    try {
      if ($range -and $range.StartsWith('bytes=')) {
        $rangeValue = $range.Substring(6).Split('-')
        $start = [int]$rangeValue[0]
        $end = if ($rangeValue[1]) { [int]$rangeValue[1] } else { $bytes.Length - 1 }
        if ($end -ge $bytes.Length) { $end = $bytes.Length - 1 }
        $length = $end - $start + 1
        $response.StatusCode = 206
        $response.ContentLength64 = $length
        $response.Headers.Add('Content-Range', "bytes $start-$end/$($bytes.Length)")
        $response.OutputStream.Write($bytes, $start, $length)
      } else {
        $response.StatusCode = 200
        $response.ContentLength64 = $bytes.Length
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
      }
    } catch {
      # The browser can cancel a media request while seeking or changing pages.
    } finally {
      try { $response.Close() } catch { }
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
