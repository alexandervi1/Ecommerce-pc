import "dotenv/config";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:nuevo2029@localhost:5432/ecommerce_pc',
});

async function insertRamV2() {
  console.log('Inserting additional RAM products (DDR4/DDR5) into database...');

  const sql = `
-- Additional RAM DDR4 Modules
INSERT INTO "components"."components" (id, name, brand, model, slug, price, stock, image, specifications, "socketType", "wattage", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt") VALUES
-- ADATA DDR4
('comp-adata-xpg-spectrix-d50-16gb-3600', 'ADATA XPG Spectrix D50 16GB (2x8GB) DDR4 3600MHz', 'ADATA', 'XPG Spectrix D50', 'adata-xpg-spectrix-d50-16gb-3600', 54.99, 40, 'https://placehold.co/400x300?text=ADATA+D50+16GB', '{"capacity": "16GB (2x8GB)", "speed": "DDR4-3600", "memoryType": "DDR4", "latency": "CL18", "voltage": "1.35V", "rgb": true}', NULL, NULL, true, false, 'cat-ram', NOW(), NOW()),
('comp-adata-xpg-spectrix-d60g-32gb-3200', 'ADATA XPG Spectrix D60G 32GB (2x16GB) DDR4 3200MHz', 'ADATA', 'XPG Spectrix D60G', 'adata-xpg-spectrix-d60g-32gb-3200', 89.99, 30, 'https://placehold.co/400x300?text=ADATA+D60G+32GB', '{"capacity": "32GB (2x16GB)", "speed": "DDR4-3200", "memoryType": "DDR4", "latency": "CL16", "voltage": "1.35V", "rgb": true}', NULL, NULL, true, true, 'cat-ram', NOW(), NOW()),

-- G.SKILL DDR4 (New entries)
('comp-gskill-ripjaws-v-16gb-ddr4-3200', 'G.Skill Ripjaws V 16GB (2x8GB) DDR4 3200MHz', 'G.Skill', 'Ripjaws V 16GB', 'gskill-ripjaws-v-16gb-ddr4-3200', 39.99, 100, 'https://placehold.co/400x300?text=G.Skill+Ripjaws+V+16GB', '{"capacity": "16GB (2x8GB)", "speed": "DDR4-3200", "memoryType": "DDR4", "latency": "CL16", "voltage": "1.35V", "rgb": false}', NULL, NULL, true, false, 'cat-ram', NOW(), NOW()),

-- CORSAIR DDR4 (New entries)
('comp-corsair-vengeance-rgb-rs-32gb-ddr4-3200', 'Corsair Vengeance RGB RS 32GB (2x16GB) DDR4 3200MHz', 'Corsair', 'Vengeance RGB RS 32GB', 'corsair-vengeance-rgb-rs-32gb-ddr4-3200', 84.99, 35, 'https://placehold.co/400x300?text=Corsair+RGB+RS+32GB', '{"capacity": "32GB (2x16GB)", "speed": "DDR4-3200", "memoryType": "DDR4", "latency": "CL16", "voltage": "1.35V", "rgb": true}', NULL, NULL, true, false, 'cat-ram', NOW(), NOW()),

-- Additional RAM DDR5 Modules
-- G.SKILL DDR5 (AMD EXPO Optimization)
('comp-gskill-trident-z5-neo-32gb-6000', 'G.Skill Trident Z5 Neo RGB 32GB (2x16GB) DDR5 6000MHz CL30', 'G.Skill', 'Trident Z5 Neo RGB', 'gskill-trident-z5-neo-32gb-6000', 164.99, 45, 'https://placehold.co/400x300?text=G.Skill+Trident+Z5+Neo', '{"capacity": "32GB (2x16GB)", "speed": "DDR5-6000", "memoryType": "DDR5", "latency": "CL30", "voltage": "1.35V", "rgb": true, "expo": true}', NULL, NULL, true, true, 'cat-ram', NOW(), NOW()),

-- CORSAIR DDR5 (New entries)
('comp-corsair-vengeance-rgb-ddr5-32gb-6000', 'Corsair Vengeance RGB DDR5 32GB (2x16GB) 6000MHz CL36', 'Corsair', 'Vengeance RGB DDR5 32GB', 'corsair-vengeance-rgb-ddr5-32gb-6000', 149.99, 50, 'https://placehold.co/400x300?text=Corsair+Vengeance+RGB+DDR5', '{"capacity": "32GB (2x16GB)", "speed": "DDR5-6000", "memoryType": "DDR5", "latency": "CL36", "voltage": "1.35V", "rgb": true}', NULL, NULL, true, true, 'cat-ram', NOW(), NOW()),

-- TEAMGROUP DDR5 (Content Creator Focused)
('comp-teamgroup-t-create-expert-32gb-6400', 'TeamGroup T-Create Expert 32GB (2x16GB) DDR5 6400MHz', 'TeamGroup', 'T-Create Expert 32GB', 'teamgroup-t-create-expert-32gb-6400', 124.99, 40, 'https://placehold.co/400x300?text=TeamGroup+T-Create+DDR5', '{"capacity": "32GB (2x16GB)", "speed": "DDR5-6400", "memoryType": "DDR5", "latency": "CL32", "voltage": "1.4V", "rgb": false}', NULL, NULL, true, false, 'cat-ram', NOW(), NOW()),

-- KINGSTON DDR5 (Single Module option)
('comp-kingston-fury-beast-rgb-16gb-ddr5-5600', 'Kingston FURY Beast RGB 16GB (1x16GB) DDR5 5600MHz', 'Kingston', 'FURY Beast RGB 16GB', 'kingston-fury-beast-rgb-16gb-ddr5-5600', 64.99, 65, 'https://placehold.co/400x300?text=Kingston+FURY+RGB+16GB', '{"capacity": "16GB (1x16GB)", "speed": "DDR5-5600", "memoryType": "DDR5", "latency": "CL36", "voltage": "1.25V", "rgb": true}', NULL, NULL, true, false, 'cat-ram', NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  "isFeatured" = EXCLUDED."isFeatured",
  "updatedAt" = NOW();
`;

  try {
    await pool.query(sql);
    console.log('Additional RAM products inserted successfully!');
    
    // Count total in category
    const result = await pool.query("SELECT COUNT(*) FROM \"components\".\"components\" WHERE \"categoryId\" = 'cat-ram'");
    console.log(`Total RAM products in database: ${result.rows[0].count}`);
  } catch (error) {
    console.error('Error inserting additional RAM products:', error);
  } finally {
    await pool.end();
  }
}

insertRamV2();
