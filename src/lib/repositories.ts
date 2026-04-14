import { query, queryOne, execute, table, withTransaction } from "./db";
import { encryptData, decryptData } from "@/security/encryption";
import type { PoolClient } from "pg";

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compareAtPrice: number | null;
  sku: string | null;
  stock: number;
  image: string | null;
  images: string[];
  isActive: boolean;
  isFeatured: boolean;
  specifications: Record<string, unknown>;
  categoryId: string | null;
  condition?: "NEW" | "REFURB_A" | "REFURB_B";
  vendorId?: string | null;
  createdAt: Date;
  updatedAt: Date;
  category?: Category | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Component {
  id: string;
  name: string;
  brand: string;
  model: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  image: string | null;
  specifications: Record<string, unknown>;
  socketType: string | null;
  wattage: number | null;
  isActive: boolean;
  isFeatured: boolean;
  categoryId: string;
  condition?: "NEW" | "REFURB_A" | "REFURB_B";
  vendorId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ComponentCategory {
  id: string;
  name: string;
  slug: string;
  type: string;
  description: string | null;
  icon: string | null;
  isRequired: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: Date;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  shippingAddress: Record<string, unknown>;
  paymentIntentId: string | null;
  paymentStatus: string | null;
  notes: string | null;
  userId: string;
  trackingNumber?: string | null;
  carrier?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  orderId: string;
  productId: string | null;
  buildName: string | null;
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  oldValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  userId: string | null;
  userEmail: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  error: string | null;
  status: string;
  createdAt: Date;
}

// Categories
export async function getCategories(): Promise<Category[]> {
  return query<Category>(`SELECT * FROM ${table("categories")} WHERE "isActive" = true ORDER BY name`);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return queryOne<Category>(`SELECT * FROM ${table("categories")} WHERE slug = $1`, [slug]);
}

// Products
export async function getProducts(limit?: number): Promise<Product[]> {
  const sql = limit 
    ? `SELECT p.*, c.name as "categoryName", c.slug as "categorySlug" 
       FROM ${table("products")} p 
       LEFT JOIN ${table("categories")} c ON p."categoryId" = c.id 
       WHERE p."isActive" = true 
       ORDER BY p."createdAt" DESC LIMIT $1`
    : `SELECT p.*, c.name as "categoryName", c.slug as "categorySlug" 
       FROM ${table("products")} p 
       LEFT JOIN ${table("categories")} c ON p."categoryId" = c.id 
       WHERE p."isActive" = true 
       ORDER BY p."createdAt" DESC`;
  
  const params = limit ? [limit] : [];
  return query<Product>(sql, params);
}

export async function getPaginatedProducts(page: number, pageSize: number): Promise<{ products: Product[], total: number }> {
  const offset = (page - 1) * pageSize;
  const [products, totalResult] = await Promise.all([
    query<Product>(
      `SELECT p.*, c.name as "categoryName", c.slug as "categorySlug" 
       FROM ${table("products")} p 
       LEFT JOIN ${table("categories")} c ON p."categoryId" = c.id 
       WHERE p."isActive" = true 
       ORDER BY p."createdAt" DESC LIMIT $1 OFFSET $2`,
      [pageSize, offset]
    ),
    queryOne<{ count: string }>(`SELECT COUNT(*) as count FROM ${table("products")} WHERE "isActive" = true`)
  ]);
  
  return {
    products,
    total: parseInt(totalResult?.count || "0")
  };
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  return query<Product>(
    `SELECT p.*, c.name as "categoryName", c.slug as "categorySlug" 
     FROM ${table("products")} p 
     LEFT JOIN ${table("categories")} c ON p."categoryId" = c.id 
     WHERE p."isActive" = true AND p."isFeatured" = true 
     ORDER BY p."createdAt" DESC LIMIT $1`,
    [limit]
  );
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return queryOne<Product>(
    `SELECT p.*, c.name as "categoryName", c.slug as "categorySlug" 
     FROM ${table("products")} p 
     LEFT JOIN ${table("categories")} c ON p."categoryId" = c.id 
     WHERE p.slug = $1 AND p."isActive" = true`,
    [slug]
  );
}

export async function getProductsCount(): Promise<number> {
  const result = await queryOne<{ count: string }>(`SELECT COUNT(*) as count FROM ${table("products")} WHERE "isActive" = true`);
  return parseInt(result?.count || "0");
}

// Components
export async function getComponentCategories(): Promise<ComponentCategory[]> {
  return query<ComponentCategory>(`SELECT * FROM ${table("component_categories")} ORDER BY "sortOrder"`);
}

export async function getComponentsByCategory(categoryId: string): Promise<Component[]> {
  return query<Component>(
    `SELECT c.*, cc.name as "categoryName", cc.slug as "categorySlug" 
     FROM ${table("components")} c 
     JOIN ${table("component_categories")} cc ON c."categoryId" = cc.id 
     WHERE c."categoryId" = $1 AND c."isActive" = true 
     ORDER BY c.price`,
    [categoryId]
  );
}

export async function getComponentsByIds(ids: string[]): Promise<Component[]> {
  if (ids.length === 0) return [];
  const placeholders = ids.map((_, i) => `$${i + 1}`).join(",");
  return query<Component>(
    `SELECT * FROM ${table("components")} WHERE id IN (${placeholders})`,
    ids
  );
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const placeholders = ids.map((_, i) => `$${i + 1}`).join(",");
  return query<Product>(
    `SELECT * FROM ${table("products")} WHERE id IN (${placeholders})`,
    ids
  );
}

// Users
export async function getUserByEmail(email: string): Promise<(User & { password: string }) | null> {
  return queryOne<User & { password: string }>(
    `SELECT id, email, name, password, role, "createdAt" FROM ${table("users")} WHERE email = $1`,
    [email]
  );
}

export async function getUserById(id: string): Promise<User | null> {
  return queryOne<User>(
    `SELECT id, email, name, role, "createdAt" FROM ${table("users")} WHERE id = $1`,
    [id]
  );
}

export async function createUser(data: { name: string; email: string; password: string }): Promise<string> {
  const result = await queryOne<{ id: string }>(
    `INSERT INTO ${table("users")} (name, email, password, role, "createdAt", "updatedAt") 
     VALUES ($1, $2, $3, 'CLIENT', NOW(), NOW()) 
     RETURNING id`,
    [data.name, data.email, data.password]
  );
  return result!.id;
}

// Orders
export async function getOrdersByUserId(userId: string): Promise<Order[]> {
  const orders = await query<Order>(
    `SELECT * FROM ${table("orders")} WHERE "userId" = $1 ORDER BY "createdAt" DESC`,
    [userId]
  );
  return orders.map(order => ({ ...order, notes: decryptData(order.notes) }));
}

export async function getOrderById(id: string): Promise<Order | null> {
  const order = await queryOne<Order>(`SELECT * FROM ${table("orders")} WHERE id = $1`, [id]);
  if (order) order.notes = decryptData(order.notes);
  return order;
}

export async function getAllOrders(): Promise<Order[]> {
  const orders = await query<Order>(`SELECT * FROM ${table("orders")} ORDER BY "createdAt" DESC`);
  return orders.map(order => ({ ...order, notes: decryptData(order.notes) }));
}

export async function getRecentOrders(limit = 5): Promise<Order[]> {
  const orders = await query<Order>(
    `SELECT * FROM ${table("orders")} ORDER BY "createdAt" DESC LIMIT $1`,
    [limit]
  );
  return orders.map(order => ({ ...order, notes: decryptData(order.notes) }));
}

export async function createOrder(data: {
  orderNumber: string;
  userId: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  shippingAddress: Record<string, unknown>;
  paymentDetails?: Record<string, unknown>;
  notes?: string;
}): Promise<string> {
  const orderId = uuidv4();
  await execute(
    `INSERT INTO ${table("orders")} (id, "orderNumber", "userId", subtotal, tax, shipping, total, "shippingAddress", "paymentDetails", notes, status, "createdAt", "updatedAt") 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'PENDING', NOW(), NOW())`,
    [
      orderId, data.orderNumber, data.userId, data.subtotal, data.tax, 
      data.shipping, data.total, JSON.stringify(data.shippingAddress), 
      JSON.stringify(data.paymentDetails || null), 
      encryptData(data.notes || null)
    ]
  );
  return orderId;
}

export async function createOrderItem(data: {
  orderId: string;
  productId?: string;
  buildName?: string;
  price: number;
  quantity: number;
}): Promise<void> {
  await execute(
    `INSERT INTO ${table("order_items")} ("orderId", "productId", "buildName", price, quantity, "createdAt") 
     VALUES ($1, $2, $3, $4, $5, NOW())`,
    [data.orderId, data.productId || null, data.buildName || null, data.price, data.quantity]
  );
}

// Order Transaction (ACID Compliance)
export async function createCompleteOrderTransaction(
  orderData: Omit<Parameters<typeof createOrder>[0], "orderNumber"> & { orderNumber: string },
  itemsData: Array<{ productId?: string; name?: string; price: number; quantity: number }>,
  auditLogData: { userEmail?: string | null, ipAddress?: string, userAgent?: string }
): Promise<{ id: string; orderNumber: string }> {
  return withTransaction(async (client: PoolClient) => {
    const orderId = uuidv4();

    // 1. Crear Orden
    await client.query(
      `INSERT INTO ${table("orders")} (id, "orderNumber", "userId", subtotal, tax, shipping, total, "shippingAddress", "paymentDetails", notes, status, "createdAt", "updatedAt") 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'PENDING', NOW(), NOW())`,
      [
        orderId, orderData.orderNumber, orderData.userId, orderData.subtotal, orderData.tax, 
        orderData.shipping, orderData.total, JSON.stringify(orderData.shippingAddress), 
        JSON.stringify(orderData.paymentDetails || null), 
        encryptData(orderData.notes || null)
      ]
    );

    // 2. Crear Ítems
    for (const item of itemsData) {
      await client.query(
        `INSERT INTO ${table("order_items")} (id, "orderId", "productId", "buildName", price, quantity, "createdAt") 
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [uuidv4(), orderId, item.productId || null, item.name || null, item.price, item.quantity]
      );
    }

    // 3. Crear Log Forense Atómico
    await client.query(
      `INSERT INTO ${table("audit_logs")} (id, action, entity, "entityId", "oldValue", "newValue", "userId", "userEmail", "ipAddress", "userAgent", error, status, "createdAt") 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW())`,
      [
        uuidv4(), "CREATE", "Order", orderId, null, 
        JSON.stringify({ id: orderId, orderNumber: orderData.orderNumber, total: orderData.total }),
        orderData.userId, auditLogData.userEmail || null, 
        auditLogData.ipAddress || "unknown", 
        auditLogData.userAgent || "unknown", 
        null, "SUCCESS"
      ]
    );

    return { id: orderId, orderNumber: orderData.orderNumber };
  });
}

// Stats
export async function getStats(): Promise<{
  products: number;
  orders: number;
  users: number;
  totalRevenue: number;
  pendingOrders: number;
}> {
  const [products, orders, users, revenue, pending] = await Promise.all([
    queryOne<{ count: string }>(`SELECT COUNT(*) as count FROM ${table("products")}`),
    queryOne<{ count: string }>(`SELECT COUNT(*) as count FROM ${table("orders")}`),
    queryOne<{ count: string }>(`SELECT COUNT(*) as count FROM ${table("users")} WHERE role = 'CLIENT'`),
    queryOne<{ sum: string }>(`SELECT COALESCE(SUM(total), 0) as sum FROM ${table("orders")} WHERE status IN ('PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED')`),
    queryOne<{ count: string }>(`SELECT COUNT(*) as count FROM ${table("orders")} WHERE status = 'PENDING'`),
  ]);

  return {
    products: parseInt(products?.count || "0"),
    orders: parseInt(orders?.count || "0"),
    users: parseInt(users?.count || "0"),
    totalRevenue: parseFloat(revenue?.sum || "0"),
    pendingOrders: parseInt(pending?.count || "0"),
  };
}

// Audit Logs
export async function createAuditLog(data: {
  action: string;
  entity: string;
  entityId?: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  userId?: string;
  userEmail?: string;
  ipAddress?: string;
  userAgent?: string;
  error?: string;
  status?: string;
}): Promise<void> {
  await execute(
    `INSERT INTO ${table("audit_logs")} (id, action, entity, "entityId", "oldValue", "newValue", "userId", "userEmail", "ipAddress", "userAgent", error, status, "createdAt") 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW())`,
    [
      uuidv4(),
      data.action,
      data.entity,
      data.entityId || null,
      data.oldValue ? JSON.stringify(data.oldValue) : null,
      data.newValue ? JSON.stringify(data.newValue) : null,
      data.userId || null,
      data.userEmail || null,
      data.ipAddress || "unknown",
      data.userAgent || "unknown",
      data.error || null,
      data.status || "SUCCESS",
    ]
  );
}

export async function getAuditLogs(limit = 100): Promise<AuditLog[]> {
  return query<AuditLog>(
    `SELECT * FROM ${table("audit_logs")} ORDER BY "createdAt" DESC LIMIT $1`,
    [limit]
  );
}

// PC Builds (Configurador Inteligente)
export async function validateBuildCompatibility(componentIds: string[]): Promise<{ isValid: boolean; error?: string }> {
  if (componentIds.length === 0) return { isValid: true };
  
  const placeholders = componentIds.map((_, i) => `$${i + 1}`).join(",");
  const components = await query<Component & { type: string }>(
    `SELECT c.*, cc.type 
     FROM ${table("components")} c 
     JOIN ${table("component_categories")} cc ON c."categoryId" = cc.id 
     WHERE c.id IN (${placeholders})`,
    componentIds
  );

  let cpuSocket = null;
  let moboSocket = null;
  let totalWattage = 0;
  let psuWattage = 0;

  for (const comp of components) {
    if (comp.type === 'CPU') cpuSocket = comp.socketType;
    if (comp.type === 'MOTHERBOARD') moboSocket = comp.socketType;
    if (comp.type === 'PSU') psuWattage = Number(comp.wattage || 0);
    
    // Sumar el consumo de cualquier componente que reporte requerir watts
    if (comp.wattage && comp.type !== 'PSU') {
      totalWattage += Number(comp.wattage || 0);
    }
  }

  // Regla 1: Validar Sockets (El microprocesador debe encajar en la placa base)
  if (cpuSocket && moboSocket && cpuSocket !== moboSocket) {
    return { 
      isValid: false, 
      error: `Incompatibilidad Estricta: El procesador requiere un socket ${cpuSocket}, pero la placa base elegida opera con un socket ${moboSocket}. No son compatibles físicamente.` 
    };
  }

  // Regla 2: Validar Tolerancia Eléctrica
  if (psuWattage > 0 && totalWattage > psuWattage) {
     return { 
       isValid: false, 
       error: `Riesgo Energético: Tus componentes seleccionados alcanzan un consumo máximo estimado de ${totalWattage}W. La fuente de poder elegida (PSU) solo aporta ${psuWattage}W. Tu PC se apagará súbitamente por sobrecarga.` 
     };
  }

  return { isValid: true };
}

import { v4 as uuidv4 } from "uuid";

export async function createPCBuild(data: {
  name: string;
  userId: string;
  totalPrice: number;
  componentIds: string[];
}): Promise<string> {
  return await withTransaction(async (client) => {
    const buildId = uuidv4();
    
    // 1. Insertar la build principal
    await client.query(
      `INSERT INTO ${table("pc_builds")} (id, name, "userId", "totalPrice", "createdAt", "updatedAt") 
       VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [buildId, data.name, data.userId, data.totalPrice]
    );
    
    // 2. Insertar los items de la build
    for (const componentId of data.componentIds) {
      await client.query(
        `INSERT INTO ${table("pc_build_items")} (id, "buildId", "componentId", "createdAt", "updatedAt") 
         VALUES ($1, $2, $3, NOW(), NOW())`,
        [uuidv4(), buildId, componentId]
      );
    }
    
    return buildId;
  });
}

export async function getPCBuildsByUserId(userId: string): Promise<unknown[]> {
  const builds = await query<{ id: string; name: string; totalPrice: number; createdAt: Date }>(
    `SELECT * FROM ${table("pc_builds")} WHERE "userId" = $1 ORDER BY "createdAt" DESC`,
    [userId]
  );
  return builds;
}

export async function getPCBuildById(buildId: string): Promise<unknown | null> {
  const build = await queryOne<{ id: string; name: string; "userId": string; totalPrice: number; createdAt: Date }>(
    `SELECT * FROM ${table("pc_builds")} WHERE id = $1`,
    [buildId]
  );
  
  if (!build) return null;
  
  const items = await query<{ componentId: string }>(
    `SELECT "componentId" FROM ${table("pc_build_items")} WHERE "buildId" = $1`,
    [buildId]
  );
  
  const componentIds = items.map(i => i.componentId);
  const components = componentIds.length > 0 ? await getComponentsByIds(componentIds) : [];
  
  const categories = await query<ComponentCategory>(`SELECT * FROM ${table("component_categories")}`);
  const categoryMap = new Map(categories.map(c => [c.id, c]));
  
  const componentsWithType = (components as Component[]).map(comp => ({
    ...comp,
    type: categoryMap.get(comp.categoryId)?.type || null,
  }));
  
  return {
    ...build,
    components: componentsWithType,
  };
}

export async function deletePCBuild(buildId: string, userId: string): Promise<boolean> {
  const result = await execute(
    `DELETE FROM ${table("pc_builds")} WHERE id = $1 AND "userId" = $2`,
    [buildId, userId]
  );
  return result !== null;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title: string | null;
  content: string | null;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  userName?: string;
}

export async function createReview(data: {
  productId: string;
  userId: string;
  rating: number;
  title?: string;
  content?: string;
}): Promise<string> {
  const result = await queryOne<{ id: string }>(
    `INSERT INTO ${table("reviews")} ("productId", "userId", rating, title, content, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
     RETURNING id`,
    [data.productId, data.userId, data.rating, data.title || null, data.content || null]
  );
  return result!.id;
}

export async function getReviewsByProductId(productId: string): Promise<Review[]> {
  return query<Review>(
    `SELECT r.*, u.name as "userName"
     FROM ${table("reviews")} r
     JOIN ${table("users")} u ON r."userId" = u.id
     WHERE r."productId" = $1
     ORDER BY r."createdAt" DESC`,
    [productId]
  );
}

export async function getAverageRating(productId: string): Promise<{ average: number; count: number }> {
  const result = await queryOne<{ average: string; count: string }>(
    `SELECT COALESCE(AVG(rating), 0) as average, COUNT(*) as count
     FROM ${table("reviews")}
     WHERE "productId" = $1`,
    [productId]
  );
  return {
    average: parseFloat(result?.average || "0"),
    count: parseInt(result?.count || "0"),
  };
}

export async function deleteReview(reviewId: string, userId: string): Promise<boolean> {
  const result = await execute(
    `DELETE FROM ${table("reviews")} WHERE id = $1 AND "userId" = $2`,
    [reviewId, userId]
  );
  return result !== null;
}

export async function hasUserReviewedProduct(productId: string, userId: string): Promise<boolean> {
  const result = await queryOne<{ exists: boolean }>(
    `SELECT EXISTS(SELECT 1 FROM ${table("reviews")} WHERE "productId" = $1 AND "userId" = $2) as exists`,
    [productId, userId]
  );
  return result?.exists || false;
}

// ---------------------------------------------------------
// RMA (Return Merchandise Authorization)
// ---------------------------------------------------------

export interface RmaRequest {
  id: string;
  orderId: string;
  userId: string;
  reason: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function createRmaRequestTransaction(data: {
  orderId: string;
  userId: string;
  reason: string;
  userEmail?: string | null;
}): Promise<string> {
  return withTransaction(async (client) => {
    // 1. Verificar si la orden pertenece al usuario y está entregada
    const orderResult = await client.query(
      `SELECT id, status, "orderNumber" FROM ${table("orders")} WHERE id = $1 AND "userId" = $2`,
      [data.orderId, data.userId]
    );

    if (orderResult.rows.length === 0) {
      throw new Error("Orden no encontrada o no pertenece al usuario.");
    }

    if (orderResult.rows[0].status !== 'DELIVERED') {
      throw new Error("Solo puedes devolver órdenes que ya hayan sido entregadas (DELIVERED).");
    }

    // 2. Crear solicitud de RMA
    const rmaResult = await client.query(
      `INSERT INTO ${table("rma_requests")} ("orderId", "userId", reason, status, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, 'PENDING', NOW(), NOW())
       RETURNING id`,
      [data.orderId, data.userId, data.reason]
    );

    const rmaId = rmaResult.rows[0].id;

    // 3. Crear Log Forense
    await client.query(
      `INSERT INTO ${table("audit_logs")} (action, entity, "entityId", "oldValue", "newValue", "userId", "userEmail", "ipAddress", "userAgent", error, status, "createdAt") 
       VALUES ($1, $2, $3, null, $4, $5, $6, 'unknown', 'unknown', null, 'SUCCESS', NOW())`,
      [
        "CREATE", "RMA", rmaId, 
        JSON.stringify({ orderId: data.orderId, reason: data.reason }),
        data.userId, data.userEmail || null
      ]
    );

    return rmaId;
  });
}

export async function getRmaRequestsByUserId(userId: string): Promise<RmaRequest[]> {
  return query<RmaRequest>(
    `SELECT * FROM ${table("rma_requests")} WHERE "userId" = $1 ORDER BY "createdAt" DESC`,
    [userId]
  );
}