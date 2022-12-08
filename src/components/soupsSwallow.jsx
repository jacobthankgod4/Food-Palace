import MealCard from "./mealCard";

function SoupsSwallow({ items = [] }) {
  if (items.length === 0) return null;

  return (
    <section id="soups-swallow" className="scroll-mt-24 bg-stone-50 py-12 pb-20">
      <div className="page-wrap flex flex-col gap-8">
        <h2 className="font-serif text-3xl font-bold text-stone-900 md:text-4xl">
          Swallow &amp; Soups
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

export default SoupsSwallow;
