import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Order from "./pages/Order.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";

import AIAssistant from "./components/AIAssistant.jsx";
const Admin = lazy(() => import("./pages/Admin.jsx"));

export default function App() {
  const location = useLocation();
  const isAssistantRoute = location.pathname.replace(/\/+$/, "") === "/ai-assistant";
  const isAdminRoute = location.pathname.replace(/\/+$/, "") === "/admin";

  return (
    <div className={`app-shell${isAssistantRoute ? " is-assistant-route" : ""}`}>
      {isAdminRoute ? <Suspense fallback={null}><Routes><Route path="/admin" element={<Admin />} /></Routes></Suspense> : <>
        <Navbar />
        <main className={`site-main${isAssistantRoute ? " ai-assistant-main" : ""}`}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/order/:id" element={<Order />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
          </Routes>
        </main>
        <Footer />
      </>}
    </div>
  );
}
