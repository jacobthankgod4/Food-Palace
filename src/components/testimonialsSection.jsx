import { useState } from "react";
import Reveal from "./reveal";

const testimonials = [
  {
    quote:
      "Food Palace is an awesome place. Food is everything we are. It is an extension of feeling, personal history and home.",
    name: "Happy Customer",
    title: "Food Palace guest",
  },
];

function TestimonialsSection() {
  const [index, setIndex] = useState(0);
  const current = testimonials[index];

  function prev() {
    setIndex((i) => (i - 1 + testimonials.length) % testimonials.length);
  }
  function next() {
    setIndex((i) => (i + 1) % testimonials.length);
  }

  return (
    <section className="bg-white py-14 md:py-20">
      <div className="page-wrap grid items-center gap-10 md:grid-cols-2 md:gap-12">
        {/* Left text */}
        <Reveal className="flex flex-col gap-5">
          <p className="text-sm font-semibold text-brand-600">Testimonial</p>
          <h2 className="font-sans text-3xl font-extrabold leading-tight text-stone-900 md:text-4xl">
            That&apos;s what our Client Says
          </h2>
          <p className="max-w-md text-[15px] italic leading-relaxed text-stone-600">
            &ldquo;{current.quote}&rdquo;
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              disabled={testimonials.length < 2}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-stone-700 disabled:opacity-40"
            >
              ←
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              disabled={testimonials.length < 2}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white disabled:opacity-40"
            >
              →
            </button>
          </div>
          <div>
            <p className="font-sans font-bold text-stone-900">{current.name}</p>
            <p className="text-[13px] text-stone-600">{current.title}</p>
          </div>
        </Reveal>

        {/* Right image blob */}
        <Reveal delay={1} className="relative mx-auto flex h-[320px] w-full max-w-md items-center justify-center md:h-[400px]">
          <div className="absolute inset-0 rounded-[45%_55%_50%_50%/50%_45%_55%_50%] bg-brand-100" />
          <img
            src="/Spicy-tilapia.svg"
            alt="Spicy tilapia pepper soup"
            className="relative z-10 h-56 w-56 rounded-2xl object-cover shadow-lg md:h-72 md:w-72"
          />
        </Reveal>
      </div>
    </section>
  );
}

export default TestimonialsSection;