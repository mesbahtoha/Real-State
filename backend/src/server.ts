import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/database';

const server = createApp().listen(env.port, () => {
  console.log(`Real Estate API running on port ${env.port} [${env.nodeEnv}]`);
});

function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  // Do not hang forever on open keep-alive connections.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
