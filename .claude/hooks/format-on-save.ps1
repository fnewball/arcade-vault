$data = [Console]::In.ReadToEnd() | ConvertFrom-Json
$file = $data.tool_input.file_path
if (-not $file) { $file = $data.tool_response.filePath }

$isCodeFile = $file -and ($file -match '\.(jsx?|tsx?|mjs|cjs|css|json)$')

if ($file -and $isCodeFile -and (Test-Path $file)) {
    $raw = Get-Content -Raw -LiteralPath $file
    if ($null -ne $raw) {
        $trimmed = [regex]::Replace($raw, '[ \t]+(?=\r?\n)', '')
        $trimmed = [regex]::Replace($trimmed, '[ \t]+\z', '')
        $trimmed = [regex]::Replace($trimmed, '(\r?\n){3,}', '$1$1')
        if ($trimmed -ne $raw) {
            Set-Content -NoNewline -LiteralPath $file -Value $trimmed
        }
    }

    npx --yes prettier --write --ignore-unknown -- "$file" 2>$null

    if ($file -match '\.(jsx?|tsx?|mjs|cjs)$') {
        npx --yes eslint --fix -- "$file" 2>$null
    }
}
