import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import './store.css';
import './aiConnectTheme.css';
import { App } from './App.jsx';

// The visitor's own AI, through the AI Wallet extension or the TensorPass app.
// The client looks for the wallet as soon as it is built.
const client = new AiConnect();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AiConnectProvider client={client}>
      <App />
    </AiConnectProvider>
  </StrictMode>
);
