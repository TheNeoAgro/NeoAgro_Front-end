import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App'
import { PageTitleProvider } from "./components/usePageTitle";

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <PageTitleProvider>
      <App />
    </PageTitleProvider>
  </React.StrictMode>
);
