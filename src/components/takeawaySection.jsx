import { Link } from "react-router-dom";

import Reveal from "./reveal";

function TakeawaySection() {
  return (
    <section className="bg-white py-14 md:py-20">
      <div className="page-wrap grid items-center gap-10 md:grid-cols-2 md:gap-12">
        {/* Left composition */}
        <Reveal className="relative mx-auto flex h-[340px] w-full max-w-md items-center justify-center md:h-[420px]">
          <div className="absolute inset-0 rounded-[40%_60%_55%_45%/45%_40%_60%_55%] bg-brand-100" />
          <img
            src="/explore-jollof-fish.svg"
            alt="Jollof rice"
            className="relative z-10 h-40 w-40 rounded-full object-cover shadow-lg md:h-48 md:w-48"
          />
          {/* phone mockups */}
          <div className="absolute bottom-4 left-6 z-20 flex gap-2">
            <div className="h-44 w-24 rounded-2xl border-4 border-stone-300 bg-white shadow-lg" />
            <div className="h-44 w-24 rounded-2xl border-4 border-stone-300 bg-white shadow-lg" />
          </div>
          {/* bottle */}
          <img
            src="/side-addition-image.svg"
            alt=""
            aria-hidden="true"
            className="absolute left-0 top-4 z-20 h-24 w-16 object-contain"
          />
          {/* floating pasta top right */}
          <img
            src="/explore-rice-chicken.svg"
            alt=""
            aria-hidden="true"
            className="absolute right-2 top-2 z-20 h-16 w-16 rounded-full object-cover shadow-md"
          />
        </Reveal>

        {/* Right text */}
        <Reveal delay={1} className="flex flex-col gap-5">
          <p className="text-sm font-semibold text-brand-600">Take away</p>
          <h2 className="font-sans text-3xl font-extrabold leading-tight text-stone-900 md:text-4xl">
            Simple Way To Order Your Food
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-stone-600">
            Keep healthy food readily available. When you get hungry, you are
            more likely to eat the first thing you see on the counter or in the
            cupboard.
          </p>
          <div>
            <Link to="/explore" className="btn-primary px-8 text-base">
              Order Online
            </Link>
          </div>
          <p className="text-[13px] text-stone-500">
            Order directly from our website and get your food delivered.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export default TakeawaySection;