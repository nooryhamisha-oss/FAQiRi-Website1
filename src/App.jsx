import { lazy, Suspense } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import { useSite } from "./site/SiteContext.jsx";

const AIAssistant = lazy(() => import("./components/AIAssistant.jsx"));
const Home = lazy(() => import("./pages/Home.jsx"));
const Shop = lazy(() => import("./pages/Shop.jsx"));
const ProductDetails = lazy(() => import("./pages/ProductDetails.jsx"));
const Order = lazy(() => import("./pages/Order.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));

function NotFound() {
  const { lang } = useSite();
  return (
    <section className="mx-auto max-w-3xl px-6 py-28 text-center" dir={lang === "fa" ? "rtl" : "ltr"}>
      <h1 className="text-3xl font-bold">{lang === "fa" ? "این صفحه پیدا نشد" : "Page not found"}</h1>
      <p className="mt-3">{lang === "fa" ? "پیوند را بررسی کنید یا به صفحهٔ اصلی برگردید." : "Check the link or return to the home page."}</p>
      <Link className="button mt-6 inline-flex" to="/">{lang === "fa" ? "رفتن به صفحهٔ اصلی" : "Go to home"}</Link>
    </section>
  );
}

function RouteLoading() {
  const { lang } = useSite();
  return <p className="route-loading" role="status">{lang === "fa" ? "در حال بارگذاری…" : "Loading…"}</p>;
}

export default function App() {
  const location = useLocation();
  const isAssistantRoute = location.pathname.replace(/\/+$/, "") === "/ai-assistant";
  const isAdminRoute = location.pathname.replace(/\/+$/, "") === "/admin";

  return (
    <div className={`app-shell${isAssistantRoute ? " is-assistant-route" : ""}`}>
      {isAdminRoute ? <Suspense fallback={<RouteLoading />}><Routes><Route path="/admin" element={<Admin />} /></Routes></Suspense> : <>
        <Navbar />
        <main className={`site-main${isAssistantRoute ? " ai-assistant-main" : ""}`}>
          <Suspense fallback={<RouteLoading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/order/:id" element={<Order />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/ai-assistant" element={<AIAssistant />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </>}
    </div>
  );
}
