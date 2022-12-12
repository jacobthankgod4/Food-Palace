import Logo from "./logo";
import NavBar from "./navBar";

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-100 bg-white/95 backdrop-blur">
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