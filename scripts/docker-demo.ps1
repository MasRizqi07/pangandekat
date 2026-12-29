param([ValidateSet('up','stop','env','pilot','restore','gallery','operations')][string]$Action = 'up')
$ErrorActionPreference = 'Stop'
if ((Resolve-Path .).Path -ne (Split-Path $PSScriptRoot)) { throw 'Run from repository root' }
$secret = '.private/docker-demo.key'
if (!(Test-Path -LiteralPath $secret)) {
    if ($Action -ne 'up') { throw 'Start the Docker demo first' }
    New-Item -ItemType Directory -Path .private -Force | Out-Null
    $key = node -p "require('node:crypto').randomBytes(48).toString('hex')"
    if ($LASTEXITCODE -ne 0) { throw 'Cannot generate key' }
    New-Item -ItemType File -Path $secret -Value $key | Out-Null
}
$key = (Get-Content -Raw -LiteralPath $secret).Trim()
if ($key -cnotmatch '^[0-9a-f]{96}$') { throw 'Invalid demo key file' }
$env:PD_DEMO_PASSWORD = $key.Substring(0,48)
$env:DEMO_KEY = $key.Substring(48)
$env:LOCAL_DEMO = 'yes'
$env:DATABASE_URL = "postgresql://postgres:$($env:PD_DEMO_PASSWORD)@127.0.0.1:55434/pangan_demo?schema=public"
function Invoke-PanganCompose {
    docker compose -f infrastructure/docker/compose.yaml @args
    if ($LASTEXITCODE -ne 0) { throw 'Docker Compose failed' }
}
if ($Action -eq 'up') { Invoke-PanganCompose up -d --wait }
elseif ($Action -eq 'stop') { Invoke-PanganCompose stop }
elseif ($Action -in 'gallery','operations') {
    $db = "pd_${Action}_$([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())"
    Invoke-PanganCompose exec -T db createdb -U postgres $db
    $env:DATABASE_URL = $env:DATABASE_URL.Replace('/pangan_demo?', "/${db}?")
    pnpm db:migrate
    if ($LASTEXITCODE -ne 0) { throw 'Migration failed' }
    pnpm db:seed
    if ($LASTEXITCODE -ne 0) { throw 'Seed failed' }
}
elseif ($Action -in 'pilot','restore') {
    $target = "pd_pilot_test_$([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())"
    Invoke-PanganCompose exec -T db createdb -U postgres $target
    if ($Action -eq 'pilot') {
        $original = $env:DATABASE_URL
        try {
            $env:DATABASE_URL = $original.Replace('/pangan_demo?', "/${target}?")
            pnpm db:migrate
            if ($LASTEXITCODE -ne 0) { throw 'Migration failed' }
            pnpm test:pilot
            if ($LASTEXITCODE -ne 0) { throw 'Pilot test failed' }
        } finally { $env:DATABASE_URL = $original }
    } else {
        Invoke-PanganCompose exec -T db sh -ec "pg_dump -U postgres -Fc -f /tmp/$target.dump pangan_demo && pg_restore -U postgres --exit-on-error -d $target /tmp/$target.dump"
        $sql = 'SELECT ' + ((@('Area','Product','Shop','Price','Profile','Member','Basket','Report','Audit') | ForEach-Object { '(SELECT count(*) FROM "' + $_ + '")' }) -join ',')
        $source = Invoke-PanganCompose exec -T db psql -U postgres -At -c $sql pangan_demo
        $restored = Invoke-PanganCompose exec -T db psql -U postgres -At -c $sql $target
        if (!$source -or $source -ne $restored) { throw 'Restore mismatch' }
        Write-Output "Verified $target $restored"
    }
}
