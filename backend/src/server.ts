import { createApp } from './app.ts';
import { readEnvironment } from './config/environment.ts';

let environment: ReturnType<typeof readEnvironment>;

try {
  environment = readEnvironment();
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Invalid server configuration.');
  process.exit(1);
}

const { host, port } = environment;
const app = createApp();

app.listen(port, host, (error?: Error) => {
  if (error) {
    console.error('CareerFlow could not start the HTTP listener.');
    process.exitCode = 1;
    return;
  }

  console.info(JSON.stringify({ event: 'server.listening', host, port }));
});
