"use client";

import { useState, useTransition, useRef } from "react";
import {
  importarEmpleadosDesdeExcel,
  type ResultadoImportacion,
} from "@/lib/actions/admin";

export default function CargaMasivaEmpleados() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [resultado, setResultado] = useState<ResultadoImportacion | null>(null);
  const [errorGeneral, setErrorGeneral] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorGeneral("");
    setResultado(null);
    startTransition(async () => {
      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await importarEmpleadosDesdeExcel(fd);
        setResultado(res);
      } catch (err) {
        setErrorGeneral(
          err instanceof Error ? err.message : "Error al procesar el archivo."
        );
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    });
  };

  const cerrar = () => {
    setOpen(false);
    setResultado(null);
    setErrorGeneral("");
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-md border border-[var(--navy)] text-[var(--navy)] text-sm font-medium px-4 py-2.5"
      >
        Carga masiva (Excel)
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end md:items-center justify-center z-50">
      <div className="bg-white w-full md:max-w-lg rounded-t-2xl md:rounded-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg uppercase tracking-wide">
            Carga masiva de empleados
          </h2>
          <button onClick={cerrar} className="text-[var(--muted)] text-sm">
            ✕
          </button>
        </div>

        {!resultado && (
          <>
            <p className="text-sm text-[var(--muted)]">
              Sube un archivo de Excel (.xlsx) con tus empleados. La primera fila
              debe tener los encabezados de columna.
            </p>

            <a
              href="/templates/plantilla-empleados.xlsx"
              download
              className="inline-block text-sm text-[var(--navy)] font-medium underline underline-offset-2"
            >
              ⬇ Descargar plantilla de ejemplo
            </a>

            <div className="bg-[var(--bg)] rounded-lg p-3 text-xs text-[var(--muted)] space-y-1">
              <p className="font-medium text-[var(--ink)]">Columnas esperadas:</p>
              <p>
                <span className="font-mono">Nombre</span> y{" "}
                <span className="font-mono">Numero_Nomina</span> y{" "}
                <span className="font-mono">Contraseña</span> son obligatorias.
              </p>
              <p>
                <span className="font-mono">Area</span>,{" "}
                <span className="font-mono">Puesto</span> y{" "}
                <span className="font-mono">Grupo</span> son opcionales (si el
                grupo no existe, se crea automáticamente).
              </p>
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFile}
                disabled={isPending}
                className="w-full text-sm rounded-md border border-[var(--line)] px-3 py-2 file:mr-3 file:rounded-md file:border-0 file:bg-[var(--bg)] file:px-3 file:py-1.5 file:text-xs disabled:opacity-60"
              />
              {isPending && (
                <p className="text-xs text-[var(--muted)] mt-2">
                  Procesando archivo, esto puede tardar un momento...
                </p>
              )}
              {errorGeneral && (
                <p className="text-xs text-[var(--danger)] mt-2">{errorGeneral}</p>
              )}
            </div>
          </>
        )}

        {resultado && (
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="flex-1 bg-[var(--success-bg)] rounded-lg p-3 text-center">
                <div className="text-2xl font-display text-[var(--success)]">
                  {resultado.creados}
                </div>
                <div className="text-xs text-[var(--success)]">Creados</div>
              </div>
              <div className="flex-1 bg-[var(--danger-bg)] rounded-lg p-3 text-center">
                <div className="text-2xl font-display text-[var(--danger)]">
                  {resultado.errores.length}
                </div>
                <div className="text-xs text-[var(--danger)]">Con errores</div>
              </div>
            </div>

            {resultado.gruposCreados.length > 0 && (
              <p className="text-xs text-[var(--muted)]">
                Grupos nuevos creados automáticamente:{" "}
                <span className="font-medium">
                  {resultado.gruposCreados.join(", ")}
                </span>
              </p>
            )}

            {resultado.errores.length > 0 && (
              <div className="border border-[var(--line)] rounded-lg max-h-48 overflow-y-auto">
                {resultado.errores.map((e, i) => (
                  <div
                    key={i}
                    className="text-xs px-3 py-2 border-b last:border-0 border-[var(--line)]"
                  >
                    <span className="font-mono text-[var(--muted)]">
                      Fila {e.fila}:
                    </span>{" "}
                    {e.motivo}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setResultado(null)}
                className="flex-1 rounded-md border border-[var(--line)] py-2 text-sm"
              >
                Subir otro archivo
              </button>
              <button
                onClick={cerrar}
                className="flex-1 rounded-md bg-[var(--orange)] text-white py-2 text-sm font-medium"
              >
                Listo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
