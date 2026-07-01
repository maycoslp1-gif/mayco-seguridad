"use client";

import { useState, useTransition } from "react";
import { asignarCursoAEmpleados, asignarCursoAGrupo } from "@/lib/actions/admin";

type Empleado = { id: string; name: string; area: string | null; groupId: string | null };
type Grupo = { id: string; name: string };

export default function AsignarEmpleados({
  courseId,
  empleados,
  asignadosIds,
  grupos,
}: {
  courseId: string;
  empleados: Empleado[];
  asignadosIds: string[];
  grupos: Grupo[];
}) {
  const [seleccion, setSeleccion] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useState("");

  const disponibles = empleados.filter((e) => !asignadosIds.includes(e.id));

  const toggle = (id: string) => {
    setSeleccion((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAsignar = () => {
    startTransition(async () => {
      await asignarCursoAEmpleados(courseId, seleccion);
      setSeleccion([]);
      setDone("Curso asignado correctamente.");
      setTimeout(() => setDone(""), 2500);
    });
  };

  const handleAsignarGrupo = (groupId: string, groupName: string) => {
    startTransition(async () => {
      const cantidad = await asignarCursoAGrupo(courseId, groupId);
      setDone(`Curso asignado a ${cantidad} empleado(s) del grupo "${groupName}".`);
      setTimeout(() => setDone(""), 3000);
    });
  };

  return (
    <div className="space-y-4">
      {grupos.length > 0 && (
        <div>
          <p className="text-xs font-medium text-[var(--muted)] mb-1.5">
            Asignar a un grupo completo
          </p>
          <div className="flex flex-wrap gap-2">
            {grupos.map((g) => (
              <button
                key={g.id}
                onClick={() => handleAsignarGrupo(g.id, g.name)}
                disabled={isPending}
                className="text-xs rounded-full px-3 py-1.5 border border-[var(--navy)] text-[var(--navy)] disabled:opacity-40"
              >
                {g.name} →
              </button>
            ))}
          </div>
        </div>
      )}

      {disponibles.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          Todos los empleados activos ya tienen este curso asignado.
        </p>
      ) : (
        <div>
          <p className="text-xs font-medium text-[var(--muted)] mb-1.5">
            O selecciona empleados individuales
          </p>
          <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
            {disponibles.map((e) => (
              <button
                key={e.id}
                onClick={() => toggle(e.id)}
                className={`text-xs rounded-full px-3 py-1.5 border ${
                  seleccion.includes(e.id)
                    ? "bg-[var(--orange)] text-white border-[var(--orange)]"
                    : "border-[var(--line)] text-[var(--muted)]"
                }`}
              >
                {e.name}
                {e.area ? ` · ${e.area}` : ""}
              </button>
            ))}
          </div>
          <button
            onClick={handleAsignar}
            disabled={seleccion.length === 0 || isPending}
            className="mt-2 rounded-md bg-[var(--navy)] text-white text-sm font-medium px-4 py-2 disabled:opacity-40"
          >
            {isPending ? "Asignando..." : `Asignar a ${seleccion.length || ""} empleado(s)`}
          </button>
        </div>
      )}

      {done && <p className="text-xs text-[var(--success)]">{done}</p>}
    </div>
  );
}
