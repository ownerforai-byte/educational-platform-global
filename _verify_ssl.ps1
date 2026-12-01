Add-Type -AssemblyName System.Net
$tcp = [System.Net.Sockets.TcpClient]::new('auth.harindrasah.com.np', 443)
$ssl = [System.Net.Sockets.SslStream]::new($tcp.GetStream(), $false)
$ssl.AuthenticateAsClient('auth.harindrasah.com.np')
$cert = $ssl.Certificate
Write-Output ('Subject  : ' + $cert.Subject)
Write-Output ('Issuer   : ' + $cert.Issuer)
Write-Output ('NotAfter : ' + $cert.NotAfter)
$ssl.Close(); $tcp.Close()

Write-Output '--- Body of /__/auth/action (no params) ---'
$resp = [System.Net.WebRequest]::Create('https://auth.harindrasah.com.np/__/auth/action')
$resp.Method = 'GET'
$wr = $resp.GetResponse()
Write-Output ('STATUS   : ' + [int]$wr.StatusCode)
$reader = [System.IO.StreamReader]::new($wr.GetResponseStream())
$reader.BaseStream.Position = 0
$body = $reader.ReadToEnd()
Write-Output ('BODY_LEN : ' + $body.Length)
Write-Output ($body.Substring(0, [Math]::Min(600, $body.Length)))
