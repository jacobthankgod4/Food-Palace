import Reveal from "./reveal";

function FeaturesSection() {
  const features = [
    {
      title: "Quality Food",
      description:
        "Keep healthy food readily available. When you get hungry, you are more likely to eat the first thing you see.",
      icon: "🏠",
    },
    {
      title: "Super Taste",
      description:
        "Keep healthy food readily available. When you get hungry, you are more likely to eat the first thing you see.",
      icon: "😋",
    },
    {
      title: "Fast Delivery",
      description:
        "Keep healthy food readily available. When you get hungry, you are more likely to eat the first thing you see.",
      icon: "🚚",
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
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-3xl">
                <span aria-hidden="true">{feature.icon}</span>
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