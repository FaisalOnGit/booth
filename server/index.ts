import { createServerApp } from './app.ts';
import { createFrameDatabase } from './db.ts';

const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || '0.0.0.0';

const repo = createFrameDatabase();
const app = createServerApp(repo);

const server = app.listen(port, host, () => {
  console.log(`[chzz-api] Express + SQLite listening on http://127.0.0.1:${port}`);
  console.log(`[chzz-api] SQLite database: ${repo.dbPath}`);
});

function shutdown(signal: string) {
  console.log(`[chzz-api] Received ${signal}, shutting down...`);
  server.close(() => {
    repo.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
