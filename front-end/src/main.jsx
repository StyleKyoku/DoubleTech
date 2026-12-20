import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider.jsx";
import { ProductProvider } from "./context/ProductProvider.jsx";
import { CartProvider } from "./context/CartProvider.jsx";
import { OrdersProvider } from "./context/OrdersProvider.jsx";
import { OrderDetailsProvider } from "./context/OrderDetailsProvider.jsx";
import App from "./App.jsx";

import "./styles/index.scss";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <ProductProvider>
          <CartProvider>
            <OrdersProvider>
              <OrderDetailsProvider>
                <App />
              </OrderDetailsProvider>
            </OrdersProvider>
          </CartProvider>
        </ProductProvider>
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
);
