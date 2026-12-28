import { createApp } from './app.js';

const port = Number(process.env.API_PORT ?? 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('API_PORT must be a port number');

const app = await createApp();
// Loopback only until there is authentication to put in front of it.
await app.listen(port, '127.0.0.1');
console.log(`API listening on http://127.0.0.1:${port}`);
