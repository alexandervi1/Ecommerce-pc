import "dotenv/config";
import { pool, table } from "../src/lib/db";

async function main() {
  const client = await pool.connect();
  try {
    console.log("Creando schema rma...");
    await client.query(`CREATE SCHEMA IF NOT EXISTS "rma";`);

    console.log("Creando tabla rma_requests...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS ${table("rma_requests")} (
        id VARCHAR(30) PRIMARY KEY DEFAULT REPLACE(gen_random_uuid()::text, '-', ''),
        "orderId" VARCHAR(30) NOT NULL REFERENCES ${table("orders")}(id) ON DELETE CASCADE,
        "userId" VARCHAR(30) NOT NULL REFERENCES ${table("users")}(id) ON DELETE CASCADE,
        reason TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'REFUNDED')),
        "createdAt" TIMESTAMP DEFAULT NOW(),
        "updatedAt" TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log("Añadiendo índices a rma_requests...");
    await client.query(`CREATE INDEX IF NOT EXISTS idx_rma_order ON ${table("rma_requests")}("orderId");`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_rma_user ON ${table("rma_requests")}("userId");`);

    console.log("Aplicando el trigger de update (Si existe, ignorará el error) para updatedAt...");
    try {
      await client.query(`
        CREATE TRIGGER update_rma_updated_at 
        BEFORE UPDATE ON ${table("rma_requests")} 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
      `);
    } catch (e: any) {
        if (!e.message.includes("already exists")) {
            console.error("Warning Trigger:", e.message);
        }
    }

    console.log("¡Migración de Módulo RMA Completada exitosamente!");
  } catch (error) {
    console.error("Error migrando Módulo RMA:", error);
  } finally {
    client.release();
    process.exit(0);
  }
}

main();
