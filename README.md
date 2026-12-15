# Rihla Supply — an MCP server for AI Connect (TensorPass SDK)

A small travel-gear store with an AI chat that runs on the visitor's own ChatGPT, Claude or Gemini
account. The chat is the AI Connect SDK (`@tensorpass/aiconnect`); the store's data is served to the
visitor's model by the MCP server in this repo.

- **Web:** React 19 + Vite, chat rendered by `@tensorpass/aiconnect-react` (`AiChatInline`), themed with the SDK's `--aic-*` CSS tokens.
- **Server:** Node.js + Express 5, MCP over Streamable HTTP at `POST /api/mcp` with the official `@modelcontextprotocol/sdk`.
- **Data:** an in-memory catalog of 8 products and 3 sample orders, so the demo runs with no database.

## The tools

Five tools, four that read and one that writes.

| Tool | Kind | What it does |
| --- | --- | --- |
| `list_catalog_facets` | read | The exact values the catalog uses: categories, brands, tags, colors, sizes, price range. The model calls it once before searching. |
| `search_products` | read | Search by text, category, brand, tag, color, max price and stock. Returns at most 6 products with slug, price, availability and page URL. |
| `get_product` | read | One product: description, price, delivery estimate, return window, and the stock of every color and size. |
| `get_order_status` | read | Order status, items, carrier, tracking number and return eligibility, from the order number plus the email used at checkout. |
| `create_return_request` | write | Opens a return for one item of a delivered order, after the visitor confirms it. |

The four read tools carry `readOnlyHint: true`, so a chat with tool approval runs them without a
card. `create_return_request` carries `readOnlyHint: false`, so the SDK's approval module shows the
visitor a card and waits for **Approve** before the call reaches the server. That is the
confirmation step in front of the only tool that changes data; the server also validates every
argument, refuses orders outside their return window, and returns the same return id when the same
item is submitted twice.

## Run it

```bash
npm install            # server dependencies (Express, the MCP SDK, zod)
npm run build          # builds the React app into web/dist
npm start              # http://localhost:4000, MCP at /api/mcp
```

For development with hot reload, run `npm start` in one terminal and
`npm --prefix web install && npm --prefix web run dev` in another: the page then
runs on http://localhost:5173 and proxies `/api` to the Node server on 4000.

Open the page in Chrome with the AI Wallet extension installed (or sign in with OpenRouter), press
**Connect**, and ask:

- "Waterproof jacket under $250?"
- "Is the Atlas 45L in olive?"
- "Where is order RS-10482? The email is sara@example.com"
- "I want to return the daypack from order RS-10471, the email is omar@example.com, it is too small" — this one shows the approval card.

Sample orders: `RS-10482` / sara@example.com (shipped), `RS-10471` / omar@example.com (delivered,
inside the return window), `RS-10490` / sara@example.com (processing).

## Test

```bash
npm test
```

The tests start the real server, connect a real MCP client to `POST /api/mcp`, list the tools, call
every one of them, and check the annotations, the error results and the duplicate-return behaviour.
One test connects the SDK's own `McpToolSource` to the same endpoint, which is the client the chat
uses in the browser.

## Deploy

One Node process serves both the built page and the MCP endpoint, so the chat calls `/api/mcp` on
its own origin and needs no CORS setup.

```bash
npm ci && npm run build && PORT=8080 npm start
```

Any host that runs Node 20 or later works (Railway, Render, Fly.io, a VPS behind nginx).

**Vercel:** `vercel.json` builds the React app into `web/dist` and `api/mcp.js` serves the same MCP
server as a function, so `vercel --prod` deploys the page and the tools together with no extra
configuration. If the page and the MCP server are on different origins, set `ALLOWED_ORIGINS` to the
page's origin and point the chat at the server with `<AiChatInline mcp="https://tools.example.com/api/mcp" …>`.

## Layout

```
api/mcp.js                  the same MCP server as a Vercel function
vercel.json                 build the React app, serve api/mcp.js
package.json                server dependencies
server/
  src/index.js              Express host: POST /api/mcp, store endpoints, static page
  src/mcp/rihlaServer.js    the MCP server and its five tools
  src/data/catalog.js       products, facets, search
  src/data/orders.js        orders, return eligibility, return requests
  src/utils/rateLimit.js    60 requests a minute per visitor address
  test/mcp.test.mjs         end-to-end tests over a real MCP client
web/
  src/main.jsx              AiConnect client + AiConnectProvider
  src/App.jsx               store page and the AiChatInline chat
  src/aiConnectTheme.css    the SDK's --aic-* tokens in the store's palette
```
