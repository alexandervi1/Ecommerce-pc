import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { query, table } from "@/lib/db";
import { createAuditLog } from "@/lib/repositories";

export async function POST(request: Request) {
  try {
    const session = await auth();

    // Solo ADMIN o AUDITOR pueden despachar envíos
    if (!session?.user?.id || (session.user.role !== "ADMIN" && session.user.role !== "AUDITOR")) {
      return NextResponse.json({ error: "No autorizado. Requieres permisos elevados." }, { status: 403 });
    }

    const { orderId, trackingNumber, carrier } = await request.json();

    if (!orderId || !trackingNumber || !carrier) {
      return NextResponse.json({ error: "orderId, trackingNumber, y carrier son campos requeridos" }, { status: 400 });
    }

    // Actualizar tabla orders inyectando la información Logística y moviendo a estado SHIPPED
    const updateQuery = `
      UPDATE ${table("orders")} 
      SET "trackingNumber" = $1, "carrier" = $2, "status" = 'SHIPPED', "updatedAt" = NOW() 
      WHERE id = $3 
      RETURNING id, "orderNumber"
    `;

    const result = await query(updateQuery, [trackingNumber, carrier, orderId]);

    if (result.length === 0) {
      return NextResponse.json({ error: "No se encontró el ID de orden provisto." }, { status: 404 });
    }

    // Trazabilidad Forense
    await createAuditLog({
      action: "UPDATE_TRACKING",
      entity: "Order",
      entityId: orderId,
      newValue: { trackingNumber, carrier, status: "SHIPPED" },
      userId: session.user.id,
      userEmail: session.user.email,
      status: "SUCCESS"
    });

    return NextResponse.json({ 
        success: true, 
        message: `Orden ${result[0].orderNumber} despachada vía ${carrier} con éxito. Tracking inyectado.`
    }, { status: 200 });

  } catch (error) {
    console.error("Error asignando logística (tracking):", error);
    return NextResponse.json({ error: "Fallo transaccional al actualizar Courier" }, { status: 500 });
  }
}
