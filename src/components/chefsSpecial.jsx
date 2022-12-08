import { Link } from "react-router-dom";
import chefsSpecial from "../data/chefsSpecial.json";
import MealCard from "./mealCard";

function ChefsSpecial() {
  return (
    <section className="bg-white py-16 md:py-20">
      <div className="page-wrap flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-3xl font-bold text-stone-900">
            Chef&apos;s Special
          </h2>
          <Link
            to="/explore"
            className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
          >
            View full menu
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {chefsSpecial.map((special) => (
            <MealCard
              key={special.id}
              meal={{
                slug: special.slug,
                name: special.title,
                description: special.description,
                amount: special.amount,
                category: special.category,
                image: special.image,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ChefsSpecial;
