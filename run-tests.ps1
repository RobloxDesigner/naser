Set-Location $PSScriptRoot
$totalFailures = 0
$tests = @(Get-ChildItem tests -Filter *.test.mjs)
if ($tests.Count -eq 0) { throw 'No test files found.' }
foreach ($t in $tests) {
  $out = node --no-warnings $t.FullName 2>&1 | Out-String
  $code = $LASTEXITCODE
  # Real failures only: "FAIL ..." lines, node:test "✖" lines, and thrown errors. (Not test names like "fails closed".)
  # node:test marks are written as char codes so this file works in Windows PowerShell 5.1 without a BOM.
  $cross = [char]0x2716; $tick = [char]0x2714
  $bad = { $_ -match "^FAIL|^\s*$cross|^\w*Error:" }
  $fail = ($out -split "`n" | Where-Object $bad).Count
  $ok = ($out -split "`n" | Where-Object { $_ -match "^ok|^\s*$tick" }).Count
  # The exit code is the reliable signal: the console code page can garble the test marks above (wallet.test.mjs counted ok=0).
  if ($code -ne 0 -and $fail -eq 0) { $fail = 1 }
  "{0}: ok={1} fail={2}" -f $t.Name, $ok, $fail
  $totalFailures += $fail
  if ($fail) { ($out -split "`n" | Where-Object $bad | Select-Object -First 5) -join "`n" }
}

if ($totalFailures -gt 0) { throw "Test suite failed ($totalFailures failure(s)). Deployment blocked." }
