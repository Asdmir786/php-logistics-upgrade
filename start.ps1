$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
php -d extension=pdo_sqlite -S 127.0.0.1:4746 -t public
