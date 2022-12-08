import { Link } from "react-router-dom";

function HomeScreen() {
  return (
    <section className="relative isolate overflow-hidden bg-stone-900 text-white">
      <img
        src="/Welcome.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-stone-950/85 via-stone-950/60 to-stone-950/25"
      />
      <div className="page-wrap flex min-h-[420px] flex-col justify-center gap-6 py-16 md:min-h-[560px] md:py-24">
        <h1 className="max-w-3xl font-serif text-4xl leading-tight font-bold text-white md:text-6xl">
          The Heart of Nigerian Home Cooking
        </h1>
        <p className="max-w-xl text-base text-stone-100 md:text-xl">
          Handcrafted with passion, delivered with care.
        </p>
        <div>
          <Link to="/explore" className="btn-primary px-8 text-base">
            Explore the menu
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HomeScreen;
