
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { motion } from "framer-motion";

import "./styles/globals.css";

import { ProductProvider } from "./context/ProductContext";
import { CollectionProvider } from "./context/CollectionContext";
import { CartProvider } from "./context/CartContext";
import { OrderProvider } from "./context/OrderContext";
import { WishlistProvider } from "./context/WishlistContext";
import { AuthProvider } from "./context/AuthContext";

import StoreLayout from "./layouts/StoreLayout";
import AdminLayout from "./layouts/AdminLayout";

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";

// Store pages
const Home = lazy(() => import("./pages/store/Home"));
const Shop = lazy(() => import("./pages/store/Shop"));
const ProductDetails = lazy(() => import("./pages/store/ProductDetails"));
const Cart = lazy(() => import("./pages/store/Cart"));
const Checkout = lazy(() => import("./pages/store/Checkout"));
const Wishlist = lazy(() => import("./pages/store/Wishlist"));
const MyAccount = lazy(() => import("./pages/store/MyAccount"));
const Collections = lazy(() => import("./pages/store/Collections"));
const MyOrders = lazy(() => import("./pages/store/MyOrders"));
const Events = lazy(() => import("./pages/store/Events"));
const Login = lazy(() => import("./pages/store/Login"));
const Signup = lazy(() => import("./pages/store/Signup"));
const MyReviews = lazy(() => import("./pages/store/MyReviews"));

// Admin pages
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
const AdminCollections = lazy(() => import("./pages/admin/AdminCollections"));
const AdminCustomers = lazy(() => import("./pages/admin/AdminCustomers"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminEvents = lazy(() => import("./pages/admin/AdminEvents"));
const AdminReviews = lazy(() => import("./pages/admin/AdminReviews"));

// Premium page loading fallback
function PageLoader() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-[65vh] w-full items-center justify-center bg-luxury-bg px-5"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 border border-luxury-gold/20 border-t-luxury-gold"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2 border border-luxury-gold/10 border-b-luxury-gold/60"
          />
          <span className="font-display text-2xl text-luxury-gold">A</span>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-7 font-display text-xl tracking-widest text-luxury-cream"
        >
          ANJOLA'S JEWELRY
        </motion.p>

        <p className="mt-2 text-[9px] uppercase tracking-[0.3em] text-luxury-muted">
          Preparing your experience
        </p>

        <div className="mt-6 h-px w-32 overflow-hidden bg-luxury-gold/10">
          <motion.div
            animate={{ x: [-128, 128] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-16 bg-luxury-gold"
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function App() {
  return (
    <ProductProvider>
      <CollectionProvider>
        <BrowserRouter>
          <AuthProvider>
            <WishlistProvider>
              <OrderProvider>
                <CartProvider>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      {/* Authentication */}
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<Signup />} />

                      {/* Admin */}
                      <Route
                        path="/admin"
                        element={
                          <AdminRoute>
                            <AdminLayout>
                              <AdminDashboard />
                            </AdminLayout>
                          </AdminRoute>
                        }
                      />

                      <Route
                        path="/admin/orders"
                        element={
                          <AdminRoute>
                            <AdminLayout>
                              <AdminOrders />
                            </AdminLayout>
                          </AdminRoute>
                        }
                      />

                      <Route
                        path="/admin/products"
                        element={
                          <AdminRoute>
                            <AdminLayout>
                              <AdminProducts />
                            </AdminLayout>
                          </AdminRoute>
                        }
                      />

                      <Route
                        path="/admin/events"
                        element={
                          <AdminRoute>
                            <AdminLayout>
                              <AdminEvents />
                            </AdminLayout>
                          </AdminRoute>
                        }
                      />

                      <Route
                        path="/admin/reviews"
                        element={
                          <AdminRoute>
                            <AdminLayout>
                              <AdminReviews />
                            </AdminLayout>
                          </AdminRoute>
                        }
                      />

                      <Route
                        path="/admin/collections"
                        element={
                          <AdminRoute>
                            <AdminLayout>
                              <AdminCollections />
                            </AdminLayout>
                          </AdminRoute>
                        }
                      />

                      <Route
                        path="/admin/customers"
                        element={
                          <AdminRoute>
                            <AdminLayout>
                              <AdminCustomers />
                            </AdminLayout>
                          </AdminRoute>
                        }
                      />

                      <Route
                        path="/admin/settings"
                        element={
                          <AdminRoute>
                            <AdminLayout>
                              <AdminSettings />
                            </AdminLayout>
                          </AdminRoute>
                        }
                      />

                      {/* Storefront */}
                      <Route
                        path="/"
                        element={<StoreLayout><Home /></StoreLayout>}
                      />

                      <Route
                        path="/shop"
                        element={<StoreLayout><Shop /></StoreLayout>}
                      />

                      <Route
                        path="/my-reviews"
                        element={
                          <ProtectedRoute>
                            <StoreLayout><MyReviews /></StoreLayout>
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/events"
                        element={<StoreLayout><Events /></StoreLayout>}
                      />

                      <Route
                        path="/product/:slug"
                        element={<StoreLayout><ProductDetails /></StoreLayout>}
                      />

                      <Route
                        path="/collections"
                        element={<StoreLayout><Collections /></StoreLayout>}
                      />

                      {/* Protected customer pages */}
                      <Route
                        path="/cart"
                        element={
                          <ProtectedRoute>
                            <StoreLayout><Cart /></StoreLayout>
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/checkout"
                        element={
                          <ProtectedRoute>
                            <StoreLayout><Checkout /></StoreLayout>
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/wishlist"
                        element={
                          <ProtectedRoute>
                            <StoreLayout><Wishlist /></StoreLayout>
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/account"
                        element={
                          <ProtectedRoute>
                            <StoreLayout><MyAccount /></StoreLayout>
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/my-orders"
                        element={
                          <ProtectedRoute>
                            <StoreLayout><MyOrders /></StoreLayout>
                          </ProtectedRoute>
                        }
                      />

                      {/* Fallback */}
                      <Route
                        path="*"
                        element={<StoreLayout><Home /></StoreLayout>}
                      />
                    </Routes>
                  </Suspense>
                </CartProvider>
              </OrderProvider>
            </WishlistProvider>
          </AuthProvider>
        </BrowserRouter>
      </CollectionProvider>
    </ProductProvider>
  );
}
