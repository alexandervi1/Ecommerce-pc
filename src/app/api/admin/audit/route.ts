import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { query, table } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "AUDITOR")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const [auditLogs, errorLogs, loginHistory] = await Promise.all([
      query(
        `SELECT * FROM ${table("audit_logs")} ORDER BY "createdAt" DESC LIMIT 50`
      ),
      query(
        `SELECT * FROM ${table("error_logs")} ORDER BY timestamp DESC LIMIT 50`
      ),
      query(
        `SELECT * FROM ${table("login_history")} ORDER BY timestamp DESC LIMIT 50`
      )
    ]);

    return NextResponse.json({
      auditLogs,
      errorLogs,
      loginHistory
    });
  } catch (error) {
    console.error("Error fetching audit logs:", error);
    return NextResponse.json({ error: "Error al obtener logs" }, { status: 500 });
  }
}
