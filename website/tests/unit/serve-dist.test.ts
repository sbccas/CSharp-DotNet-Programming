import { spawn } from 'node:child_process';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SCRIPT = path.resolve(__dirname, '../../scripts/serve-dist.mjs');

function connect(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    socket.setTimeout(1500);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

function externalIPv4(): string | undefined {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) if (a.family === 'IPv4' && !a.internal) return a.address;
  }
  return undefined;
}

describe('local preview server', () => {
  it('binds to the loopback interface only by default', async () => {
    const port = 20000 + Math.floor(Math.random() * 20000);
    const env = { ...process.env };
    delete env.LAB_PREVIEW_HOST;
    const child = spawn(process.execPath, [SCRIPT, String(port), '--review'], { env });
    try {
      const line: string = await new Promise((resolve, reject) => {
        child.stdout.on('data', (d: Buffer) => resolve(d.toString()));
        child.once('exit', (code) => reject(new Error(`server exited with ${code}`)));
      });
      expect(line).toContain(`http://127.0.0.1:${port}/`);
      expect(await connect('127.0.0.1', port)).toBe(true);
      const ip = externalIPv4();
      if (ip) expect(await connect(ip, port)).toBe(false);
    } finally {
      child.kill();
    }
  });
});
