import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createRmaRequestTransaction, getRmaRequestsByUserId } from "@/lib/repositories";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const rmaRequests = await getRmaRequestsByUserId(session.user.id);
    return NextResponse.json(rmaRequests);
  } catch (error) {
    console.error("Error fetching RMA requests:", error);
    return NextResponse.json({ error: "Error al obtener solicitudes de devolución" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { orderId, reason } = body;

    if (!orderId || !reason || reason.trim().length < 10) {
      return NextResponse.json(
        { error: "El ID de orden y una razón válida (mínimo 10 caracteres) son obligatorios." },
        { status: 400 }
      );
    }

    const rmaId = await createRmaRequestTransaction({
      orderId,
      reason,
      userId: session.user.id,
      userEmail: session.user.email
    });

    return NextResponse.json({ id: rmaId, status: "PENDING" }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating RMA request:", error);
    // Errores de negocio (e.g. Orden no está entregada)
    if (error.message && error.message.includes("Solo puedes devolver")) {
        return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Error interno al procesar la devolución" }, { status: 500 });
  }
}
