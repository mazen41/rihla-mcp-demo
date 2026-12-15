import { useEffect, useState } from 'react';
import { AiChatInline } from '@tensorpass/aiconnect-react';

const SYSTEM = [
  'You are the shopping assistant of Rihla Supply, a travel gear store.',
  'Call list_catalog_facets once to learn the values the catalog uses, then search_products with the filters that match what the visitor asked for.',
  'When a search returns nothing, relax one filter and search again.',
  'Use get_product before answering questions about sizes, colors, stock or delivery.',
  'For an order question, ask for the order number and the email used at checkout; never guess an email.',
  'Return a return request only after the visitor asks for it and confirms the order number, the email and the reason.',
  'Recommend at most three products. Give each name exactly as the tool returned it, one sentence on why it fits, and its price in USD.',
  'Answer in the visitor\'s language, briefly, in plain text.'
].join(' ');

const SUGGESTIONS = [
  'Waterproof jacket under $250?',
  'Is the sand Atlas 45L in stock?',
  'Where is order RS-10482?'
];

export function App() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/products')
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) setProducts(data.products ?? []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <header className="site">
        <div className="brand">RIHLA SUPPLY</div>
        <nav>
          <a href="#catalog">Catalog</a>
          <a href="#ask">Ask Rihla</a>
          <a href="#shipping">Shipping</a>
        </nav>
      </header>

      <main>
        <div className="hero">
          <div>
            <h1>Travel gear that survives the trip.</h1>
            <p className="lede">
              Backpacks, shells and packing kit built for desert heat, cold nights and everything the airline does
              to your bag in between. Ask Rihla anything about the catalog, stock or an order.
            </p>
            <div className="badges">
              <span>Free returns for 30 days</span>
              <span>Ships from Cairo</span>
              <span>Cash on delivery</span>
            </div>
          </div>

          <div className="chat-card" id="ask">
            <p className="hint">
              Runs on your own AI account. Connect ChatGPT, Claude or Gemini once and the chat answers with this
              store's catalog and orders.
            </p>
            <AiChatInline
              system={SYSTEM}
              mcp="/api/mcp"
              title="Ask Rihla"
              intro="Stock, sizes, delivery or an order: ask in English or Arabic."
              placeholder="Do you have the Atlas 45L in olive?"
              suggestions={SUGGESTIONS}
              approval="ask"
            />
          </div>
        </div>

        <section className="products" id="catalog">
          <h2>Catalog</h2>
          <p className="sub">{products.length} products · prices in USD</p>
          <div className="grid">
            {products.map((product) => (
              <article className="product" key={product.id}>
                <div className="swatch" aria-hidden="true" />
                <h3>{product.name}</h3>
                <div className="meta">{product.summary}</div>
                <div className="price">${product.price}</div>
                <div className={product.unitsInStock === 0 ? 'stock out' : 'stock'}>
                  {product.unitsInStock === 0 ? 'Out of stock' : `${product.unitsInStock} in stock`}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site" id="shipping">
        Rihla Supply is a demo store built to run the AI Connect SDK in a React app. Orders are sample data.
      </footer>
    </>
  );
}
