import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handleChat, readBodyLimited, validateRequest as validateChat } from './api/chat.ts';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'api-chat-dev',
        configureServer(server) {
          server.middlewares.use('/api/chat', async (req, res, next) => {
            if (req.method === 'OPTIONS') {
              res.writeHead(204);
              res.end();
              return;
            }
            if (req.method !== 'POST') { next(); return; }

            const raw = await readBodyLimited(req);

            if (raw.status === 'too-large') {
              res.writeHead(413, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Request too large.' }));
              return;
            }

            if (raw.status === 'error') {
              res.writeHead(400, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Invalid request.' }));
              return;
            }

            let body: unknown;
            try { body = JSON.parse(raw.text); }
            catch {
              res.writeHead(400, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Invalid JSON.' }));
              return;
            }

            if (!validateChat(body)) {
              res.writeHead(400, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Invalid request.' }));
              return;
            }

            const apiKey = env.MODEL_API_KEY ?? '';
            const model  = env.MODEL_NAME   ?? 'muse-spark-1.2';

            if (!apiKey) {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'API key not configured.' }));
              return;
            }

            const result = await handleChat(body, apiKey, model);
            const status = 'error' in result ? 502 : 200;
            res.writeHead(status, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
          });
        },
      },
    ],
  };
});
