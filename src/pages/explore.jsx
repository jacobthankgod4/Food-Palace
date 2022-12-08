import { Link, useSearchParams } from "react-router-dom";
import categories from "../data/categories.json";
import explorePopular from "../data/explorePopular.json";
import jollofRice from "../data/jollofRice.json";
import soupsSwallow from "../data/soupsSwallow.json";
import sweetTreats from "../data/sweetTreats.json";
import drinks from "../data/drinks.json";
import breakfast from "../data/breakfast.json";
import snacks from "../data/snacks.json";
import ExploreHero from "../components/exploreHero";
import ExploreJollof from "../components/exploreJollof";
import ExplorePopular from "../components/explorePopular";
import ExploreSweetTreats from "../components/exploreSweetTreats";
import ExploreDrinks from "../components/exploreDrinks";
import ExploreBreakfast from "../components/exploreBreakfast";
import ExploreSnacks from "../components/exploreSnacks";
import SoupsSwallow from "../components/soupsSwallow";
import MenuCategories from "../components/menuCategories";

export default function Explore() {
  const [params] = useSearchParams();
  const query = (params.get("q") || "").trim();
  const category = (params.get("category") || "").trim();
  const needle = query.toLowerCase();

  function matches(meal) {
    const name = meal.name ?? meal.title ?? "";
    const haystack = `${name} ${meal.description ?? ""}`.toLowerCase();
    const matchesQuery = !needle || haystack.includes(needle);
    const matchesCategory = !category || meal.category === category;
    return matchesQuery && matchesCategory;
  }

  const popular = explorePopular.filter(matches);
  const jollof = jollofRice.filter(matches);
  const soups = soupsSwallow.filter(matches);
  const sweets = sweetTreats.filter(matches);
  const drinksList = drinks.filter(matches);
  const breakfastList = breakfast.filter(matches);
  const snacksList = snacks.filter(matches);
  const total =
    popular.length +
    jollof.length +
    soups.length +
    sweets.length +
    drinksList.length +
    breakfastList.length +
    snacksList.length;
  const categoryLabel = categories.find((item) => item.slug === category)?.title;
  const hasFilter = Boolean(query || category);

  return (
    <>
      <ExploreHero />
      <MenuCategories />

      {hasFilter && (
        <div className="bg-stone-50 pt-8">
          <div className="page-wrap">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-50 px-4 py-3 text-sm text-stone-700">
              <p>
                {query && (
                  <>
                    Results for{" "}
                    <span className="font-semibold text-stone-900">
                      &ldquo;{query}&rdquo;
                    </span>
                  </>
                )}
                {query && category && " in "}
                {category && (
                  <span className="font-semibold text-stone-900">
                    {categoryLabel || category}
                  </span>
                )}
                <span className="text-stone-600">
                  {" "}
                  &middot; {total} {total === 1 ? "dish" : "dishes"}
                </span>
              </p>
              <Link
                to="/explore"
                className="font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                Clear filters
              </Link>
            </div>
          </div>
        </div>
      )}

      {hasFilter && total === 0 ? (
        <section className="bg-stone-50 py-16">
          <div className="page-wrap flex flex-col items-start gap-4">
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              No dishes found
            </h2>
            <p className="text-stone-600">
              Try a different word, or browse the full menu.
            </p>
            <Link to="/explore" className="btn-primary">
              View full menu
            </Link>
          </div>
        </section>
      ) : (
        <>
          <ExplorePopular items={popular} />
          <ExploreJollof items={jollof} />
          <SoupsSwallow items={soups} />
          <ExploreSweetTreats items={sweets} />
          <ExploreDrinks items={drinksList} />
          <ExploreBreakfast items={breakfastList} />
          <ExploreSnacks items={snacksList} />
        </>
      )}
    </>
  );
}