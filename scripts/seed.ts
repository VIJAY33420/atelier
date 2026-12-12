import { readFileSync } from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../src/models/User";
import { Product } from "../src/models/Product";

function loadEnvLocal() {
  for (const fileName of [".env.local", ".env"]) {
    const envPath = path.resolve(process.cwd(), fileName);
    try {
      const content = readFileSync(envPath, "utf-8");
      for (const line of content.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eqIdx = trimmed.indexOf("=");
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    } catch {
      // Optional env file
    }
  }
}

interface SeedProduct {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  rating?: number;
  numReviews?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  salesCount?: number;
}

async function seed() {
  loadEnvLocal();

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("ERROR: MONGODB_URI is not set. Add it to .env.local before running seed.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");

  const productFilePath = path.resolve(process.cwd(), "product.json");
  const rawData = readFileSync(productFilePath, "utf-8");
  const products: SeedProduct[] = JSON.parse(rawData);

  let createdCount = 0;
  let updatedCount = 0;

  for (const item of products) {
    const existing = await Product.findOne({ name: item.name, brand: item.brand });
    if (existing) {
      await Product.updateOne(
        { _id: existing._id },
        {
          $set: {
            description: item.description,
            price: item.price,
            stock: item.stock,
            category: item.category,
            subCategory: item.subCategory,
            images: item.images,
            variants: item.variants,
            isActive: item.isActive ?? true,
            isFeatured: item.isFeatured ?? false,
            salesCount: item.salesCount ?? existing.salesCount,
          },
        }
      );
      updatedCount++;
    } else {
      await Product.create({
        ...item,
        rating: item.rating ?? 0,
        numReviews: item.numReviews ?? 0,
        isActive: item.isActive ?? true,
        isFeatured: item.isFeatured ?? false,
        salesCount: item.salesCount ?? 0,
      });
      createdCount++;
    }
  }

  console.log(`Products seeded: ${createdCount} created, ${updatedCount} updated.`);

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@atelier.store";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 12);

  await User.findOneAndUpdate(
    { email: adminEmail.toLowerCase() },
    {
      $setOnInsert: {
        name: "Atelier Admin",
        email: adminEmail.toLowerCase(),
        password: hashedAdminPassword,
        role: "ADMIN",
      },
    },
    { upsert: true, new: true }
  );

  const demoEmail = process.env.SEED_USER_EMAIL || "customer@atelier.store";
  const demoPassword = process.env.SEED_USER_PASSWORD || "Customer@12345";
  const hashedDemoPassword = await bcrypt.hash(demoPassword, 12);

  await User.findOneAndUpdate(
    { email: demoEmail.toLowerCase() },
    {
      $setOnInsert: {
        name: "Aarav Mehta",
        email: demoEmail.toLowerCase(),
        password: hashedDemoPassword,
        role: "USER",
      },
    },
    { upsert: true, new: true }
  );

  console.log(`Admin account ensured: ${adminEmail}`);
  console.log(`Demo customer account ensured: ${demoEmail}`);

  await mongoose.disconnect();
  console.log("Seed completed successfully.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
