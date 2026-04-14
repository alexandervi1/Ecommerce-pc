import "dotenv/config";
import { pool, table } from "../src/lib/db";

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN"); // Safe ACID Migration!

    console.log("Inyectando nuevo ROLES ENUM y TYPE CONDICIÓN...");
    // Añadimos el tipo de condición al DDL
    try {
      await client.query(`CREATE TYPE "ProductCondition" AS ENUM ('NEW', 'REFURB_A', 'REFURB_B');`);
    } catch(e: any) {
        if (!e.message.includes("already exists")) console.error(e);
    }
    
    // Inyectamos el rol VENDOR y AUDITOR al enum "Role" (Debe hacerse via ALTER TYPE)
    try {
      await client.query(`ALTER TYPE "Role" ADD VALUE 'VENDOR';`);
    } catch(e: any) {
       // Ignore duplicate ENUM value
    }
    try {
      await client.query(`ALTER TYPE "Role" ADD VALUE 'AUDITOR';`);
    } catch(e: any) {
       // Ignore duplicate ENUM value
    }

    console.log("Alterando tabla de users...");
    // Opcional: Asegurarse de que el role coincida

    console.log("Alterando tablas products y components (Multivendedor y Condition)...");
    await client.query(`
      ALTER TABLE ${table("products")}
      ADD COLUMN IF NOT EXISTS "condition" "ProductCondition" DEFAULT 'NEW',
      ADD COLUMN IF NOT EXISTS "vendorId" VARCHAR(30) NULL REFERENCES ${table("users")}(id);
    `);

    await client.query(`
      ALTER TABLE ${table("components")}
      ADD COLUMN IF NOT EXISTS "condition" "ProductCondition" DEFAULT 'NEW',
      ADD COLUMN IF NOT EXISTS "vendorId" VARCHAR(30) NULL REFERENCES ${table("users")}(id);
    `);

    console.log("Alterando tabla orders (Tracking / Logística)...");
    await client.query(`
      ALTER TABLE ${table("orders")}
      ADD COLUMN IF NOT EXISTS "trackingNumber" VARCHAR(100) NULL,
      ADD COLUMN IF NOT EXISTS "carrier" VARCHAR(100) NULL;
    `);

    await client.query("COMMIT");
    console.log("¡Migración Fase 2 y 3 (Enterprise Schema) Completada exitosamente!");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error crítico migrando Fase 2/3. Rollback aplicado:", error);
  } finally {
    client.release();
    process.exit(0);
  }
}

main();
