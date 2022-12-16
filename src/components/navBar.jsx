import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  HiMenu,
  HiOutlineShoppingCart,
  HiOutlineSearch,
  HiX,
} from "react-icons/hi";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/cartContext";
import { useAuth } from "../context/authContext";

const mobileLinkClass = ({ isActive }) =>
  `w-full max-w-xs rounded-lg px-4 py-3 text-center text-xl transition-colors ${
    isActive
      ? "bg-brand-50 font-semibold text-brand-700"
      : "text-stone-800 hover:bg-stone-100"
  }`;

function NavBar() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const closeNavBar = () => setIsOpen(false);
  const closeSearch = () => setSearchOpen(false);

  useEffect(() => {
    if (!searchOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") setSearchOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [searchOpen]);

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
          className="fixed inset-0 z-[100] flex h-dvh w-screen flex-col overflow-y-auto bg-white"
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
            <NavLink to="/orders" onClick={closeNavBar} className={mobileLinkClass}>
              Cart
            </NavLink>
            <NavLink to="/account" onClick={closeNavBar} className={mobileLinkClass}>
              {user ? "My Account" : "Account"}
            </NavLink>
            {!user && (
              <NavLink
                to="/login"
                onClick={closeNavBar}
                className="mt-4 inline-flex w-full max-w-xs justify-center rounded-full bg-brand-600 px-8 py-3 text-lg font-semibold text-white hover:bg-brand-700"
              >
                Login
              </NavLink>
            )}
          </nav>
        </div>,
        document.body,
      )
    : null;

  const desktopLinkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? "text-brand-700" : "text-stone-700 hover:text-brand-700"
    }`;

  return (
    <nav aria-label="Main navigation" className="flex items-center gap-1">
      {/* Desktop links */}
      <div className="hidden items-center gap-1 md:flex">
        <NavLink to="/" end className={desktopLinkClass}>
          Home
        </NavLink>
        <NavLink to="/explore" className={desktopLinkClass}>
          Menu
        </NavLink>
        <NavLink to="/orders" className={desktopLinkClass}>
          Cart
        </NavLink>
        <NavLink to="/account" className={desktopLinkClass}>
          {user ? "Account" : "Sign in"}
        </NavLink>
      </div>
      <button
        type="button"
        aria-label="Search menu"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-800 hover:bg-stone-100"
        onClick={() => setSearchOpen(true)}
      >
        <HiOutlineSearch size={22} aria-hidden="true" />
      </button>
      <Link
        to="/orders"
        aria-label={count > 0 ? `Cart, ${count} items` : "Cart"}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-800 hover:bg-stone-100"
      >
        <HiOutlineShoppingCart size={22} aria-hidden="true" />
        {count > 0 && (
          <span className="absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
            {count}
          </span>
        )}
      </Link>
      {/* Mobile hamburger */}
      <button
        ref={menuButtonRef}
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-800 hover:bg-stone-100 md:hidden"
        aria-label="Open menu"
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        onClick={() => setIsOpen(true)}
      >
        <HiMenu size={26} aria-hidden="true" />
      </button>
      {searchOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 px-4 pt-20"
            onClick={closeSearch}
          >
            <div
              className="w-full max-w-xl rounded-2xl bg-white p-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = searchTerm.trim();
                  closeSearch();
                  navigate(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
                }}
                className="flex items-center gap-2"
              >
                <HiOutlineSearch
                  size={20}
                  className="text-stone-400"
                  aria-hidden="true"
                />
                <input
                  autoFocus
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Nigerian dishes..."
                  className="flex-1 border-0 bg-transparent text-stone-800 outline-none placeholder:text-stone-400"
                />
                <button
                  type="submit"
                  className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100"
                >
                  <HiX size={20} aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>,
          document.body,
        )}
      {mobileMenu}
    </nav>
  );
}

export default NavBar;