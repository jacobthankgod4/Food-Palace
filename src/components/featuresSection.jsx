import Reveal from "./reveal";

function FeaturesSection() {
  const features = [
    {
      title: "Quality Food",
      description:
        "Fresh Nigerian ingredients prepared with care, from our kitchen to your table.",
      icon: (
        <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M3 11h18M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8M7 11V7a5 5 0 0 1 10 0v4" strokeLinecap="round" />
          <circle cx="12" cy="15" r="1.5" />
        </svg>
      ),
    },
    {
      title: "Super Taste",
      description:
        "Bold, authentic flavours rooted in Nigerian home cooking traditions.",
      icon: (
        <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 3c4 0 7 3 7 7 0 5-7 11-7 11S5 15 5 10c0-4 3-7 7-7Z" strokeLinecap="round" />
          <path d="M9 10h6" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      title: "Fast Delivery",
      description:
        "Quick, reliable delivery so your food arrives hot and fresh.",
      icon: (
        <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M3 7h11v8H3zM14 10h4l3 3v2h-7M6 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ];

  return (
    <section className="relative overflow-hidden bg-white py-14 md:py-20">
      {/* decorative left */}
      <img
        src="/grills-bbq.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-6 hidden h-24 w-24 opacity-70 md:block"
      />
      {/* decorative right */}
      <img
        src="/explore-jollof-veg.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-6 hidden h-24 w-24 opacity-70 md:block"
      />

      <div className="page-wrap flex flex-col items-center gap-10">
        <Reveal className="text-center">
          <p className="text-sm font-semibold text-brand-600">Features</p>
          <h2 className="mt-1 font-sans text-3xl font-extrabold text-stone-900 md:text-4xl">
            Our Awesome Services
          </h2>
        </Reveal>

        <div className="grid w-full gap-8 md:grid-cols-3">
          {features.map((feature, i) => (
            <Reveal key={feature.title} delay={i + 1} className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                {feature.icon}
              </div>
              <h3 className="font-sans text-xl font-bold text-stone-900">
                {feature.title}
              </h3>
              <p className="max-w-xs text-[15px] leading-relaxed text-stone-600">
                {feature.description}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturesSection;