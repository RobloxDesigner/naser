Set-Location $PSScriptRoot
foreach ($t in Get-ChildItem tests -Filter *.test.mjs) {
  $out = node --no-warnings $t.FullName 2>&1 | Out-String
  # Real failures only: "FAIL ..." lines, node:test "✖" lines, and thrown errors. (Not test names like "fails closed".)
  # node:test marks are written as char codes so this file works in Windows PowerShell 5.1 without a BOM.
  $cross = [char]0x2716; $tick = [char]0x2714
  $bad = { $_ -match "^FAIL|^\s*$cross|^\w*Error:" }
  $fail = ($out -split "`n" | Where-Object $bad).Count
  $ok = ($out -split "`n" | Where-Object { $_ -match "^ok|^\s*$tick" }).Count
  "{0}: ok={1} fail={2}" -f $t.Name, $ok, $fail
  if ($fail) { ($out -split "`n" | Where-Object $bad | Select-Object -First 5) -join "`n" }
}
