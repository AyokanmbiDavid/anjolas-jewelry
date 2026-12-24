
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./styles/globals.css";
import { ProductProvider } from "./context/ProductContext";
import { CollectionProvider } from "./context/CollectionContext";
import { CartProvider } from "./context/CartContext";
import { OrderProvider } from "./context/OrderContext";
import { WishlistProvider } from "./context/WishlistContext";
import { AuthProvider } from "./context/AuthContext";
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
import Events from "./pages/store/Events";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCollections from "./pages/admin/AdminCollections";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminEvents from "./pages/admin/AdminEvents";
import Login from "./pages/store/Login";
import Signup from "./pages/store/Signup";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";

export default function App() {
  return (
    <ProductProvider>
      <CollectionProvider>
        <BrowserRouter>
          <AuthProvider>
            <WishlistProvider>
              <OrderProvider>
                <CartProvider>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />

                    <Route path="/admin" element={<AdminRoute><AdminLayout><AdminDashboard /></AdminLayout></AdminRoute>} />
                    <Route path="/admin/orders" element={<AdminRoute><AdminLayout><AdminOrders /></AdminLayout></AdminRoute>} />
                    <Route path="/admin/products" element={<AdminRoute><AdminLayout><AdminProducts /></AdminLayout></AdminRoute>} />
                    <Route path="/admin/events" element={<AdminRoute><AdminLayout><AdminEvents /></AdminLayout></AdminRoute>} />
                    <Route path="/admin/collections" element={<AdminRoute><AdminLayout><AdminCollections /></AdminLayout></AdminRoute>} />
                    <Route path="/admin/customers" element={<AdminRoute><AdminLayout><AdminCustomers /></AdminLayout></AdminRoute>} />
                    <Route path="/admin/settings" element={<AdminRoute><AdminLayout><AdminSettings /></AdminLayout></AdminRoute>} />

                    <Route path="/" element={<StoreLayout><Home /></StoreLayout>} />
                    <Route path="/shop" element={<StoreLayout><Shop /></StoreLayout>} />
                    <Route path="/events" element={<StoreLayout><Events /></StoreLayout>} />
                    <Route path="/product/:slug" element={<StoreLayout><ProductDetails /></StoreLayout>} />
                    <Route path="/collections" element={<StoreLayout><Collections /></StoreLayout>} />

                    <Route path="/cart" element={<ProtectedRoute><StoreLayout><Cart /></StoreLayout></ProtectedRoute>} />
                    <Route path="/checkout" element={<ProtectedRoute><StoreLayout><Checkout /></StoreLayout></ProtectedRoute>} />
                    <Route path="/wishlist" element={<ProtectedRoute><StoreLayout><Wishlist /></StoreLayout></ProtectedRoute>} />
                    <Route path="/account" element={<ProtectedRoute><StoreLayout><MyAccount /></StoreLayout></ProtectedRoute>} />
                    <Route path="/my-orders" element={<ProtectedRoute><StoreLayout><MyOrders /></StoreLayout></ProtectedRoute>} />

                    <Route path="*" element={<StoreLayout><Home /></StoreLayout>} />
                  </Routes>
                </CartProvider>
              </OrderProvider>
            </WishlistProvider>
          </AuthProvider>
        </BrowserRouter>
      </CollectionProvider>
    </ProductProvider>
  );
}
