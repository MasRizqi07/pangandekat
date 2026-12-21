$ErrorActionPreference='Stop'
$bin = 'C:\Program Files\PostgreSQL\18\bin'
Set-Location (Join-Path $PSScriptRoot '..')
$dir = Join-Path $PWD '.private'
$data = Join-Path $dir 'pg'
if (!(Test-Path $data)) {
  if (Test-Path .env) { throw "Existing .env, refusing to replace" }
  New-Item -ItemType Directory -Path $dir -Force | Out-Null
  $pw=[Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
  $file=Join-Path $dir 'initpw'
  Set-Content -LiteralPath $file -Value $pw -Encoding ascii
  try {
    & "$bin\initdb.exe" -D $data -U pdlocal -A scram-sha-256 -E UTF8 --locale=C --pwfile=$file
    if ($LASTEXITCODE) { throw "initdb failed" }
  } finally {Remove-Item -LiteralPath $file}
  Set-Content .env "DATABASE_URL=postgresql://pdlocal:$pw@127.0.0.1:55434/postgres?schema=public`nLOCAL_DEMO=yes`nDEMO_KEY=$([Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48)))"
}
& "$bin\pg_ctl.exe" -D $data status
if ($LASTEXITCODE) {
  & "$bin\pg_ctl.exe" -D $data -l "$dir\pg.log" -o "-h 127.0.0.1 -p 55434" -w start
  if ($LASTEXITCODE) {throw 'pg_ctl failed'}
}
