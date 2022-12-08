import chefsSpecial from "../data/chefsSpecial.json";
import explorePopular from "../data/explorePopular.json";
import jollofRice from "../data/jollofRice.json";
import soupsSwallow from "../data/soupsSwallow.json";
import sweetTreats from "../data/sweetTreats.json";
import drinks from "../data/drinks.json";
import breakfast from "../data/breakfast.json";
import snacks from "../data/snacks.json";

function normalize(item) {
  return {
    slug: item.slug,
    name: item.name ?? item.title,
    description: item.description ?? "",
    amount: item.amount,
    category: item.category ?? "",
    image: item.image,
  };
}

const seen = new Set();

export const menuItems = [
  ...chefsSpecial.map(normalize),
  ...explorePopular.map(normalize),
  ...jollofRice.map(normalize),
  ...soupsSwallow.map(normalize),
  ...sweetTreats.map(normalize),
  ...drinks.map(normalize),
  ...breakfast.map(normalize),
  ...snacks.map(normalize),
].filter((item) => {
  if (!item.slug || seen.has(item.slug)) return false;
  seen.add(item.slug);
  return true;
});

export const categoryNames = {
  "jollof-rice": "Jollof Delights",
  "soups-swallow": "Swallow & Soups",
  "grills-sides": "Grills & BBQ",
  "sweet-treats": "Sweet Treats",
  "drinks-beverages": "Drinks & Beverages",
  "breakfast": "Breakfast",
  "snacks-sides": "Snacks & Sides",
};

export function getMealBySlug(slug) {
  return menuItems.find((item) => item.slug === slug) ?? null;
}