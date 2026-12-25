import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/database';

// Opening a connection to a hosted database can take seconds. Do it now rather than on the first click.
const ping = () => prisma.$queryRaw`SELECT 1`;
ping()
  .then(() => Promise.all([ping(), ping(), ping(), ping()]))
  .then(() => console.log('Database connected'))
  .catch(() => console.error('The database did not answer. Check the internet connection and DATABASE_URL. The API keeps running and tries again on each request.'));

const server = createApp().listen(env.port, () => {
  console.log(`Real Estate API running on port ${env.port} [${env.nodeEnv}]`);
});

// Longer than the idle timeout of proxies and load balancers (usually 60 s). With Node's default of 5 s
// a proxy can reuse a connection at the moment it is being closed, and the visitor gets an error.
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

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
