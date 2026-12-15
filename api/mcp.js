// The MCP endpoint as a Vercel function, for the hosted demo.
// Locally the same server is mounted by server/src/index.js under Express.
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { buildRihlaServer } from '../server/src/mcp/rihlaServer.js';

export default async function handler(request, response) {
  // The stateless transport serves POST only. 405 is the answer the MCP
  // specification expects from a server that opens no stream.
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' });
    return;
  }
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
    console.error('MCP request failed:', error);
    if (!response.headersSent) response.status(500).json({ error: 'MCP request failed' });
  }
}
