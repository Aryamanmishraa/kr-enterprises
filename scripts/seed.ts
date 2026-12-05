import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const [{ products }, mongoose, { Category, Product }] = await Promise.all([
  import("../src/lib/products.ts"),
  import("mongoose"),
  import("../src/models/index.ts"),
]);

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Set MONGODB_URI in .env.local before running the seed script.");

await mongoose.connect(uri);

try {
  const categoryIds = new Map<string, string>();
  const categoryEntries = Array.from(new Map(products.map((product) => [product.category, product])).entries());
  for (const [name, product] of categoryEntries) {
    const category = await Category.findOneAndUpdate(
      { slug: product.category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") },
      { $set: { name, description: `Demo ${name.toLowerCase()} styles for catalogue setup previews.`, visible: true, isDemo: true } },
      { new: true, upsert: true, runValidators: true },
    );
    categoryIds.set(name, String(category._id));
  }

  const operations = products.map((product) => ({
    updateOne: {
      filter: { articleCode: product.articleCode },
      update: {
        $set: {
          name: product.name,
          slug: product.slug,
          articleCode: product.articleCode,
          category: categoryIds.get(product.category),
          description: product.description,
          fabric: product.fabric,
          gsm: product.gsm,
          pricePerPiece: product.pricePerPiece,
          sizes: product.sizes,
          colours: product.colours,
          piecesPerSet: product.piecesPerSet,
          minimumOrderQuantity: product.minimumOrderQuantity,
          stock: product.stock,
          images: product.images.map((url, index) => ({ url, alt: `${product.name}, demo image ${index + 1}` })),
          featured: product.isFeatured,
          visible: true,
          isNew: product.isNew,
          isDemo: true,
          seo: { title: product.seoTitle, description: product.seoDescription },
        },
      },
      upsert: true,
    },
  }));
  const result = await Product.bulkWrite(operations);
  console.log(`Seeded ${products.length} clearly labelled demo products. Inserted: ${result.upsertedCount}; updated: ${result.modifiedCount}.`);
} finally {
  await mongoose.disconnect();
}
