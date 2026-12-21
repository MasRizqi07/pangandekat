$ErrorActionPreference='Stop'
$bin = 'C:\Program Files\PostgreSQL\18\bin'
Set-Location (Join-Path $PSScriptRoot '..')
$target = 'restore_' + (Get-Date -Format 'yyyyMMddHHmmss')
$dump = Join-Path $PWD ".private\$target.dump"
$settings = Get-Content .env
if ($settings -notcontains 'LOCAL_DEMO=yes') { throw 'Local demo only' }
$line = $settings | Where-Object { $_ -like 'DATABASE_URL=*' }
if ($line -notmatch '^DATABASE_URL=postgresql://pdlocal:([0-9A-F]{64})@127\.0\.0\.1:55434/postgres\?schema=public$'){ throw 'Isolated local DB only' }
$old = $env:PGPASSWORD
$env:PGPASSWORD=$Matches[1]
$opts = @('-U','pdlocal','-h','127.0.0.1','-p','55434')
try {
  $timer=[Diagnostics.Stopwatch]::StartNew()
  & "$bin\pg_dump.exe" @opts -Fc -f $dump postgres
  if($LASTEXITCODE){throw 'Dump failed'}
  & "$bin\createdb.exe" @opts $target
  if($LASTEXITCODE){throw 'Create failed'}
  & "$bin\pg_restore.exe" @opts --exit-on-error -d $target $dump
  if($LASTEXITCODE){throw 'Restore failed'}
  $query='SELECT (SELECT count(*) FROM "Product"), (SELECT count(*) FROM "Shop"), count(*), sum("priceIdr"), (SELECT count(*) FROM "Report"), (SELECT count(*) FROM "Audit") FROM "Price"'
  $before=& "$bin\psql.exe" @opts -XAt -d postgres -c $query
  $after=& "$bin\psql.exe" @opts -XAt -d $target -c $query
  if(!$before -or $before -ne $after){throw 'Restore mismatch'}
  "Verified $target in $($timer.ElapsedMilliseconds)ms. Products|shops|prices|sum|reports|audit = $after"
} finally {$env:PGPASSWORD=$old}
