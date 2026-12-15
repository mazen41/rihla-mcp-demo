// The MCP server that exposes the Rihla Supply store to a visitor's own AI.
// Built for every request: the server holds no state between requests, so the
// transport in src/index.js can be stateless.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { listFacets, searchProducts, getProduct, CURRENCY } from '../data/catalog.js';
import { findOrder, orderView, returnEligibility, createReturnRequest } from '../data/orders.js';

const SERVER_INFO = { name: 'rihla-supply', version: '1.0.0' };

// Read-only tools say so, so a chat with tool approval runs them without a card.
const READ_ONLY = { readOnlyHint: true, openWorldHint: false };
// The one tool that writes. The SDK shows its approval card before the call runs.
const WRITES = { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const jsonResult = (value) => ({ content: [{ type: 'text', text: JSON.stringify(value) }] });
const errorResult = (message) => ({ isError: true, content: [{ type: 'text', text: message }] });

const SYSTEM_NOTE =
  'Rihla Supply sells travel gear: backpacks, bags, apparel, bottles and accessories. ' +
  'Prices are in USD. Orders are looked up with the order number and the email used at checkout.';

function registerFacets(server) {
  server.registerTool(
    'list_catalog_facets',
    {
      title: 'Catalog facets',
      description:
        'The exact values the catalog uses: categories, brands, tags, colors, sizes and the price range. ' +
        'Call this once before search_products and pass only the values it returns. Leave a filter out when the visitor did not name it.',
      inputSchema: {},
      annotations: READ_ONLY
    },
    async () => jsonResult(listFacets())
  );
}

function registerSearch(server) {
  server.registerTool(
    'search_products',
    {
      title: 'Search products',
      description:
        'Search the Rihla Supply catalog. Translate what the visitor asked for into filters; call list_catalog_facets first ' +
        'to learn the accepted values. Send only the filters the visitor named, because each one narrows the results. ' +
        'Returns at most 6 products, each with its slug, price, availability and page url. ' +
        'If nothing matches, relax one filter and search again. Pass the slug to get_product for details.',
      inputSchema: {
        text: z
          .string()
          .max(80)
          .optional()
          .describe('Words to look for in the name, brand, summary and tags, such as "rain jacket" or "merino"'),
        category: z.string().max(40).optional().describe('Category from list_catalog_facets, such as backpacks or apparel'),
        brand: z.string().max(40).optional().describe('Brand from list_catalog_facets'),
        tag: z.string().max(40).optional().describe('Tag from list_catalog_facets, such as waterproof or light-packing'),
        color: z.string().max(20).optional().describe('Color from list_catalog_facets'),
        maxPrice: z.number().min(0).max(10000).optional().describe(`Highest price in ${CURRENCY}, from the price range in list_catalog_facets`),
        inStockOnly: z.boolean().optional().describe('true hides products with no units in stock'),
        limit: z.number().int().min(1).max(6).optional().describe('How many products to return, 6 at most')
      },
      annotations: READ_ONLY
    },
    async (filters) => {
      const results = searchProducts(filters);
      return jsonResult({ count: results.length, products: results, note: SYSTEM_NOTE });
    }
  );
}

function registerProductDetails(server) {
  server.registerTool(
    'get_product',
    {
      title: 'Product details',
      description:
        'Everything the store publishes about one product: description, price, delivery estimate, return window and the stock of each ' +
        'color and size. Use the slug returned by search_products.',
      inputSchema: {
        slug: z.string().max(120).optional().describe('slug from search_products'),
        id: z.string().max(40).optional().describe('id from search_products, when no slug is at hand')
      },
      annotations: READ_ONLY
    },
    async ({ slug, id }) => {
      if (!slug && !id) return errorResult('Pass the slug of a product from search_products.');
      const product = getProduct({ slug, id });
      if (!product) return errorResult('No such product. Use a slug returned by search_products.');
      return jsonResult(product);
    }
  );
}

function registerOrderStatus(server) {
  server.registerTool(
    'get_order_status',
    {
      title: 'Order status',
      description:
        'Where an order is and whether it can still be returned. Needs the order number and the email used at checkout. ' +
        'Ask the visitor for both when they are missing; never guess an email. Returns the status, the items, the carrier, ' +
        'the tracking number and the return eligibility with the days left in the return window.',
      inputSchema: {
        orderNumber: z.string().max(20).describe('Order number as written on the confirmation email, such as RS-10482'),
        email: z.string().max(120).describe('The email address used at checkout')
      },
      annotations: READ_ONLY
    },
    async ({ orderNumber, email }) => {
      const order = findOrder(orderNumber, email);
      if (!order) return errorResult('No order matches that order number and email.');
      return jsonResult({ ...orderView(order), returnPolicy: returnEligibility(order) });
    }
  );
}

function registerReturnRequest(server) {
  server.registerTool(
    'create_return_request',
    {
      title: 'Create return request',
      description:
        'Open a return for one item of a delivered order. Call it only after the visitor asks to return the item and confirms ' +
        'the order number, the email and the reason. The chat asks the visitor to approve this call before it runs, because it changes data. ' +
        'Returns the return id and the next step. Calling it twice for the same item returns the same request.',
      inputSchema: {
        orderNumber: z.string().max(20).describe('Order number from get_order_status'),
        email: z.string().max(120).describe('The email address used at checkout'),
        sku: z.string().max(40).describe('SKU of the item to return, from get_order_status'),
        reason: z.string().min(3).max(200).describe("The visitor's own words for the return, such as \"too small\" or \"arrived damaged\"")
      },
      annotations: WRITES
    },
    async ({ orderNumber, email, sku, reason }) => {
      const order = findOrder(orderNumber, email);
      if (!order) return errorResult('No order matches that order number and email.');
      const eligibility = returnEligibility(order);
      if (!eligibility.eligible) return errorResult(eligibility.reason);
      const result = createReturnRequest({ order, sku, reason });
      if (result.error) return errorResult(result.error);
      return jsonResult({ ...result.returnRequest, duplicate: result.duplicate });
    }
  );
}

export function buildRihlaServer() {
  const server = new McpServer(SERVER_INFO);
  registerFacets(server);
  registerSearch(server);
  registerProductDetails(server);
  registerOrderStatus(server);
  registerReturnRequest(server);
  return server;
}

export const TOOL_NAMES = ['list_catalog_facets', 'search_products', 'get_product', 'get_order_status', 'create_return_request'];
