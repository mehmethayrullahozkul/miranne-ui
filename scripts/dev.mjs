import process from 'node:process';
import { createServer } from 'vite';

const profile = process.argv[2] === 'prod' ? 'prod' : 'mock';
const ports = [3000, 3001];
const servers = [];

let closing = false;
async function close(exitCode = 0) {
  if (closing) return;
  closing = true;
  await Promise.allSettled(servers.map((server) => server.close()));
  process.exit(exitCode);
}

process.once('SIGINT', () => void close());
process.once('SIGTERM', () => void close());
process.once('SIGHUP', () => void close());
process.stdin.once('end', () => void close());

try {
  for (const port of ports) {
    const server = await createServer({
      mode: profile,
      cacheDir: `.vite-cache/${port}`,
      server: { host: '0.0.0.0', port, strictPort: true },
    });

    servers.push(server);
    await server.listen();
    server.printUrls();
  }
} catch (error) {
  console.error(error);
  await close(1);
}
