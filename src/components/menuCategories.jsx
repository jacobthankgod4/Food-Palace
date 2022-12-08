import { useState } from "react";

const sections = [
  { value: "popular", label: "Popular" },
  { value: "jollof-rice", label: "Jollof Rice & Entrees" },
  { value: "soups-swallow", label: "Swallow & Soups" },
  { value: "sweet-treats", label: "Sweet Treats" },
  { value: "drinks-beverages", label: "Drinks & Beverages" },
  { value: "breakfast", label: "Breakfast" },
  { value: "snacks-sides", label: "Snacks & Sides" },
];

function MenuCategories() {
  const [selected, setSelected] = useState("");

  function handleChange(event) {
    const value = event.target.value;
    setSelected(value);
    if (!value) return;
    document
      .getElementById(value)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="bg-stone-50 pt-10">
      <div className="page-wrap flex flex-col gap-3">
        <label
          htmlFor="menu-section"
          className="font-serif text-2xl font-bold text-stone-900 md:text-3xl"
        >
          Menu Categories
        </label>
        <select
          id="menu-section"
          value={selected}
          onChange={handleChange}
          className="field max-w-md text-base"
        >
          <option value="">Jump to a section</option>
          {sections.map((section) => (
            <option key={section.value} value={section.value}>
              {section.label}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

export default MenuCategories;
