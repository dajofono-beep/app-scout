import ExcelJS from "exceljs";
import { createClient } from "@/lib/supabase/server";
import { hoyArgentina } from "@/lib/avisos/hoy";
import { leerPagos } from "../consulta";

const ESTADOS = { pendiente: "Pendiente", acreditado: "Acreditado", cancelado: "Cancelado" };

// Excel con todos los pagos que da el filtro de la pantalla (no solo la
// página que se está viendo).
export async function GET(request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("No autenticado", { status: 401 });

  const { data: admin } = await supabase
    .from("administradores")
    .select("auth_user_id")
    .eq("auth_user_id", user.id)
    .maybeSingle();
  if (!admin) return new Response("No autorizado", { status: 403 });

  const params = request.nextUrl.searchParams;
  const { data: pagos, error } = await leerPagos(supabase, {
    miembro: params.get("miembro") ?? "",
    estado: params.get("estado") ?? "",
  });
  if (error) return new Response(error.message, { status: 500 });

  const workbook = new ExcelJS.Workbook();
  const hoja = workbook.addWorksheet("Pagos");
  hoja.columns = [
    { header: "Miembro", key: "miembro", width: 30 },
    { header: "Importe", key: "importe", width: 16, style: { numFmt: "#,##0.00" } },
    { header: "Fecha", key: "fecha", width: 14, style: { numFmt: "dd/mm/yyyy" } },
    { header: "Medio", key: "medio", width: 22 },
    { header: "Estado", key: "estado", width: 14 },
  ];
  const filaHeader = hoja.getRow(1);
  filaHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
  filaHeader.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4472C4" } };
  filaHeader.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
  hoja.views = [{ state: "frozen", ySplit: 1 }];

  for (const p of pagos ?? []) {
    const [anio, mes, dia] = String(p.fecha_pago).split("-").map(Number);
    hoja.addRow({
      miembro: `${p.miembros?.apellido ?? ""}, ${p.miembros?.nombre ?? ""}`,
      importe: Number(p.importe),
      fecha: new Date(Date.UTC(anio, mes - 1, dia)),
      medio: p.medio_pago || "",
      estado: ESTADOS[p.estado_efectivo] ?? p.estado_efectivo,
    });
  }
  if ((pagos ?? []).length > 0) {
    hoja.autoFilter = { from: "A1", to: { row: 1, column: 5 } };
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Pagos - ${hoyArgentina()}.xlsx"`,
    },
  });
}
