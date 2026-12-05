import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve("public/images/products");
const products = [
  {
    slug: "focus-skin-pu-jacket-151",
    source: "focus-skin-pu-jacket-151.jpeg",
    main: [0, 0, 430, 638],
    details: [[428, 270, 340, 365]],
    colours: [
      ["Light Stone", 0, 640, 256, 330],
      ["Olive Green", 256, 640, 256, 330],
      ["Medium Grey", 512, 640, 256, 330],
      ["Dark Navy", 0, 980, 256, 335],
      ["Warm Beige", 256, 980, 256, 335],
      ["Light Sage", 512, 980, 256, 335],
    ],
  },
  {
    slug: "being-human-reversible-jacket",
    source: "being-human-reversible-jacket.jpeg",
    main: [0, 0, 390, 570],
    colours: [
      ["Charcoal Wine", 0, 640, 256, 214],
      ["Olive Navy", 256, 640, 256, 214],
      ["Black Blue", 512, 640, 256, 214],
      ["Navy Olive", 0, 858, 256, 224],
      ["Blue Dark Navy", 256, 858, 256, 224],
      ["Wine Black", 512, 858, 256, 224],
    ],
  },
  {
    slug: "spurrey-printed-hoodie-bd-7804-v",
    source: "spurrey-printed-hoodie-bd-7804-v.jpeg",
    main: [0, 0, 256, 460],
    colours: [
      ["Brown", 0, 0, 256, 460],
      ["Blue", 256, 0, 256, 460],
      ["Black", 512, 0, 256, 460],
      ["Navy", 0, 550, 256, 400],
      ["Maroon", 256, 550, 256, 400],
      ["Dark Green", 512, 550, 256, 400],
    ],
  },
  {
    slug: "outlender-patti-jacket-1501",
    source: "outlender-patti-jacket-1501.jpeg",
    main: [0, 0, 445, 850],
    details: [[450, 220, 318, 650]],
    colours: [
      ["Black", 0, 885, 153, 265],
      ["Brown", 153, 885, 153, 265],
      ["Dark Green", 306, 885, 153, 265],
      ["Beige", 459, 885, 153, 265],
      ["Grey", 612, 885, 156, 265],
    ],
  },
  {
    slug: "spurrey-premium-hoodie-281-139",
    source: "spurrey-premium-hoodie-281-139.jpeg",
    main: [0, 0, 500, 670],
    details: [[510, 0, 258, 660]],
    colours: [
      ["Dark Green", 0, 670, 128, 345],
      ["Black", 128, 670, 128, 345],
      ["Brown", 256, 670, 128, 345],
      ["Navy", 384, 670, 128, 345],
      ["Grey", 512, 670, 128, 345],
      ["Light Grey", 640, 670, 128, 345],
    ],
  },
  {
    slug: "spurrey-crew-neck-sweater-201-137",
    source: "spurrey-crew-neck-sweater-201-137.jpeg",
    main: [0, 0, 510, 660],
    details: [[525, 260, 243, 380]],
    colours: [
      ["Grey", 0, 670, 153, 345],
      ["Dark Green", 153, 670, 153, 345],
      ["Black", 306, 670, 153, 345],
      ["Charcoal Grey", 459, 670, 153, 345],
      ["Navy", 612, 670, 156, 345],
    ],
  },
  {
    slug: "spurrey-textured-sweatshirt-v-1009",
    source: "spurrey-textured-sweatshirt-v-1009.jpeg",
    main: [0, 0, 490, 875],
    details: [[490, 240, 278, 630]],
    colours: [
      ["Navy Blue", 0, 880, 128, 405],
      ["Khaki Beige", 128, 880, 128, 405],
      ["Charcoal Grey", 256, 880, 128, 405],
      ["Black", 384, 880, 128, 405],
      ["Olive Green", 512, 880, 128, 405],
      ["Maroon", 640, 880, 128, 405],
    ],
  },
];

const cropImage = async (input, [left, top, width, height], output, bounds, quality = 92) => {
  if (left < 0 || top < 0 || left + width > bounds.width || top + height > bounds.height) {
    throw new Error(`Crop is outside source bounds for ${input}: ${[left, top, width, height].join(",")}`);
  }
  const { data, info } = await sharp(input)
    .extract({ left, top, width, height })
    .resize(900, 1200, { fit: "inside", withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });
  await sharp({
    create: { width: 900, height: 1200, channels: 3, background: "#f6f5f2" },
  })
    .composite([{
      input: data,
      left: Math.floor((900 - info.width) / 2),
      top: Math.floor((1200 - info.height) / 2),
    }])
    .webp({ quality, effort: 6 })
    .toFile(output);
};

for (const product of products) {
  const source = path.join(root, "originals", product.source);
  const directory = path.join(root, product.slug);
  await mkdir(directory, { recursive: true });
  const metadata = await sharp(source).metadata();
  if (!metadata.width || !metadata.height) throw new Error(`Could not read source dimensions: ${source}`);

  await sharp(source).webp({ quality: 95, effort: 6 }).toFile(path.join(directory, "catalogue.webp"));
  await cropImage(source, product.main, path.join(directory, "main.webp"), metadata);

  for (const [name, left, top, width, height] of product.colours) {
    const filename = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.webp`;
    await cropImage(source, [left, top, width, height], path.join(directory, filename), metadata);
  }

  for (const [index, crop] of (product.details ?? []).entries()) {
    await cropImage(source, crop, path.join(directory, `feature-detail-${index + 1}.webp`), metadata);
  }
}

console.log(`Processed ${products.length} catalogue products.`);
