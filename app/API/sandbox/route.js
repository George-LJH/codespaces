import { Sandbox } from '@vercel/sandbox';
import { NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req) {
  try {
    const { passcode } = await req.json();

    // Protect your Hobby quota with an environment variable
    if (process.env.SANDBOX_PASSCODE && passcode !== process.env.SANDBOX_PASSCODE) {
      return NextResponse.json({ error: 'Invalid passcode' }, { status: 401 });
    }

    // Use 1 vCPU and 15-minute timeout to save Hobby quota
    const sandbox = await Sandbox.create({
      resources: { vcpus: 1 },
      ports:,
      timeout: 15 * 60 * 1000,
    });

    await sandbox.runCommand({
      cmd: 'sh',
      args: ['-c', 'curl -fsSL https://code-server.dev | sh'],
    });

    await sandbox.runCommand({
      cmd: 'code-server',
      args: ['--bind-addr', '0.0.0.0:8080', '--auth', 'none', '/vercel/sandbox'],
      detached: true,
    });

    return NextResponse.json({
      sandboxId: sandbox.sandboxId,
      targetUrl: sandbox.domain(8080),
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { sandboxId } = await req.json();
    if (!sandboxId) {
      return NextResponse.json({ error: 'Missing sandboxId' }, { status: 400 });
    }
    const sandbox = await Sandbox.get({ sandboxId });
    await sandbox.stop();
    return NextResponse.json({ stopped: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
