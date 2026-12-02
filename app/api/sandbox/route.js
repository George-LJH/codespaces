import { Sandbox } from '@vercel/sandbox';
import { NextResponse } from 'next/server';

export const maxDuration = 60; // Allows up to 60s for sandbox boot

export async function POST(req) {
  try {
    // 1. Create a sandbox with port 8080 exposed for VS Code
    const sandbox = await Sandbox.create({
      ports: [8080],
      timeout: 30 * 60 * 1000, // Keep alive for 30 minutes
    });

    // 2. Install code-server inside the microVM
    await sandbox.runCommand({
      cmd: 'sh',
      args: ['-c', 'curl -fsSL https://code-server.dev | sh'],
    });

    // 3. Start code-server without a password (auth handled by your app)
    await sandbox.runCommand({
      cmd: 'code-server',
      args: ['--bind-addr', '0.0.0.0:8080', '--auth', 'none', '/vercel/sandbox'],
      detached: true,
    });

    // Get the internal sandbox URL for port 8080
    const sandboxUrl = sandbox.domain(8080);

    return NextResponse.json({
      sandboxId: sandbox.sandboxId,
      targetUrl: sandboxUrl,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
