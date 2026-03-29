# Carga el .env y levanta el servidor
Get-Content .env | Where-Object { $_ -match '^\s*[^#]' } | ForEach-Object {
    $key, $value = $_ -split '=', 2
    [System.Environment]::SetEnvironmentVariable($key.Trim(), $value.Trim(), 'Process')
}

Write-Host "Variables cargadas. Iniciando servidor..."
go run ./cmd
