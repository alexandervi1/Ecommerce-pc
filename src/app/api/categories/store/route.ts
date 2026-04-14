import { NextResponse } from "next/server";
import { query, table } from "@/lib/db";

export async function GET() {
  try {
    const categories = await query(
      `SELECT id, name FROM ${table("categories")} WHERE "isActive" = true ORDER BY name`
    );
    return NextResponse.json(categories);
  } catch (error) {
    console.error("Error fetching store categories:", error);
    return NextResponse.json({ error: "Error al obtener categorías de tienda" }, { status: 500 });
  }
}
