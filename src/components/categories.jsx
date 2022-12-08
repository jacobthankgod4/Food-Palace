import { Link } from "react-router-dom";
import categories from "../data/categories.json";

function PopularCategories() {
  return (
    <section className="bg-stone-50 py-16 md:py-20">
      <div className="page-wrap flex flex-col items-center gap-10">
        <h2 className="text-center font-serif text-3xl font-bold text-stone-900">
          Popular Categories
        </h2>
        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/explore?category=${encodeURIComponent(category.slug)}`}
              className="group overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-stone-100 transition hover:shadow-md"
            >
              <img
                src={category.image}
                alt=""
                loading="lazy"
                decoding="async"
                className="aspect-[16/9] w-full object-cover"
              />
              <p className="p-5 text-center font-serif text-lg font-semibold text-stone-900 group-hover:text-brand-700">
                {category.title}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PopularCategories;
