import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import AddToCartButton from "../components/addToCartButton";
import { getMealBySlug } from "../lib/menu";
import { formatNaira } from "../lib/money";

export default function Product() {
  const { slug } = useParams();
  const meal = getMealBySlug(slug);
  const [quantity, setQuantity] = useState(1);

  if (!meal) {
    return (
      <section className="page-wrap flex flex-col items-start gap-4 py-16">
        <h1 className="font-serif text-3xl font-bold text-stone-900">
          Dish not found
        </h1>
        <p className="text-stone-600">
          We could not find that dish. It may have been removed from the menu.
        </p>
        <Link to="/explore" className="btn-primary">
          Browse the menu
        </Link>
      </section>
    );
  }

  const name = meal.name ?? meal.title;
  const product = { ...meal, name };

  return (
    <section className="bg-stone-50 py-8 md:py-12">
      <div className="page-wrap flex flex-col gap-8">
        <Link
          to="/explore"
          className="w-fit text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
        >
          &larr; Back to menu
        </Link>

        <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-start md:gap-12">
          <div className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-stone-100">
            <img
              src={meal.image}
              alt={name}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-5 rounded-3xl bg-white p-6 shadow-lg ring-1 ring-stone-100 md:p-8">
            <span className="w-fit rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold tracking-wide text-brand-800 uppercase">
              {meal.category.replace(/-/g, " ")}
            </span>
            <h1 className="font-serif text-3xl font-bold leading-tight text-stone-900 md:text-5xl">
              {name}
            </h1>
            <p className="text-2xl font-bold text-brand-700 md:text-3xl">
              {formatNaira(meal.amount)}
            </p>
            <p className="text-base leading-relaxed text-stone-700 md:text-lg">
              {meal.description}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-stone-300 bg-white text-xl font-semibold text-stone-700 hover:bg-stone-100"
                >
                  &minus;
                </button>
                <span
                  className="min-w-10 text-center text-xl font-semibold text-stone-900"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-stone-300 bg-white text-xl font-semibold text-stone-700 hover:bg-stone-100"
                >
                  +
                </button>
              </div>
              <AddToCartButton
                product={product}
                quantity={quantity}
                className="btn-primary px-8 py-3 text-base"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/orders" className="btn-outline">
                View cart
              </Link>
              <Link to="/checkout" className="btn-outline">
                Checkout
              </Link>
            </div>

            <ul className="mt-2 flex flex-col gap-2 border-t border-stone-100 pt-4 text-sm text-stone-600">
              <li>Prepared fresh to order.</li>
              <li>Delivery fee added at checkout.</li>
              <li>Secure payment via Paystack.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}