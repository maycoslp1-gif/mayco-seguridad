import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import NuevoEmpleadoForm from "@/components/NuevoEmpleadoForm";
import GruposManager from "@/components/GruposManager";
import EmpleadoFila from "@/components/EmpleadoFila";

export default async function EmpleadosPage() {
  const empleados = await db.query.users.findMany({
    where: eq(users.role, "empleado"),
    orderBy: (t, { desc }) => desc(t.createdAt),
    with: { enrollments: true },
  });

  const grupos = await db.query.groups.findMany({
    orderBy: (t, { asc }) => asc(t.name),
  });

  return (
    <div>
      <header className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl uppercase tracking-wide">Empleados</h1>
          <p className="text-sm text-[var(--muted)]">
            Administra las cuentas del personal de planta.
          </p>
        </div>
        <NuevoEmpleadoForm grupos={grupos} />
      </header>

      <GruposManager grupos={grupos} />

      <div className="bg-white border border-[var(--line)] rounded-xl overflow-hidden">
        <div className="hidden md:grid grid-cols-[1.3fr_0.9fr_0.9fr_0.7fr_0.7fr_auto] gap-3 px-4 py-2.5 text-[11px] uppercase tracking-wide text-[var(--muted)] font-semibold border-b border-[var(--line)]">
          <span>Nombre</span>
          <span>Área</span>
          <span>Grupo</span>
          <span>Cursos</span>
          <span>Estado</span>
          <span></span>
        </div>
        {empleados.length === 0 && (
          <p className="p-6 text-sm text-[var(--muted)]">Aún no hay empleados registrados.</p>
        )}
        {empleados.map((e) => {
          const completados = e.enrollments.filter((en) => en.status === "completado").length;
          return (
            <EmpleadoFila
              key={e.id}
              grupos={grupos}
              empleado={{
                id: e.id,
                name: e.name,
                email: e.email,
                area: e.area,
                puesto: e.puesto,
                activo: e.activo,
                groupId: e.groupId,
                completados,
                totalCursos: e.enrollments.length,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
