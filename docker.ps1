param(
    [Parameter(Position=0)]
    [ValidateSet('up', 'down', 'restart', 'logs')]
    [string]$Command = 'up'
)

$compose = "docker compose -f deployments/docker-compose.yml"

switch ($Command) {
    'up' {
        Write-Host "Building and starting container..." -ForegroundColor Cyan
        Invoke-Expression "$compose up --build"
    }
    'down' {
        Write-Host "Stopping container..." -ForegroundColor Yellow
        Invoke-Expression "$compose down"
    }
    'restart' {
        Write-Host "Rebuilding and restarting container..." -ForegroundColor Cyan
        Invoke-Expression "$compose down"
        Invoke-Expression "$compose up --build"
    }
    'logs' {
        Invoke-Expression "$compose logs -f"
    }
}
