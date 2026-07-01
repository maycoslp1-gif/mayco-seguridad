import { migrate } from "drizzle-orm/libsql/migrator";
import { db } from "./index";

process.env.SKIP_AUTO_RUN = "true";

async function main() {
  console.log("Aplicando migraciones de base de datos...");
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migraciones aplicadas correctamente.");

  const { seedDatabase } = await import("./seed");
  await seedDatabase();

  process.exit(0);
}

main().catch((err) => {
  console.error("Error preparando la base de datos:", err);
  process.exit(1);
});
