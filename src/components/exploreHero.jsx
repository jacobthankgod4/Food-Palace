function ExploreHero() {
  return (
    <section className="relative isolate overflow-hidden bg-stone-900 text-white">
      <img
        src="/hero-screen2.svg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-stone-950/85 via-stone-950/60 to-stone-950/25"
      />
      <div className="page-wrap flex min-h-[260px] flex-col justify-center gap-3 py-14 md:min-h-[320px] md:py-20">
        <h1 className="font-serif text-4xl font-bold text-white md:text-6xl">
          Food Palace
        </h1>
        <p className="text-base text-stone-100 md:text-xl">
          Nigerian home cooking &middot; Rated 4.8 by 1.2k customers
        </p>
      </div>
    </section>
  );
}

export default ExploreHero;
