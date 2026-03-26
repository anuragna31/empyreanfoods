import { Toaster } from "@/components/ui/toaster";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { useStorageCleanup } from "./hooks/useStorageCleanup";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Wholesale from "./pages/Wholesale";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Delivery from "./pages/Delivery";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import PaymentSuccess from "./pages/PaymentSuccess";
import Account from "./pages/Account";
import Category from "./pages/Category";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
    // Clear all application data when browser/tab closes
    useStorageCleanup();

    return (
        <QueryClientProvider client={queryClient}>
            < PayPalScriptProvider
                options={{
                    clientId: import.meta.env.VITE_PAYPAL_CLIENT_ID || "",
                    currency: "AUD",
                    intent: "capture",
                    components: "buttons"
                }}
            >
                <TooltipProvider>
                    <AuthProvider>
                        <CartProvider>
                            <Toaster />
                            <Sonner />
                            <BrowserRouter>
                                <Routes>
                                    {/* Authentication Routes (no layout) */}
                                    <Route path="/login" element={<Login />} />
                                    <Route path="/register" element={<Register />} />
                                    <Route path="/forgot-password" element={<ForgotPassword />} />

                                    {/* Main Routes (with layout) */}
                                    <Route path="/" element={<Layout><Home /></Layout>} />
                                    <Route path="/shop" element={<Layout><Shop /></Layout>} />
                                    <Route path="/shop/:slug" element={<Layout><Category /></Layout>} />
                                    <Route path="/product/:id" element={<Layout><ProductDetail /></Layout>} />
                                    <Route path="/cart" element={<Layout><Cart /></Layout>} />
                                    <Route path="/checkout" element={<Layout><Checkout /></Layout>} />
                                    <Route path="/payment-success" element={<Layout><PaymentSuccess /></Layout>} />
                                    <Route path="/account" element={<Layout><Account /></Layout>} />
                                    <Route path="/wholesale" element={<Layout><Wholesale /></Layout>} />
                                    <Route path="/about" element={<Layout><About /></Layout>} />
                                    <Route path="/contact" element={<Layout><Contact /></Layout>} />
                                    <Route path="/delivery" element={<Layout><Delivery /></Layout>} />

                                    {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                                    <Route path="*" element={<NotFound />} />
                                </Routes>
                            </BrowserRouter>
                        </CartProvider>
                    </AuthProvider>
                </TooltipProvider>
            </PayPalScriptProvider>
        </QueryClientProvider>
    );
};

export default App;
