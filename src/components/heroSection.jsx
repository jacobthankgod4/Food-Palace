import { Link } from "react-router-dom";

function HeroSection() {
  return (
    <section className="bg-white py-10 md:py-16">
      <div className="page-wrap grid items-center gap-10 md:grid-cols-2 md:gap-12">
        {/* Left */}
        <div className="flex flex-col gap-6">
          <p className="text-sm font-semibold text-brand-600">— Restaurant</p>
          <h1 className="font-sans text-4xl font-extrabold leading-tight text-stone-900 md:text-6xl">
            Good F
            <span className="mx-1 inline-flex items-center gap-1 align-middle">
              <img
                src="/explore-jollof-veg.svg"
                alt=""
                aria-hidden="true"
                className="inline-block h-8 w-8 rounded-full object-cover md:h-12 md:w-12"
              />
              <img
                src="/swallow-soup.svg"
                alt=""
                aria-hidden="true"
                className="inline-block h-8 w-8 rounded-full object-cover md:h-12 md:w-12"
              />
            </span>
            d
            <br />
            Good M
            <span className="mx-1 inline-flex items-center gap-1 align-middle">
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                className="inline-block h-8 w-8 md:h-12 md:w-12"
              >
                <circle cx="24" cy="24" r="22" fill="#fdba74" />
                <circle cx="17" cy="20" r="3" fill="#7c2d12" />
                <circle cx="31" cy="20" r="3" fill="#7c2d12" />
                <path
                  d="M16 30 Q24 36 32 30"
                  stroke="#7c2d12"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                className="inline-block h-8 w-8 md:h-12 md:w-12"
              >
                <circle cx="24" cy="24" r="22" fill="#fdba74" />
                <circle cx="17" cy="20" r="3" fill="#7c2d12" />
                <circle cx="31" cy="20" r="3" fill="#7c2d12" />
                <path
                  d="M16 30 Q24 36 32 30"
                  stroke="#7c2d12"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            d
          </h1>
          <p className="max-w-md text-[15px] leading-relaxed text-stone-600">
            Food Palace is a neighborhood restaurant serving seasonal Nigerian
            cuisine driven by the finest local ingredients.
          </p>
          <div>
            <Link to="/explore" className="btn-primary px-8 text-base">
              Explore Food Menu
            </Link>
          </div>
          <div className="flex items-center gap-4 text-stone-700">
            <a
              href="https://www.facebook.com/101731084958743?ref=NONE_xav_ig_profile_page_web"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 hover:bg-brand-50"
            >
              f
            </a>
            <a
              href="https://www.instagram.com/food_palace01/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 hover:bg-brand-50"
            >
              IG
            </a>
            <a
              href="#"
              aria-label="Twitter"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 hover:bg-brand-50"
            >
              X
            </a>
          </div>
        </div>

        {/* Right: circular arrangement */}
        <div className="relative mx-auto flex h-[360px] w-full max-w-md items-center justify-center md:h-[420px]">
          {/* golden curved line */}
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 400 420"
            fill="none"
          >
            <path
              d="M 80 300 Q 200 380 320 300"
              stroke="#fdba74"
              strokeWidth="3"
              fill="none"
            />
          </svg>
          <div className="absolute top-4 left-1/2 -translate-x-1/2">
            <div className="h-40 w-40 overflow-hidden rounded-full border-4 border-white shadow-lg md:h-48 md:w-48">
              <img
                src="/jollof-rice-chicken3.svg"
                alt="Jollof rice with chicken"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="absolute bottom-6 left-6">
            <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white shadow-md md:h-28 md:w-28">
              <img
                src="/explore-grilled-fish.svg"
                alt="Grilled fish"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
            <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white shadow-md md:h-28 md:w-28">
              <img
                src="/swallow-soup.svg"
                alt="Swallow and soup"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="absolute bottom-6 right-6">
            <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white shadow-md md:h-28 md:w-28">
              <img
                src="/explore-jollof-veg.svg"
                alt="Vegetable jollof"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;