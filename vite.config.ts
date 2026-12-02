import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    const limit = 15 * 1024 * 1024;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > limit) {
        reject(new Error('요청 본문이 너무 큽니다.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf-8');
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function localApiMiddlewarePlugin(): Plugin {
  const routes: Record<string, string> = {
    '/api/submit': '/api/submit.ts',
    '/api/admin/submissions': '/api/admin/submissions.ts',
    '/api/admin/image': '/api/admin/image.ts',
    '/api/admin/delete': '/api/admin/delete.ts',
  };

  return {
    name: 'local-vercel-api-bridge',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res: ServerResponse, next) => {
        const urlObj = new URL(req.url || '/', 'http://localhost');
        const targetFile = routes[urlObj.pathname];
        if (!targetFile) {
          next();
          return;
        }

        try {
          const body =
            req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE'
              ? await readJsonBody(req)
              : {};

          const query: Record<string, string> = {};
          urlObj.searchParams.forEach((value, key) => {
            query[key] = value;
          });

          const vercelReq = Object.assign(req, { body, query });
          let statusCode = 200;
          const vercelRes = Object.assign(res, {
            status(code: number) {
              statusCode = code;
              res.statusCode = code;
              return vercelRes;
            },
            json(payload: unknown) {
              res.statusCode = statusCode;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify(payload));
              return vercelRes;
            },
            send(payload: unknown) {
              res.statusCode = statusCode;
              if (Buffer.isBuffer(payload) || typeof payload === 'string') {
                res.end(payload);
              } else {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(JSON.stringify(payload));
              }
              return vercelRes;
            },
          });

          const mod = await server.ssrLoadModule(path.posix.join('/', targetFile));
          await mod.default(vercelReq, vercelRes);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : '로컬 API 처리 중 오류가 발생했습니다.',
            }),
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const rootDir = fs.realpathSync.native(process.cwd());
  const env = loadEnv(mode, rootDir, '');
  Object.assign(process.env, env);

  return {
    root: rootDir,
    plugins: [react(), tailwindcss(), localApiMiddlewarePlugin()],
    build: {
      chunkSizeWarningLimit: 1200,
    },
  };
});
