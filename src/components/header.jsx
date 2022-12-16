import { useEffect, useState } from "react";
import Logo from "./logo";
import NavBar from "./navBar";

function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-shadow duration-300 ${
        scrolled ? "border-stone-200 shadow-md" : "border-stone-100"
      }`}
    >
      <div className="page-wrap flex items-center justify-between gap-4 py-3 md:py-4">
        <Logo />
        <img
          src="/Jollof-rice-chicken.svg"
          alt=""
          aria-hidden="true"
          className="hidden h-10 w-auto md:block"
        />
        <NavBar />
      </div>
    </header>
  );
}

export default Header;