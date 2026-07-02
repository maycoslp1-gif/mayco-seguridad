"use client";

import { useState, useTransition } from "react";
import {
  desactivarEmpleado,
  eliminarEmpleado,
  actualizarGrupoDeEmpleado,
} from "@/lib/actions/admin";

type Grupo = { id: string; name: string };
type Empleado = {
  id: string;
  name: string;
  employeeNumber: string | null;
  area: string | null;
  puesto: string | null;
  activo: boolean;
  groupId: string | null;
  completados: number;
  totalCursos: number;
};

export default function EmpleadoFila({
  empleado,
  grupos,
}: {
  empleado: Empleado;
  grupos: Grupo[];
}) {
  const [isPending, startTransition] = useTransition();
  const [confirmando, setConfirmando] = useState(false);

  const handleEliminar = () => {
    startTransition(async () => {
      await eliminarEmpleado(empleado.id);
    });
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-[1.1fr_0.7fr_0.8fr_0.8fr_0.6fr_0.7fr_auto] gap-2 md:gap-3 px-4 py-3 border-b last:border-0 border-[var(--line)] items-center text-sm">
      <div>
        <div className="font-medium">{empleado.name}</div>
        <div className="text-xs text-[var(--muted)] md:hidden">
          Nómina: {empleado.employeeNumber || "—"}
        </div>
      </div>

      <span className="hidden md:inline text-[var(--muted)] font-mono text-xs">
        {empleado.employeeNumber || "—"}
      </span>

      <span className="hidden md:inline text-[var(--muted)]">{empleado.area || "—"}</span>

      <select
        defaultValue={empleado.groupId || ""}
        onChange={(e) =>
          startTransition(() => actualizarGrupoDeEmpleado(empleado.id, e.target.value || null))
        }
        disabled={isPending}
        className="hidden md:block text-xs rounded-md border border-[var(--line)] px-2 py-1 bg-white"
      >
        <option value="">Sin grupo</option>
        {grupos.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </select>

      <span className="font-mono text-xs text-[var(--muted)]">
        {empleado.completados}/{empleado.totalCursos}
      </span>

      <button
        onClick={() => startTransition(() => desactivarEmpleado(empleado.id, !empleado.activo))}
        disabled={isPending}
        className={`text-[10px] font-mono uppercase rounded-full px-2.5 py-1 w-fit ${
          empleado.activo
            ? "bg-[var(--success-bg)] text-[var(--success)]"
            : "bg-[var(--danger-bg)] text-[var(--danger)]"
        }`}
      >
        {empleado.activo ? "Activo" : "Inactivo"}
      </button>

      {confirmando ? (
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleEliminar}
            disabled={isPending}
            className="text-[10px] font-medium bg-[var(--danger)] text-white rounded px-2 py-1"
          >
            Confirmar
          </button>
          <button
            onClick={() => setConfirmando(false)}
            className="text-[10px] text-[var(--muted)] px-1"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirmando(true)}
          title="Eliminar empleado"
          className="text-[var(--muted)] hover:text-[var(--danger)] text-xs justify-self-end md:justify-self-auto"
        >
          🗑
        </button>
      )}
    </div>
  );
}
