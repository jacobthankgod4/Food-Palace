import { Route, Routes } from "react-router-dom";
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

function App() {
  return (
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
  );
}

export default App;
