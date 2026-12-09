# Resample the approved wallet artwork. Keep icon-512.png as the master.
Add-Type -AssemblyName System.Drawing
$directory = Join-Path $PSScriptRoot '..\icons'
$master = [Drawing.Bitmap]::new((Resolve-Path (Join-Path $directory 'icon-512.png')).Path)
try {
    function Export-WalletIcon([string]$name, [int]$size, [int]$crop, [int]$margin) {
        $bitmap = [Drawing.Bitmap]::new($size, $size)
        $graphics = [Drawing.Graphics]::FromImage($bitmap)
        try {
            $graphics.Clear($master.GetPixel(8,8))
            $graphics.InterpolationMode = 'HighQualityBicubic'
            $graphics.PixelOffsetMode = 'HighQuality'
            $area = [Drawing.Rectangle]::new($margin,$margin,($size-2*$margin),($size-2*$margin))
            $graphics.DrawImage($master,$area,$crop,$crop,($master.Width-2*$crop),($master.Height-2*$crop),[Drawing.GraphicsUnit]::Pixel)
            $bitmap.Save((Join-Path $directory $name),[Drawing.Imaging.ImageFormat]::Png)
        } finally {
            $graphics.Dispose()
            $bitmap.Dispose()
        }
    }
    Export-WalletIcon 'icon-192.png' 192 30 0
    Export-WalletIcon 'icon-maskable-512.png' 512 0 55
    Export-WalletIcon 'favicon-32.png' 32 54 0
    Export-WalletIcon 'favicon-16.png' 16 54 0
} finally {
    $master.Dispose()
}
