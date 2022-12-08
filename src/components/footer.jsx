import { NavLink } from "react-router-dom";
import Logo from "./logo";

function Footer() {
  const linkClass =
    "text-brand-50 transition-colors hover:text-white hover:underline";

  return (
    <footer className="bg-cocoa text-brand-50">
      <div className="page-wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div className="flex max-w-xs flex-col gap-4">
          <Logo className="text-white" />
          <p className="text-[15px] leading-relaxed">
            Bringing the authentic flavors of Nigerian home cooking to your
            table, with passion and care.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg font-semibold text-white">
            Quick Links
          </h3>
          <ul className="flex flex-col gap-2 text-[15px]">
            <li>
              <NavLink to="/" end className={linkClass}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/explore" className={linkClass}>
                Explore
              </NavLink>
            </li>
            <li>
              <NavLink to="/orders" className={linkClass}>
                Cart
              </NavLink>
            </li>
            <li>
              <NavLink to="/account" className={linkClass}>
                Account
              </NavLink>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg font-semibold text-white">
            Follow Us
          </h3>
          <ul className="flex flex-col gap-2 text-[15px]">
            <li>
              <a
                href="https://www.instagram.com/food_palace01/"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Instagram @food_palace01
              </a>
            </li>
            <li>
              <a
                href="https://www.facebook.com/101731084958743?ref=NONE_xav_ig_profile_page_web"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Facebook Page
              </a>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg font-semibold text-white">
            Contact Us
          </h3>
          <ul className="flex flex-col gap-2 text-[15px]">
            <li>
              <a href="tel:+2349011838106" className={linkClass}>
                +234 901 183 8106
              </a>
            </li>
            <li>
              <a href="mailto:hello@foodpalace.com" className={linkClass}>
                hello@foodpalace.com
              </a>
            </li>
            <li>123 Taste Blvd, Lagos, Nigeria</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15">
        <p className="page-wrap py-5 text-[13px]">
          &copy; {new Date().getFullYear()} Food Palace. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
