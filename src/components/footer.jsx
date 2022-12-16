import { NavLink } from "react-router-dom";
import Logo from "./logo";
import Reveal from "./reveal";

function Footer() {
  const linkClass = "text-stone-700 transition-colors hover:text-brand-700 hover:underline";

  return (
    <footer className="relative overflow-hidden bg-brand-50">
      {/* decorative pineapple bottom-left */}
      <img
        src="/sweet-treats.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 hidden h-28 w-28 opacity-80 md:block"
      />
      {/* decorative veggies top-right */}
      <img
        src="/explore-jollof-veg.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 hidden h-24 w-24 opacity-70 md:block"
      />

      <Reveal className="page-wrap grid gap-10 py-14 md:grid-cols-5">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="text-[15px] leading-relaxed text-stone-600">
            Bringing the authentic flavors of Nigerian home cooking to your
            table, with passion and care.
          </p>
          <ul className="flex flex-col gap-2 text-[15px] text-stone-600">
            <li className="flex items-center gap-2">
              <span aria-hidden="true">✉</span>
              <a href="mailto:hello@foodpalace.com" className={linkClass}>
                hello@foodpalace.com
              </a>
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true">🌐</span>
              <a href="/" className={linkClass}>
                www.foodpalace.com
              </a>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg font-semibold text-stone-900">
            Our Menu
          </h3>
          <ul className="flex flex-col gap-2 text-[15px]">
            <li><NavLink to="/explore?category=breakfast" className={linkClass}>Breakfast</NavLink></li>
            <li><NavLink to="/explore?category=jollof-rice" className={linkClass}>Lunch</NavLink></li>
            <li><NavLink to="/explore?category=soups-swallow" className={linkClass}>Dinner</NavLink></li>
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg font-semibold text-stone-900">
            Information
          </h3>
          <ul className="flex flex-col gap-2 text-[15px]">
            <li><NavLink to="/" className={linkClass}>About us</NavLink></li>
            <li><NavLink to="/" className={linkClass}>Testimonial</NavLink></li>
            <li><NavLink to="/" className={linkClass}>Event</NavLink></li>
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg font-semibold text-stone-900">
            Useful Links
          </h3>
          <ul className="flex flex-col gap-2 text-[15px]">
            <li><NavLink to="/" className={linkClass}>Services</NavLink></li>
            <li><NavLink to="/" className={linkClass}>Support</NavLink></li>
            <li><NavLink to="/" className={linkClass}>Conditions</NavLink></li>
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg font-semibold text-stone-900">
            Social Handles
          </h3>
          <ul className="flex flex-col gap-2 text-[15px]">
            <li>
              <a
                href="https://www.facebook.com/101731084958743?ref=NONE_xav_ig_profile_page_web"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Facebook
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/food_palace01/"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Instagram
              </a>
            </li>
            <li>
              <a href="#" className={linkClass}>
                Youtube
              </a>
            </li>
          </ul>
        </div>
      </Reveal>

      <div className="border-t border-stone-200">
        <p className="page-wrap py-5 text-center text-[13px] text-stone-600">
          &copy; {new Date().getFullYear()} Food Palace. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;