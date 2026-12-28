import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

const server = createApp().listen(env.PORT, (error) => {
  if (error) throw error;
  logger.info(`API is listening on port ${env.PORT}`);
});

// Хостинг перед перезапуском надсилає SIGTERM: завершуємо поточні запити й виходимо.
function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
