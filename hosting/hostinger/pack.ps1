# Local release packaging only. Neither archive contains credentials or a database.
param(
    [Parameter(Mandatory=$true)][string]$Frontend,
    [Parameter(Mandatory=$true)][string]$Destination
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$project = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path
$web = (Resolve-Path -LiteralPath $Frontend).Path
$output = (Resolve-Path -LiteralPath $Destination).Path
$release = Join-Path $output 'CYRUNE-Hostinger-website.zip'
$api = Join-Path $output 'CYRUNE-Cloudflare-API.zip'
if ((Test-Path -LiteralPath $release) -or (Test-Path -LiteralPath $api)) {
    throw 'Use an empty destination to preserve previous releases.'
}

function Add-ReleaseFile($Archive, $Path, $Name) {
    $source = Get-Item -Force -LiteralPath $Path
    if ($source.PSIsContainer -or ($source.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "Expected a regular file for $Name"
    }
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($Archive, $source.FullName, $Name)
}

function Add-ReleaseText($Archive, $Name, $Text) {
    $stream = $Archive.CreateEntry($Name).Open()
    $writer = [IO.StreamWriter]::new($stream, [Text.UTF8Encoding]::new($false))
    try { $writer.WriteLine($Text) } finally { $writer.Dispose() }
}

$publicFiles = @('index.html','favicon.svg')
foreach ($item in Get-ChildItem -LiteralPath (Join-Path $web 'assets') -Force -Recurse -File) {
    $name = $item.FullName.Substring($web.Length + 1).Replace('\','/')
    if ($name -cnotmatch '^assets/([a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(css|js|glb|jpg|jpeg|mp4|webm|png|webp|svg|woff2|avif)$' -and
        $name -cne 'assets/InstrumentSans-OFL.txt') {
        throw "Unexpected public asset name. Review $name before release."
    }
    $publicFiles += $name
}
if ($publicFiles -notcontains 'assets/cyrune-tower.glb' -or !($publicFiles -like 'assets/office-*.js')) {
    throw 'Select a complete, compiled CYRUNE frontend.'
}
$zip = [IO.Compression.ZipFile]::Open($release, [IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($name in $publicFiles) { Add-ReleaseFile $zip (Join-Path $web $name) $name }
    Add-ReleaseFile $zip (Join-Path $PSScriptRoot '.htaccess') '.htaccess'
} finally { $zip.Dispose() }

$zip = [IO.Compression.ZipFile]::Open($api, [IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($name in @(
        'server/hostinger-worker.mjs','server/worker.mjs','server/api.mjs','server/availability.mjs',
        'server/delivery.mjs','server/storage.mjs','server/migrations/0001.sql','server/migrations/0002.sql',
        'src/data/agents-data.js','src/data/enquiries.js','src/data/orbit.js'
    )) { Add-ReleaseFile $zip (Join-Path $project $name) $name }
    Add-ReleaseText $zip 'package.json' '{"private":true,"type":"module"}'
    foreach ($stage in @('staging','production')) {
        $zone = 'cyrunecreative.com'
        $domain = if ($stage -eq 'staging') { "preview.$zone" } else { $zone }
        $config = [ordered]@{
            name = "cyrune-api-$stage"
            main = 'server/hostinger-worker.mjs'
            compatibility_date = '2026-01-01'
            workers_dev = $false
            preview_urls = $false
            routes = @(@{pattern="https://$domain/api/*"; zone_name=$zone})
            vars = @{PUBLIC_ORIGIN="https://$domain"}
            d1_databases = @(@{
                binding='DB'
                database_name="cyrune-$stage"
                database_id="REPLACE_WITH_$($stage.ToUpperInvariant())_D1_ID"
                migrations_dir='server/migrations'
            })
            triggers = @{crons=@('* * * * *')}
        }
        Add-ReleaseText $zip "wrangler.$stage.jsonc" ($config | ConvertTo-Json -Depth 6)
    }
} finally { $zip.Dispose() }
Get-Item -LiteralPath $release,$api | Select-Object FullName,Length
