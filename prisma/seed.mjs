import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const root = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(root, "..", "src", "data");

const CATEGORY_SLUGS = {
  "Jollof Delights": "jollof-rice",
  "Swallow & Soups": "soups-swallow",
  "Grills & BBQ": "grills-sides",
  "Sweet Treats": "sweet-treats",
  "Drinks & Beverages": "drinks-beverages",
  "Breakfast": "breakfast",
  "Snacks & Sides": "snacks-sides",
};

const SOURCES = [
  { file: "chefsSpecial.json", nameKey: "title" },
  { file: "explorePopular.json", nameKey: "name" },
  { file: "jollofRice.json", nameKey: "name" },
  { file: "soupsSwallow.json", nameKey: "name" },
  { file: "sweetTreats.json", nameKey: "name" },
  { file: "drinks.json", nameKey: "name" },
  { file: "breakfast.json", nameKey: "name" },
  { file: "snacks.json", nameKey: "name" },
];

async function readJson(file) {
  const raw = await readFile(path.join(dataDir, file), "utf8");
  return JSON.parse(raw);
}

async function main() {
  const categories = await readJson("categories.json");
  const seen = new Set();

  for (const category of categories) {
    const slug = CATEGORY_SLUGS[category.title];
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    await prisma.category.upsert({
      where: { slug },
      update: { name: category.title },
      create: { slug, name: category.title },
    });
  }

  let productCount = 0;
  for (const source of SOURCES) {
    const items = await readJson(source.file);
    for (const item of items) {
      const name = item[source.nameKey] ?? item.name;
      const amount = Number(item.amount);
      if (!item.slug || !name || !Number.isInteger(amount)) {
        throw new Error(`Invalid product in ${source.file}: ${JSON.stringify(item)}`);
      }
      const data = {
        name,
        description: item.description ?? "",
        amount,
        image: item.image,
        categorySlug: item.category ?? null,
        available: true,
      };
      await prisma.product.upsert({
        where: { slug: item.slug },
        update: data,
        create: { slug: item.slug, ...data },
      });
      productCount += 1;
    }
  }

  await prisma.setting.upsert({
    where: { key: "deliveryFee" },
    update: {},
    create: { key: "deliveryFee", value: "1500" },
  });
  await prisma.setting.upsert({
    where: { key: "restaurantWhatsappNumber" },
    update: {},
    create: {
      key: "restaurantWhatsappNumber",
      value: process.env.WHATSAPP_RESTAURANT_NUMBER || "2349127978328",
    },
  });

  console.log(`Seeded ${seen.size} categories and ${productCount} products.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
