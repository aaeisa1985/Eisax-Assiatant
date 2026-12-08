Add-Type -AssemblyName System.Drawing

function New-RoundedRect([single]$x, [single]$y, [single]$w, [single]$h, [single]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = [single](2 * $r)
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

function New-Icon([int]$size, [string]$path, [single]$padding) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

  $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
  $bgColor = [System.Drawing.Color]::FromArgb(255, 15, 118, 110) # #0F766E
  $bgBrush = New-Object System.Drawing.SolidBrush($bgColor)
  $g.FillRectangle($bgBrush, $rect)

  # Subtle top card flap behind wallet
  $w = [single]($size * (1 - 2 * $padding) * 0.78)
  $h = [single]($w * 0.66)
  $x = [single](($size - $w) / 2)
  $y = [single](($size - $h) / 2 + $size * 0.04)
  $r = [single]($h * 0.22)

  $cardOffset = [single]($h * 0.14)
  $cardRect = New-RoundedRect ([single]($x + $w * 0.08)) ([single]($y - $cardOffset)) ([single]($w * 0.84)) ([single]($h * 0.5)) ([single]($r * 0.75))
  $cardBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 45, 212, 191)) # #2DD4BF
  $g.FillPath($cardBrush, $cardRect)

  # Main clean white wallet body
  $wallet = New-RoundedRect $x $y $w $h $r
  $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
  $g.FillPath($white, $wallet)

  # Wallet clasp pill
  $cw = [single]($w * 0.30)
  $ch = [single]($h * 0.34)
  $cx = [single]($x + $w - $cw * 0.72)
  $cy = [single]($y + ($h - $ch) / 2)
  $clip = New-RoundedRect $cx $cy $cw $ch ([single]($ch / 2))
  $clipBrush = New-Object System.Drawing.SolidBrush($bgColor)
  $g.FillPath($clipBrush, $clip)

  # Inner clasp dot
  $dr = [single]($ch * 0.30)
  $g.FillEllipse($white, [single]($cx + ($cw - $dr) / 2), [single]($cy + ($ch - $dr) / 2), $dr, $dr)

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
}

New-Item -ItemType Directory -Force -Path "icons" | Out-Null
New-Icon 192 "icons/icon-192.png" 0.13
New-Icon 512 "icons/icon-512.png" 0.13
New-Icon 512 "icons/icon-maskable-512.png" 0.24
Write-Output "icons regenerated"
