// End-to-end test: start the real server, connect a real MCP client to it and
// call every tool. Run with `npm test` in server/.

import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { McpToolSource } from '@tensorpass/aiconnect';
import { createApp } from '../src/index.js';

const quiet = { error: () => {}, log: () => {} };

async function withServer(run) {
  const app = createApp({ log: quiet });
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

const textOf = (result) => JSON.parse(result.content[0].text);

test('the server lists the five store tools', async () => {
  await withServer(async (origin) => {
    const client = new Client({ name: 'rihla-test', version: '1.0.0' });
    const transport = new StreamableHTTPClientTransport(new URL(`${origin}/api/mcp`));
    await client.connect(transport);
    const { tools } = await client.listTools();
    assert.deepEqual(
      tools.map((tool) => tool.name).sort(),
      ['create_return_request', 'get_order_status', 'get_product', 'list_catalog_facets', 'search_products']
    );
    const writeTool = tools.find((tool) => tool.name === 'create_return_request');
    assert.equal(writeTool.annotations.readOnlyHint, false, 'the write tool must not claim to be read only');
    const readTools = tools.filter((tool) => tool.name !== 'create_return_request');
    for (const tool of readTools) {
      assert.equal(tool.annotations.readOnlyHint, true, `${tool.name} should be annotated read only`);
    }
    await client.close();
  });
});

test('every tool answers over the MCP transport', async () => {
  await withServer(async (origin) => {
    const client = new Client({ name: 'rihla-test', version: '1.0.0' });
    await client.connect(new StreamableHTTPClientTransport(new URL(`${origin}/api/mcp`)));

    const facets = textOf(await client.callTool({ name: 'list_catalog_facets', arguments: {} }));
    assert.ok(facets.categories.includes('backpacks'));
    assert.equal(facets.currency, 'USD');

    const search = textOf(
      await client.callTool({ name: 'search_products', arguments: { text: 'shell', category: 'apparel', maxPrice: 250 } })
    );
    assert.equal(search.count, 1);
    assert.equal(search.products[0].slug, 'khamsin-shell-jacket');
    assert.equal(search.products[0].availability, 'in_stock');

    const boat = textOf(await client.callTool({ name: 'search_products', arguments: { tag: 'boat' } }));
    assert.equal(boat.count, 1);
    assert.equal(boat.products[0].slug, 'tide-dry-bag-20l');

    const dryBag = textOf(await client.callTool({ name: 'get_product', arguments: { slug: 'tide-dry-bag-20l' } }));
    const green = dryBag.variants.find((variant) => variant.color === 'green');
    assert.equal(green.availability, 'out_of_stock', 'the green dry bag has no stock');

    const product = textOf(
      await client.callTool({ name: 'get_product', arguments: { slug: 'atlas-45l-trek-backpack' } })
    );
    assert.equal(product.price, 189);
    assert.equal(product.variants.find((variant) => variant.color === 'sand').availability, 'out_of_stock');

    const order = textOf(
      await client.callTool({ name: 'get_order_status', arguments: { orderNumber: 'RS-10482', email: 'sara@example.com' } })
    );
    assert.equal(order.status, 'shipped');
    assert.equal(order.returnPolicy.eligible, false, 'a shipped order cannot be returned yet');

    const missing = await client.callTool({
      name: 'get_order_status',
      arguments: { orderNumber: 'RS-10482', email: 'wrong@example.com' }
    });
    assert.equal(missing.isError, true);

    const returned = textOf(
      await client.callTool({
        name: 'create_return_request',
        arguments: { orderNumber: 'RS-10471', email: 'omar@example.com', sku: 'DUN28-BLK', reason: 'too small' }
      })
    );
    assert.equal(returned.status, 'submitted');
    assert.match(returned.returnId, /^RET-/);

    const again = textOf(
      await client.callTool({
        name: 'create_return_request',
        arguments: { orderNumber: 'RS-10471', email: 'omar@example.com', sku: 'DUN28-BLK', reason: 'too small' }
      })
    );
    assert.equal(again.returnId, returned.returnId, 'the same item returns the same request');

    await client.close();
  });
});

test("the SDK's own McpToolSource reads the same tools", async () => {
  await withServer(async (origin) => {
    const tools = new McpToolSource(`${origin}/api/mcp`, 'Rihla Supply');
    const definitions = await tools.listTools();
    assert.equal(definitions.length, 5);
    const answer = await tools.callTool('search_products', { text: 'merino' });
    assert.match(answer, /Mirage Merino Tee/);
    await tools.close?.();
  });
});

test('GET on the MCP route answers 405, as the specification expects', async () => {
  await withServer(async (origin) => {
    const response = await fetch(`${origin}/api/mcp`, { method: 'GET' });
    assert.equal(response.status, 405);
  });
});
