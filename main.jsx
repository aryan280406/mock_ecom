import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx'; // Keeping the extension for safety in this environment

// This is the file that mounts the App component to the DOM.

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
