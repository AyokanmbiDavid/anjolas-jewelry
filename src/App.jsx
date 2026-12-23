
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./styles/globals.css";
import { ProductProvider } from "./context/ProductContext";
import { CollectionProvider } from "./context/CollectionContext";
import { CartProvider } from "./context/CartContext";
import StoreLayout from "./layouts/StoreLayout";
import AdminLayout from "./layouts/AdminLayout";
import Home from "./pages/store/Home";
import Shop from "./pages/store/Shop";
import ProductDetails from "./pages/store/ProductDetails";
import Cart from "./pages/store/Cart";
import Checkout from "./pages/store/Checkout";
import Wishlist from "./pages/store/Wishlist";
import MyAccount from "./pages/store/MyAccount";
import Collections from "./pages/store/Collections";
import MyOrders from "./pages/store/MyOrders";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCollections from "./pages/admin/AdminCollections";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminSettings from "./pages/admin/AdminSettings";
import { OrderProvider } from "./context/OrderContext";
import Login from "./pages/store/Login";
import Signup from "./pages/store/Signup";


export default function App() {
  return (
    <ProductProvider>
      <CollectionProvider>
        <BrowserRouter>
          <OrderProvider>
          <CartProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
            <Route path="/admin/orders" element={<AdminLayout><AdminOrders /></AdminLayout>} />
            <Route path="/admin/products" element={<AdminLayout><AdminProducts /></AdminLayout>} />
            <Route path="/admin/collections" element={<AdminLayout><AdminCollections /></AdminLayout>} />
            <Route path="/admin/customers" element={<AdminLayout><AdminCustomers /></AdminLayout>} />
            <Route path="/admin/settings" element={<AdminLayout><AdminSettings /></AdminLayout>} />
            
            <Route path="/" element={<StoreLayout><Home /></StoreLayout>} />
            <Route path="/shop" element={<StoreLayout><Shop /></StoreLayout>} />
            <Route path="/product/:slug" element={<StoreLayout><ProductDetails /></StoreLayout>} />
            <Route path="/cart" element={<StoreLayout><Cart /></StoreLayout>} />
            <Route path="/checkout" element={<StoreLayout><Checkout /></StoreLayout>} />
            <Route path="/wishlist" element={<StoreLayout><Wishlist /></StoreLayout>} />
            <Route path="/account" element={<StoreLayout><MyAccount /></StoreLayout>} />
            <Route path="/collections" element={<StoreLayout><Collections /></StoreLayout>} />
            <Route path="/my-orders" element={<StoreLayout><MyOrders /></StoreLayout>} />
          </Routes>
          </CartProvider>
          </OrderProvider>
        </BrowserRouter>
      </CollectionProvider>
    </ProductProvider>
  );
}
