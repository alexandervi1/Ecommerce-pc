import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { getUserByEmail, createUser, createAuditLog } from "@/lib/repositories";
import { getClientIP, getUserAgent } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "La contraseña debe tener al menos 6 caracteres" }, { status: 400 });
    }

    const existingUser = await getUserByEmail(email);

    if (existingUser) {
      return NextResponse.json(
        { error: "Este email ya está registrado" },
        { status: 400 }
      );
    }

    const hashedPassword = await hash(password, 12);
    const userId = await createUser({ name, email, password: hashedPassword });

    const ipAddress = getClientIP(request);
    const userAgent = getUserAgent(request);

    await createAuditLog({
      action: "CREATE",
      entity: "User",
      entityId: userId,
      newValue: { id: userId, email, name },
      userId,
      userEmail: email,
      ipAddress,
      userAgent,
      status: "SUCCESS",
    });

    return NextResponse.json(
      { message: "Usuario creado exitosamente", userId },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    await createAuditLog({
      action: "REGISTER",
      entity: "User",
      error: error instanceof Error ? error.message : "Unknown error",
      status: "ERROR",
    });
    return NextResponse.json(
      { error: "Error al crear el usuario" },
      { status: 500 }
    );
  }
}
