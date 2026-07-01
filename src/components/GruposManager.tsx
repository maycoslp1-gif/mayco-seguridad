"use client";

import { useState, useTransition } from "react";
import { crearGrupo, eliminarGrupo } from "@/lib/actions/admin";

type Grupo = { id: string; name: string; description: string };

export default function GruposManager({ grupos }: { grupos: Grupo[] }) {
  const [isPending, startTransition] = useTransition();
  const [showForm, setShowForm] = useState(false);
  const [nombre, setNombre] = useState("");

  const handleCrear = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await crearGrupo({ name: nombre });
      setNombre("");
      setShowForm(false);
    });
  };

  const handleEliminar = (id: string, nombre: string) => {
    if (
      !confirm(
        `¿Eliminar el grupo "${nombre}"? Los empleados no se borran, solo se quedan sin grupo asignado.`
      )
    )
      return;
    startTransition(async () => {
      await eliminarGrupo(id);
    });
  };

  return (
    <div className="bg-white border border-[var(--line)] rounded-xl p-4 mb-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-base uppercase tracking-wide">Grupos</h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="text-xs text-[var(--orange)] font-medium hover:underline"
          >
            + Nuevo grupo
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCrear} className="flex gap-2 mb-3">
          <input
            required
            autoFocus
            placeholder="Ej. Turno Noche, Línea 2..."
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="flex-1 rounded-md border border-[var(--line)] px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            disabled={isPending}
            className="rounded-md bg-[var(--navy)] text-white text-xs font-medium px-3 disabled:opacity-60"
          >
            Crear
          </button>
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="rounded-md border border-[var(--line)] text-xs px-3"
          >
            Cancelar
          </button>
        </form>
      )}

      {grupos.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">
          Todavía no tienes grupos. Créalos para organizar empleados por turno,
          línea, área, etc., y asignarles cursos a todos a la vez.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {grupos.map((g) => (
            <span
              key={g.id}
              className="flex items-center gap-1.5 text-xs bg-[var(--bg)] rounded-full pl-3 pr-1.5 py-1"
            >
              {g.name}
              <button
                onClick={() => handleEliminar(g.id, g.name)}
                disabled={isPending}
                title="Eliminar grupo"
                className="text-[var(--muted)] hover:text-[var(--danger)] w-4 h-4 flex items-center justify-center"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
