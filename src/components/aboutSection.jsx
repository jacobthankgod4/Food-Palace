import { Link } from "react-router-dom";
import Reveal from "./reveal";

function AboutSection() {
  return (
    <section className="bg-brand-50 py-14 md:py-20">
      <div className="page-wrap grid items-center gap-10 md:grid-cols-2 md:gap-12">
        {/* Left image composition */}
        <Reveal className="relative mx-auto flex h-[320px] w-full max-w-md items-center justify-center md:h-[400px]">
          <div className="absolute inset-0 rounded-3xl bg-brand-100/60" />
          <img
            src="/amala-gbegiri.svg"
            alt="Amala and gbegiri"
            className="relative z-10 h-56 w-56 rounded-2xl object-cover shadow-lg md:h-72 md:w-72"
          />
          <img
            src="/explore-peppered-snail.svg"
            alt="Peppered snail"
            className="absolute bottom-4 right-4 z-20 h-24 w-24 rounded-full border-4 border-white object-cover shadow-md md:h-32 md:w-32"
          />
        </Reveal>

        {/* Right text */}
        <Reveal delay={1} className="flex flex-col gap-5">
          <p className="text-sm font-semibold text-brand-600">About us</p>
          <h2 className="font-sans text-3xl font-extrabold leading-tight text-stone-900 md:text-4xl">
            Simple Way of Eating Delicious
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-stone-600">
            Keep healthy food readily available. When you get hungry, you are
            more likely to eat the first thing you see on the counter or in the
            cupboard. We make that first thing a good Nigerian meal.
          </p>
          <div>
            <Link to="/explore" className="btn-primary px-8 text-base">
              Explore Our Story
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default AboutSection;