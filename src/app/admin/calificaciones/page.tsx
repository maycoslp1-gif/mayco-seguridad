import { db } from "@/db";
import CalificacionesPorCurso from "@/components/CalificacionesPorCurso";

export default async function CalificacionesPage() {
  const cursos = await db.query.courses.findMany({
    orderBy: (t, { desc }) => desc(t.createdAt),
  });

  const intentos = await db.query.examAttempts.findMany({
    orderBy: (t, { desc }) => desc(t.takenAt),
    with: { user: true },
  });

  const grupos = cursos.map((curso) => ({
    courseId: curso.id,
    courseTitle: curso.title,
    courseCategory: curso.category,
    coverColor: curso.coverColor,
    intentos: intentos
      .filter((i) => i.courseId === curso.id)
      .map((i) => ({
        id: i.id,
        score: i.score,
        passed: i.passed,
        takenAt: i.takenAt,
        user: { name: i.user.name },
      })),
  }));

  // Cursos con al menos un examen presentado van primero, para que lo más
  // relevante se vea de inmediato.
  grupos.sort((a, b) => b.intentos.length - a.intentos.length);

  const totalIntentos = intentos.length;

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-2xl uppercase tracking-wide">Calificaciones</h1>
        <p className="text-sm text-[var(--muted)]">
          Historial de exámenes, separado por curso.
        </p>
      </header>

      {totalIntentos === 0 ? (
        <div className="bg-white border border-dashed border-[var(--line)] rounded-xl p-8 text-center">
          <p className="text-sm text-[var(--muted)]">
            Aún no hay exámenes presentados por ningún empleado.
          </p>
        </div>
      ) : (
        <CalificacionesPorCurso grupos={grupos} />
      )}
    </div>
  );
}
