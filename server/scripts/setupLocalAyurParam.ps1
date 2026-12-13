$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
$dir = '.local-ayurparam'
New-Item -ItemType Directory -Path $dir -Force | Out-Null
function Get-CheckedAyurParamFile($Url, $File, $Hash) {
  if (!(Test-Path -LiteralPath $File)) {
    curl.exe --fail --location --retry 2 --continue-at - --output "$File.part" $Url
    if ($LASTEXITCODE -ne 0) { throw "Download failed for $File" }
    if ((Get-FileHash -LiteralPath "$File.part").Hash -ne $Hash) { throw "Checksum mismatch for $File.part" }
    Move-Item -LiteralPath "$File.part" -Destination $File
  }
  if ((Get-FileHash -LiteralPath $File).Hash -ne $Hash) { throw "Checksum mismatch for $File" }
}
Get-CheckedAyurParamFile 'https://github.com/ggml-org/llama.cpp/releases/download/b13171/llama-b13171-bin-win-cpu-x64.zip' "$dir/cpu.zip" '5d91f747a77f5418ba825ec7f6b7a51c31fdbada720a51ad6ba3c3982525fbef'
if (!(Test-Path -LiteralPath "$dir/runtime/llama-server.exe")) {
  Expand-Archive -LiteralPath "$dir/cpu.zip" -DestinationPath "$dir/runtime"
}
Get-CheckedAyurParamFile 'https://huggingface.co/A-Aryam/AyurParam-GGUF/resolve/dce817a143e8b562197fd461884668d7a1aadfea/AyurParam_Q4_K_M.gguf' "$dir/model.gguf" 'c188720f790981a1fe13142dcfc6bea2bb2dc177484689bba66a5b8cac4fee94'
