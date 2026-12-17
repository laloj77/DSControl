import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';

let helperProcess: ChildProcessWithoutNullStreams | null = null;

const PS_SCRIPT = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class DsMouse {
  [DllImport("user32.dll")]
  public static extern void mouse_event(uint dwFlags, int dx, int dy, int dwData, UIntPtr dwExtraInfo);
}
"@
while ($null -ne ($line = [Console]::In.ReadLine())) {
  $parts = $line.Split(' ')
  if ($parts.Length -lt 2) { continue }
  $cmd = $parts[0]
  if ($cmd -eq 'M' -and $parts.Length -ge 3) {
    [DsMouse]::mouse_event(0x0001, [int]$parts[1], [int]$parts[2], 0, [UIntPtr]::Zero)
  } elseif ($cmd -eq 'L') {
    $flag = if ($parts[1] -eq '1') { 0x0002 } else { 0x0004 }
    [DsMouse]::mouse_event($flag, 0, 0, 0, [UIntPtr]::Zero)
  } elseif ($cmd -eq 'R') {
    $flag = if ($parts[1] -eq '1') { 0x0008 } else { 0x0010 }
    [DsMouse]::mouse_event($flag, 0, 0, 0, [UIntPtr]::Zero)
  } elseif ($cmd -eq 'W') {
    [DsMouse]::mouse_event(0x0800, 0, 0, [int]$parts[1], [UIntPtr]::Zero)
  }
}
`.trim();

function ensureHelper(): ChildProcessWithoutNullStreams | null {
  if (process.platform !== 'win32') {
    return null;
  }
  if (helperProcess && !helperProcess.killed) {
    return helperProcess;
  }
  try {
    const proc = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', PS_SCRIPT], {
      windowsHide: true,
      stdio: ['pipe', 'ignore', 'ignore']
    });
    proc.on('exit', () => {
      if (helperProcess === proc) {
        helperProcess = null;
      }
    });
    helperProcess = proc;
    return proc;
  } catch {
    return null;
  }
}

export function sendMouseMove(dx: number, dy: number): void {
  const ix = Math.round(dx);
  const iy = Math.round(dy);
  if (ix === 0 && iy === 0) {
    return;
  }
  const proc = ensureHelper();
  proc?.stdin.write(`M ${ix} ${iy}\n`);
}

export function sendMouseButton(button: 'left' | 'right', down: boolean): void {
  const proc = ensureHelper();
  const code = button === 'left' ? 'L' : 'R';
  proc?.stdin.write(`${code} ${down ? 1 : 0}\n`);
}

export function sendMouseWheel(delta: number): void {
  const id = Math.round(delta);
  if (id === 0) {
    return;
  }
  const proc = ensureHelper();
  proc?.stdin.write(`W ${id}\n`);
}

export function disposeMouseInput(): void {
  if (helperProcess && !helperProcess.killed) {
    helperProcess.kill();
    helperProcess = null;
  }
}
