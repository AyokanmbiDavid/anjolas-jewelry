import { BrowserRouter, Routes, Route } from "react-router-dom";
import StoreLayout from "./layouts/StoreLayout";
import Home from "./pages/store/Home";
import Shop from "./pages/store/Shop";
import "./styles/globals.css";
import ProductDetails from "./pages/store/ProductDetails";
import Cart from "./pages/store/Cart";
import Checkout from "./pages/store/Checkout";
import Wishlist from "./pages/store/Wishlist";
import MyAccount from "./pages/store/MyAccount";
import Collections from "./pages/store/Collections";
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <StoreLayout>
              <Home />
            </StoreLayout>
          }
        />
        
        <Route
          path="/shop"
          element={
            <StoreLayout>
              <Shop />
            </StoreLayout>
          }
        />
        <Route
  path="/collections"
  element={
    <StoreLayout>
      <Collections />
    </StoreLayout>
  }
/>
        <Route
  path="/account"
  element={
    <StoreLayout>
      <MyAccount />
    </StoreLayout>
  }
/>
        
        <Route
          path="/product/:slug"
          element={
            <StoreLayout>
              <ProductDetails />
            </StoreLayout>
          }
        />
        <Route path="/wishlist" element={<StoreLayout>
              <Wishlist />
            </StoreLayout>} />
        
        <Route
  path="/checkout"
  element={
    <StoreLayout>
      <Checkout />
    </StoreLayout>
  }
/>
        
        <Route
  path="/cart"
  element={
    <StoreLayout>
      <Cart />
    </StoreLayout>
  }
/>
        
      </Routes>
    </BrowserRouter>
  );
}
