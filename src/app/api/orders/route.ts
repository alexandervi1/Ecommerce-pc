import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getOrdersByUserId, createAuditLog, createCompleteOrderTransaction } from "@/lib/repositories";
import { getClientIP, getUserAgent } from "@/lib/audit";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const orders = await getOrdersByUserId(session.user.id);
    return NextResponse.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json({ error: "Error al obtener pedidos" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { shippingAddress, notes, items } = body;

    if (!shippingAddress || !items || items.length === 0) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
    }

    const subtotal = items.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + item.price * item.quantity,
      0
    );

    const tax = Math.round(subtotal * 0.15);
    const shipping = subtotal > 500 ? 0 : 50;
    const total = subtotal + tax + shipping;

    const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const ipAddress = getClientIP(request);
    const userAgent = getUserAgent(request);

    // Ejecuta toda la inserción (Pedido, Ítems y Logs) dentro de una Transacción ACID
    const { id: orderId } = await createCompleteOrderTransaction(
      {
        orderNumber,
        userId: session.user.id,
        subtotal,
        tax,
        shipping,
        total,
        shippingAddress,
        notes,
      },
      items,
      { 
        userEmail: session.user.email,
        ipAddress,
        userAgent
      }
    );

    return NextResponse.json({ id: orderId, orderNumber }, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    
    // Log de error con IP si es posible
    const ipAddress = request ? getClientIP(request) : 'unknown';

    await createAuditLog({
      action: "CREATE_ORDER",
      entity: "Order",
      error: error instanceof Error ? error.message : "Unknown error",
      status: "ERROR",
      ipAddress
    });
    return NextResponse.json({ error: "Error al crear el pedido" }, { status: 500 });
  }
}
