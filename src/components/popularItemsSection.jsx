import { Link } from "react-router-dom";
import chefsSpecial from "../data/chefsSpecial.json";
import Reveal from "./reveal";
import AddToCartButton from "./addToCartButton";
import { formatNaira } from "../lib/money";

const items = chefsSpecial.slice(0, 3);

function PopularItemsSection() {
  return (
    <section className="bg-brand-50 py-14 md:py-20">
      <div className="page-wrap flex flex-col items-center gap-10">
        <Reveal className="text-center">
          <p className="text-sm font-semibold text-brand-600">Recipes</p>
          <h2 className="mt-1 font-sans text-3xl font-extrabold text-stone-900 md:text-4xl">
            Most Popular Items
          </h2>
        </Reveal>

        {/* decorative bowl right */}
        <img
          src="/explore-pounded-yam.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-4 hidden h-20 w-20 opacity-70 lg:block"
        />

        <div className="grid w-full gap-6 md:grid-cols-3">
          {items.map((item, i) => {
            const product = {
              slug: item.slug,
              name: item.title,
              description: item.description,
              amount: item.amount,
              image: item.image,
            };
            return (
              <Reveal key={item.id} delay={i + 1} className="food-card flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm">
                <Link to={`/menu/${item.slug}`} className="block overflow-hidden" aria-label={`View ${item.title}`}>
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover transition duration-300 hover:scale-[1.05]"
                  />
                </Link>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <h3 className="font-sans text-lg font-bold text-stone-900">
                    <Link to={`/menu/${item.slug}`} className="hover:text-brand-700">
                      {item.title}
                    </Link>
                  </h3>
                  <div className="mt-auto flex items-center justify-between gap-3">
                    <AddToCartButton
                      product={product}
                      label="ADD TO CART"
                      className="rounded-full bg-brand-600 px-4 py-2 text-[12px] font-semibold text-white hover:bg-brand-700"
                    />
                    <p className="font-bold text-brand-600">
                      {formatNaira(item.amount)}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Link to="/explore" className="btn-primary px-8 text-base">
          See More Recipes
        </Link>
      </div>
    </section>
  );
}

export default PopularItemsSection;