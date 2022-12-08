import { Link } from "react-router-dom";
import AddToCartButton from "./addToCartButton";
import { formatNaira } from "../lib/money";

function MealCard({ meal }) {
  const name = meal.name ?? meal.title;
  const product = { ...meal, name };

  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-stone-100 transition hover:shadow-md">
      <Link to={`/menu/${meal.slug}`} className="block overflow-hidden" aria-label={`View ${name}`}>
        <img
          src={meal.image}
          alt={name}
          loading="lazy"
          decoding="async"
          className="aspect-[16/9] w-full object-cover transition duration-300 hover:scale-[1.02]"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-serif text-xl font-semibold text-stone-900">
          <Link to={`/menu/${meal.slug}`} className="hover:text-brand-700">
            {name}
          </Link>
        </h3>
        <p className="text-[15px] leading-relaxed text-stone-600">
          {meal.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <p className="font-semibold text-brand-700">
            {formatNaira(meal.amount)}
          </p>
          <AddToCartButton
            product={product}
            className="btn-primary px-4 py-2 text-[13px]"
          />
        </div>
      </div>
    </article>
  );
}

export default MealCard;
