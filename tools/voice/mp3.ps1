# Nén WAV thành MP3 24 kHz, 48 kbps, một kênh bằng bộ nén có sẵn của Windows.
param([string]$From, [string]$To)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime], [Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime], [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$asOp = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asAct = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]
function Wait-Op($op, $type) { $t = $asOp.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(); $t.Result }
$profile = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Low)
$profile.Audio = [Windows.Media.MediaProperties.AudioEncodingProperties]::CreateMp3(24000, 1, 48000)
$folder = Wait-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync((Resolve-Path $To).Path)) ([Windows.Storage.StorageFolder])
$tc = New-Object Windows.Media.Transcoding.MediaTranscoder; $n = 0
foreach ($w in Get-ChildItem $From -Filter *.wav) {
  $src = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($w.FullName)) ([Windows.Storage.StorageFile])
  $dst = Wait-Op ($folder.CreateFileAsync("$($w.BaseName).mp3", [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
  $prep = Wait-Op ($tc.PrepareFileTranscodeAsync($src, $dst, $profile)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
  if (-not $prep.CanTranscode) { throw "$($w.Name): $($prep.FailureReason)" }
  $asAct.MakeGenericMethod([double]).Invoke($null, @($prep.TranscodeAsync())).Wait(); $n++
}
[Console]::OutputEncoding = [Text.Encoding]::UTF8; "Nén $n file"
