"use client";

import { useState } from "react";

type Intento = {
  id: string;
  score: number;
  passed: boolean;
  takenAt: string;
  user: { name: string };
};

type GrupoCurso = {
  courseId: string;
  courseTitle: string;
  courseCategory: string;
  coverColor: string;
  intentos: Intento[];
};

export default function CalificacionesPorCurso({ grupos }: { grupos: GrupoCurso[] }) {
  const [abiertos, setAbiertos] = useState<Set<string>>(
    () => new Set(grupos.slice(0, 1).map((g) => g.courseId)) // el primero abierto por default
  );

  const toggle = (id: string) => {
    setAbiertos((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {grupos.map((g) => {
        const total = g.intentos.length;
        const aprobados = g.intentos.filter((i) => i.passed).length;
        const promedio =
          total > 0 ? Math.round(g.intentos.reduce((s, i) => s + i.score, 0) / total) : 0;
        const abierto = abiertos.has(g.courseId);

        return (
          <div
            key={g.courseId}
            className="bg-white border border-[var(--line)] rounded-xl overflow-hidden"
          >
            <button
              onClick={() => toggle(g.courseId)}
              className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-2 h-8 rounded-full shrink-0"
                  style={{ background: g.coverColor }}
                />
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--muted)]">
                    {g.courseCategory}
                  </div>
                  <div className="font-display text-base leading-tight truncate">
                    {g.courseTitle}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="hidden sm:flex items-center gap-4 text-xs font-mono text-[var(--muted)]">
                  <span>
                    <span className="text-[var(--ink)] font-semibold">{total}</span> exámenes
                  </span>
                  <span>
                    <span className="text-[var(--success)] font-semibold">{aprobados}</span>{" "}
                    aprobados
                  </span>
                  <span>
                    prom. <span className="text-[var(--ink)] font-semibold">{promedio}%</span>
                  </span>
                </div>
                <span
                  className={`text-[var(--muted)] transition-transform ${abierto ? "rotate-180" : ""}`}
                >
                  ▾
                </span>
              </div>
            </button>

            {/* resumen compacto en móvil */}
            <div className="sm:hidden flex items-center gap-3 px-4 pb-3 text-xs font-mono text-[var(--muted)]">
              <span>{total} exámenes</span>
              <span className="text-[var(--success)]">{aprobados} aprobados</span>
              <span>prom. {promedio}%</span>
            </div>

            {abierto && (
              <div className="border-t border-[var(--line)]">
                {total === 0 ? (
                  <p className="p-4 text-sm text-[var(--muted)]">
                    Nadie ha presentado el examen de este curso todavía.
                  </p>
                ) : (
                  <>
                    <div className="hidden md:grid grid-cols-[1.5fr_0.7fr_0.7fr_1fr] gap-3 px-4 py-2 text-[11px] uppercase tracking-wide text-[var(--muted)] font-semibold bg-[var(--bg)]">
                      <span>Empleado</span>
                      <span>Calificación</span>
                      <span>Resultado</span>
                      <span>Fecha</span>
                    </div>
                    {g.intentos.map((a) => (
                      <div
                        key={a.id}
                        className="grid grid-cols-2 md:grid-cols-[1.5fr_0.7fr_0.7fr_1fr] gap-2 md:gap-3 px-4 py-3 border-b last:border-0 border-[var(--line)] items-center text-sm"
                      >
                        <span className="font-medium">{a.user.name}</span>
                        <span className="font-mono font-semibold">{a.score}%</span>
                        <span
                          className={`text-[10px] uppercase tracking-wide rounded-full px-2 py-0.5 w-fit ${
                            a.passed
                              ? "bg-[var(--success-bg)] text-[var(--success)]"
                              : "bg-[var(--danger-bg)] text-[var(--danger)]"
                          }`}
                        >
                          {a.passed ? "Aprobado" : "No aprobado"}
                        </span>
                        <span className="text-xs text-[var(--muted)] font-mono">
                          {new Date(a.takenAt + "Z").toLocaleString("es-MX", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
