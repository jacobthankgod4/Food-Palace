import MealCard from "./mealCard";

function ExploreJollof({ items = [] }) {
  if (items.length === 0) return null;

  return (
    <section id="jollof-rice" className="scroll-mt-24 bg-stone-50 py-12">
      <div className="page-wrap flex flex-col gap-8">
        <h2 className="font-serif text-3xl font-bold text-stone-900 md:text-4xl">
          Jollof Rice &amp; Entrees
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {items.map((meal) => (
            <MealCard key={meal.id} meal={meal} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ExploreJollof;
