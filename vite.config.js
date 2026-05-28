import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Vite plugin to emulate Vercel serverless functions in development
const vercelApiPlugin = () => ({
  name: 'vercel-api-plugin',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      if (url.pathname.startsWith('/api/')) {
        const apiPath = url.pathname;
        const relativeFilePath = `.${apiPath}.js`;

        try {
          const module = await server.ssrLoadModule(relativeFilePath);
          const handler = module.default;

          req.query = Object.fromEntries(url.searchParams);

          req.body = '';
          await new Promise((resolve) => {
            req.on('data', chunk => { req.body += chunk; });
            req.on('end', () => {
              if (req.body && req.headers['content-type']?.includes('application/json')) {
                try { req.body = JSON.parse(req.body); } catch (e) {}
              }
              resolve();
            });
          });

          res.status = (code) => {
            res.statusCode = code;
            return res;
          };

          res.json = (data) => {
            if (!res.writableEnded) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
            }
            return res;
          };

          await handler(req, res);
        } catch (error) {
          console.error(`Error running Vercel serverless function ${apiPath}:`, error);
          if (!res.writableEnded) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ status: 'error', message: error.message }));
          }
        }
      } else {
        next();
      }
    });
  }
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load .env into process.env so serverless functions can access them in dev
  const env = loadEnv(mode, process.cwd(), '');
  // Inject ALL .env vars (not just VITE_ prefixed) into process.env for SSR/serverless
  Object.assign(process.env, env);

  return {
    plugins: [react(), vercelApiPlugin()],

    build: {
      // Manual chunk splitting — Vite 8 / Rolldown requires function form (not object)
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'vendor-react';
            }
          },
        },
      },
      // Don't report compressed size to speed up build output
      reportCompressedSize: false,
      // Slightly increase the warning threshold (DocsView is large by design)
      chunkSizeWarningLimit: 700,
    },
  };
});
