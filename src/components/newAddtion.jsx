import { Link } from "react-router-dom";

function NewAddition() {
  return (
    <section className="relative isolate overflow-hidden bg-stone-900 text-white">
      <img
        src="/home-addition-image.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-stone-950/85 via-stone-950/60 to-stone-950/25"
      />
      <div className="page-wrap flex flex-col items-start gap-4 py-16 md:py-24">
        <h2 className="max-w-2xl font-serif text-3xl font-bold text-white md:text-4xl">
          Introducing Our New Menu Additions!
        </h2>
        <p className="max-w-xl text-base text-stone-100 md:text-lg">
          Explore exciting new dishes, crafted with the freshest ingredients and
          authentic Nigerian flavors. Limited time offer!
        </p>
        <div>
          <Link to="/explore" className="btn-primary px-8 text-base">
            Discover what&apos;s new
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NewAddition;
