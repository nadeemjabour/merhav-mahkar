// Generated from app/research-chat-speech.cts by npm run compile.
"use strict";
const { execFile } = require('node:child_process');
const path = require('node:path');
const speechLanguages = new Set(['he-IL', 'ar-SA', 'en-US']);
const maxAnswerLength = 4000;
let activeRequests = 0;
// The command is fixed. The selected language and saved answer only travel as JSON on stdin.
const command = Buffer.from(String.raw `
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesisStream, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]
$reader = [System.IO.StreamReader]::new([Console]::OpenStandardInput(), [Text.Encoding]::UTF8)
$inputData = $reader.ReadToEnd() | ConvertFrom-Json
$voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.Language -eq $inputData.language } | Select-Object -First 1
if (!$voice) { exit 3 }
$synth = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::new()
try {
  $synth.Voice = $voice
  $await = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetParameters().Count -eq 1 -and
      $_.GetParameters()[0].ParameterType.Name -like 'IAsyncOperation*'
  } | Select-Object -First 1
  $op = $synth.SynthesizeTextToStreamAsync([string]$inputData.text)
  $task = $await.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null,@($op))
  $wave = $task.GetAwaiter().GetResult()
  $stream = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($wave)
  try { $stream.CopyTo([Console]::OpenStandardOutput()) } finally { $stream.Dispose() }
} finally { $synth.Dispose() }
`, 'utf16le').toString('base64');
function speechError(status, code, message) {
    return Object.assign(new Error(message), { status, code });
}
async function synthesizeLocalSpeech(text, language, signal) {
    if (process.platform !== 'win32')
        throw speechError(501, 'local_voice_unsupported', 'הקראה מקומית זמינה ב־Windows.');
    if (!speechLanguages.has(language))
        throw speechError(400, 'invalid_language', 'שפת ההקראה אינה נתמכת.');
    if (typeof text !== 'string' || !text.trim() || text.length > maxAnswerLength)
        throw speechError(400, 'invalid_answer', 'אורך התשובה אינו מתאים להקראה.');
    if (activeRequests >= 2)
        throw speechError(429, 'voice_busy', 'ההקראה המקומית עסוקה. נסו שוב בעוד רגע.');
    const executable = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    activeRequests++;
    try {
        return await new Promise((resolve, reject) => {
            const child = execFile(executable, ['-NoLogo', '-NoProfile', '-NonInteractive', '-EncodedCommand', command], {
                encoding: 'buffer',
                windowsHide: true,
                signal,
                timeout: 12000,
                maxBuffer: 8 * 1024 * 1024,
            }, (error, stdout) => {
                if (error?.name === 'AbortError')
                    return reject(error);
                if (error?.code === 3)
                    return reject(speechError(501, 'local_voice_missing', 'לא מותקן ב־Windows קול מקומי לשפה שנבחרה.'));
                if (error ||
                    stdout.length < 44 ||
                    stdout.toString('ascii', 0, 4) !== 'RIFF' ||
                    stdout.toString('ascii', 8, 12) !== 'WAVE') {
                    return reject(speechError(503, 'local_voice_failed', 'לא ניתן היה להפעיל את ההקראה המקומית.'));
                }
                resolve(stdout);
            });
            child.stdin.on('error', () => { });
            child.stdin.end(JSON.stringify({ text, language }));
        });
    }
    finally {
        activeRequests--;
    }
}
module.exports = { synthesizeLocalSpeech, speechLanguages };
