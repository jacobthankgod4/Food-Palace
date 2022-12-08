import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HiMenu, HiOutlineShoppingCart, HiX } from "react-icons/hi";
import { NavLink } from "react-router-dom";
import { useCart } from "../context/cartContext";
import { useAuth } from "../context/authContext";

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-1 py-2 text-[15px] transition-colors ${
    isActive
      ? "font-semibold text-brand-700"
      : "text-stone-700 hover:text-brand-700"
  }`;

const mobileLinkClass = ({ isActive }) =>
  `w-full max-w-xs rounded-lg px-4 py-3 text-center text-xl transition-colors ${
    isActive
      ? "bg-brand-50 font-semibold text-brand-700"
      : "text-stone-800 hover:bg-stone-100"
  }`;

function CartLink({ className, onNavigate }) {
  const { count } = useCart();
  return (
    <NavLink to="/orders" className={className} onClick={onNavigate}>
      <span className="flex items-center gap-2">
        Cart
        {count > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[12px] font-bold text-white">
            {count}
          </span>
        )}
      </span>
    </NavLink>
  );
}

function NavBar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const { count } = useCart();
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const closeNavBar = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    closeButtonRef.current?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      menuButtonRef.current?.focus();
    };
  }, [isOpen]);

  const mobileMenu = isOpen
    ? createPortal(
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[100] flex h-dvh w-screen flex-col overflow-y-auto bg-white md:hidden"
        >
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3">
            <span className="font-serif text-xl font-bold text-brand-700">
              Menu
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-800 hover:bg-stone-100"
              aria-label="Close menu"
              onClick={closeNavBar}
            >
              <HiX size={28} aria-hidden="true" />
            </button>
          </div>
          <nav
            aria-label="Mobile navigation"
            className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-8"
          >
            <NavLink to="/" end onClick={closeNavBar} className={mobileLinkClass}>
              Home
            </NavLink>
            <NavLink to="/explore" onClick={closeNavBar} className={mobileLinkClass}>
              Explore
            </NavLink>
            <CartLink onNavigate={closeNavBar} className={mobileLinkClass} />
            <NavLink to="/account" onClick={closeNavBar} className={mobileLinkClass}>
              {user ? "My Account" : "Account"}
            </NavLink>
            {!user && (
              <NavLink
                to="/login"
                onClick={closeNavBar}
                className="mt-4 inline-flex w-full max-w-xs justify-center rounded-lg bg-brand-600 px-8 py-3 text-lg font-semibold text-white hover:bg-brand-700"
              >
                Login
              </NavLink>
            )}
          </nav>
        </div>,
        document.body,
      )
    : null;

  return (
    <nav aria-label="Main navigation" className="flex items-center">
      {/* Desktop links */}
      <ul className="hidden items-center gap-8 md:flex">
        <li>
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
        </li>
        <li>
          <NavLink to="/explore" className={navLinkClass}>
            Explore
          </NavLink>
        </li>
        <li>
          <CartLink className={navLinkClass} />
        </li>
        <li>
          <NavLink to="/account" className={navLinkClass}>
            {user ? "My Account" : "Account"}
          </NavLink>
        </li>
        {!user && (
          <li>
            <NavLink
              to="/login"
              className="inline-flex rounded-lg bg-brand-600 px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Login
            </NavLink>
          </li>
        )}
      </ul>

      {/* Mobile controls */}
      <div className="flex items-center gap-1 md:hidden">
        <NavLink
          to="/orders"
          aria-label={count > 0 ? `Cart, ${count} items` : "Cart"}
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-800 hover:bg-stone-100"
        >
          <HiOutlineShoppingCart size={24} aria-hidden="true" />
          {count > 0 && (
            <span className="absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
              {count}
            </span>
          )}
        </NavLink>
        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-800 hover:bg-stone-100"
          aria-label="Open menu"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          onClick={() => setIsOpen(true)}
        >
          <HiMenu size={28} aria-hidden="true" />
        </button>
      </div>

      {mobileMenu}
    </nav>
  );
}

export default NavBar;
