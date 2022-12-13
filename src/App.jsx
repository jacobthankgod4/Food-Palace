import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import MainLayout from "./layout/mainLayout";
import Home from "./pages/home";
import Explore from "./pages/explore";
import Product from "./pages/product";
import Orders from "./pages/orders";
import Account from "./pages/account";
import Login from "./pages/login";
import Checkout from "./pages/checkout";
import OrderConfirmation from "./pages/orderConfirmation";
import Admin from "./pages/admin";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/menu/:slug" element={<Product />} />
          <Route path="/orders" index element={<Orders />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/account" element={<Account />} />
          <Route path="/login" element={<Login />} />
        </Route>
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </>
  );
}

export default App;