// The Node.js host of the Rihla Supply MCP server.
// The page's chat calls POST /api/mcp, the same origin as the store, so no CORS
// setup is needed in production. The dev server of the web app proxies /api here.

import express from 'express';
import cors from 'cors';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { buildRihlaServer } from './mcp/rihlaServer.js';
import { catalogueForSite } from './data/catalog.js';
import { createRateLimiter } from './utils/rateLimit.js';

const PORT = Number(process.env.PORT ?? 4000);
// Comma separated origins allowed to call the MCP endpoint from another origin.
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export function createApp({ log = console } = {}) {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '256kb' }));
  app.use(cors({ origin: ALLOWED_ORIGINS, methods: ['POST', 'GET', 'OPTIONS'] }));

  const mcpLimiter = createRateLimiter({ windowMs: 60_000, max: 60 });

  // One server and one transport per request. Nothing is kept between requests,
  // so any instance of the Node server can answer any request.
  app.post('/api/mcp', mcpLimiter, async (request, response) => {
    const server = buildRihlaServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    response.on('close', () => {
      transport.close();
      server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(request, response, request.body);
    } catch (error) {
      log.error('MCP request failed:', error);
      if (!response.headersSent) {
        response.status(500).json({ error: 'MCP request failed' });
      }
    }
  });

  // The stateless transport serves POST only. 405 is the answer the MCP
  // specification expects from a server that opens no stream.
  const methodNotAllowed = (_request, response) =>
    response.status(405).json({ error: 'Method not allowed' });
  app.get('/api/mcp', methodNotAllowed);
  app.delete('/api/mcp', methodNotAllowed);

  // The store's own read-only endpoints, used by the product grid.
  app.get('/api/products', (_request, response) => response.json({ products: catalogueForSite() }));
  app.get('/api/health', (_request, response) => response.json({ ok: true, tools: 5 }));

  // Serve the built React app when it exists, so one process runs the store and
  // its MCP server on one origin.
  const webDist = new URL('../../web/dist', import.meta.url);
  app.use(express.static(webDist.pathname, { index: 'index.html' }));
  app.get(/^\/(?!api\/).*/, (_request, response) => {
    response.sendFile('index.html', { root: webDist.pathname }, (error) => {
      if (error && !response.headersSent) response.status(404).json({ error: 'Not found' });
    });
  });

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Rihla Supply on http://localhost:${PORT} (MCP at /api/mcp)`);
  });
}
