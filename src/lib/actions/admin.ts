"use server";

import { db } from "@/db";
import { courses, modules, questions, options, enrollments, users, groups } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import * as XLSX from "xlsx";
import bcrypt from "bcryptjs";

async function requireAdmin() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    throw new Error("No autorizado");
  }
  return session;
}

export async function crearCurso(data: {
  title: string;
  description: string;
  category: string;
  coverColor: string;
  passingScore: number;
}) {
  const session = await requireAdmin();
  const [curso] = await db
    .insert(courses)
    .values({
      ...data,
      createdById: session.user.id,
    })
    .returning();
  revalidatePath("/admin/cursos");
  return curso;
}

export async function actualizarCurso(
  id: string,
  data: Partial<{
    title: string;
    description: string;
    category: string;
    coverColor: string;
    passingScore: number;
    published: boolean;
  }>
) {
  await requireAdmin();
  await db
    .update(courses)
    .set({ ...data, updatedAt: sql`(current_timestamp)` })
    .where(eq(courses.id, id));
  revalidatePath("/admin/cursos");
  revalidatePath(`/admin/cursos/${id}`);
}

export async function eliminarCurso(id: string) {
  await requireAdmin();
  await db.delete(courses).where(eq(courses.id, id));
  revalidatePath("/admin/cursos");
}

export async function agregarModulo(data: {
  courseId: string;
  title: string;
  type: "texto" | "video" | "pdf" | "imagen";
  content: string;
}) {
  await requireAdmin();
  const existentes = await db
    .select({ id: modules.id })
    .from(modules)
    .where(eq(modules.courseId, data.courseId));
  const [mod] = await db
    .insert(modules)
    .values({ ...data, order: existentes.length + 1 })
    .returning();
  revalidatePath(`/admin/cursos/${data.courseId}`);
  return mod;
}

export async function eliminarModulo(id: string, courseId: string) {
  await requireAdmin();
  await db.delete(modules).where(eq(modules.id, id));
  revalidatePath(`/admin/cursos/${courseId}`);
}

export async function agregarPregunta(data: {
  courseId: string;
  prompt: string;
  type: "opcion_unica" | "verdadero_falso";
  opciones: { text: string; isCorrect: boolean }[];
}) {
  await requireAdmin();
  const existentes = await db
    .select({ id: questions.id })
    .from(questions)
    .where(eq(questions.courseId, data.courseId));

  const [pregunta] = await db
    .insert(questions)
    .values({
      courseId: data.courseId,
      prompt: data.prompt,
      type: data.type,
      order: existentes.length + 1,
    })
    .returning();

  await db.insert(options).values(
    data.opciones.map((op, i) => ({
      questionId: pregunta.id,
      text: op.text,
      isCorrect: op.isCorrect,
      order: i + 1,
    }))
  );

  revalidatePath(`/admin/cursos/${data.courseId}/examen`);
  return pregunta;
}

export async function eliminarPregunta(id: string, courseId: string) {
  await requireAdmin();
  await db.delete(questions).where(eq(questions.id, id));
  revalidatePath(`/admin/cursos/${courseId}/examen`);
}

export async function asignarCursoAEmpleados(courseId: string, userIds: string[]) {
  await requireAdmin();
  for (const userId of userIds) {
    const ya = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(sql`${enrollments.courseId} = ${courseId} AND ${enrollments.userId} = ${userId}`)
      .limit(1);
    if (ya.length === 0) {
      await db.insert(enrollments).values({ courseId, userId });
    }
  }
  revalidatePath(`/admin/cursos/${courseId}`);
}

export async function crearEmpleado(data: {
  name: string;
  employeeNumber: string;
  password: string;
  email?: string;
  area?: string;
  puesto?: string;
  groupId?: string | null;
}) {
  await requireAdmin();
  const passwordHash = await bcrypt.hash(data.password, 10);

  const numExistente = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.employeeNumber, data.employeeNumber.trim()))
    .limit(1);
  if (numExistente.length > 0) {
    throw new Error("Ya existe un empleado con ese número de nómina.");
  }

  const [empleado] = await db
    .insert(users)
    .values({
      name: data.name,
      employeeNumber: data.employeeNumber.trim(),
      email: data.email?.trim() ? data.email.toLowerCase().trim() : null,
      passwordHash,
      role: "empleado",
      area: data.area,
      puesto: data.puesto,
      groupId: data.groupId || null,
    })
    .returning();
  revalidatePath("/admin/empleados");
  return empleado;
}

export async function desactivarEmpleado(id: string, activo: boolean) {
  await requireAdmin();
  await db.update(users).set({ activo }).where(eq(users.id, id));
  revalidatePath("/admin/empleados");
}

export async function eliminarEmpleado(id: string) {
  await requireAdmin();
  // Borra primero lo que depende del empleado (por si la base de datos no
  // tiene activadas las llaves foráneas en cascada), y al final al empleado.
  await db.delete(enrollments).where(eq(enrollments.userId, id));
  await db.delete(users).where(eq(users.id, id));
  revalidatePath("/admin/empleados");
}

export async function actualizarGrupoDeEmpleado(userId: string, groupId: string | null) {
  await requireAdmin();
  await db.update(users).set({ groupId }).where(eq(users.id, userId));
  revalidatePath("/admin/empleados");
}

// ---------- Grupos ----------

export async function crearGrupo(data: { name: string; description?: string }) {
  await requireAdmin();
  const [grupo] = await db
    .insert(groups)
    .values({ name: data.name, description: data.description || "" })
    .returning();
  revalidatePath("/admin/empleados");
  return grupo;
}

export async function eliminarGrupo(id: string) {
  await requireAdmin();
  // Los empleados del grupo no se borran, solo quedan sin grupo.
  await db.update(users).set({ groupId: null }).where(eq(users.groupId, id));
  await db.delete(groups).where(eq(groups.id, id));
  revalidatePath("/admin/empleados");
}

export async function asignarCursoAGrupo(courseId: string, groupId: string) {
  await requireAdmin();
  const empleadosDelGrupo = await db
    .select({ id: users.id })
    .from(users)
    .where(sql`${users.groupId} = ${groupId} AND ${users.role} = 'empleado'`);

  for (const emp of empleadosDelGrupo) {
    const ya = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(sql`${enrollments.courseId} = ${courseId} AND ${enrollments.userId} = ${emp.id}`)
      .limit(1);
    if (ya.length === 0) {
      await db.insert(enrollments).values({ courseId, userId: emp.id });
    }
  }
  revalidatePath(`/admin/cursos/${courseId}`);
  return empleadosDelGrupo.length;
}

// ---------- Carga masiva de empleados desde Excel ----------

function normalizarEncabezado(h: string): string {
  return h
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quita acentos
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

// Distintos nombres de columna aceptados (el admin no tiene que usar
// exactamente el nombre de la plantilla, se reconocen variantes comunes).
const MAPEO_COLUMNAS: Record<string, string> = {
  nombre: "name",
  nombre_completo: "name",
  numero_de_nomina: "employeeNumber",
  numero_nomina: "employeeNumber",
  no_nomina: "employeeNumber",
  no_de_nomina: "employeeNumber",
  nomina: "employeeNumber",
  numero_empleado: "employeeNumber",
  contrasena: "password",
  password: "password",
  contrasena_temporal: "password",
  area: "area",
  puesto: "puesto",
  grupo: "groupName",
  correo: "email",
  email: "email",
  correo_electronico: "email",
};

type FilaImportada = {
  fila: number;
  name?: string;
  employeeNumber?: string;
  password?: string;
  area?: string;
  puesto?: string;
  groupName?: string;
  email?: string;
};

export type ResultadoImportacion = {
  totalFilas: number;
  creados: number;
  errores: { fila: number; motivo: string }[];
  gruposCreados: string[];
};

export async function importarEmpleadosDesdeExcel(
  formData: FormData
): Promise<ResultadoImportacion> {
  await requireAdmin();

  const file = formData.get("file") as File | null;
  if (!file) {
    throw new Error("No se recibió ningún archivo.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const primeraHoja = workbook.Sheets[workbook.SheetNames[0]];
  const filasCrudas: Record<string, unknown>[] = XLSX.utils.sheet_to_json(primeraHoja, {
    defval: "",
  });

  const filas: FilaImportada[] = filasCrudas.map((fila, idx) => {
    const normalizada: FilaImportada = { fila: idx + 2 }; // +2: encabezado + base 1
    for (const [key, value] of Object.entries(fila)) {
      const campo = MAPEO_COLUMNAS[normalizarEncabezado(key)];
      if (campo) {
        (normalizada as Record<string, unknown>)[campo] = String(value ?? "").trim();
      }
    }
    return normalizada;
  });

  const errores: { fila: number; motivo: string }[] = [];
  const gruposCreados: string[] = [];
  const gruposCache = new Map<string, string>(); // nombre en minúsculas -> id

  const gruposExistentes = await db.select().from(groups);
  for (const g of gruposExistentes) {
    gruposCache.set(g.name.toLowerCase(), g.id);
  }

  const numerosVistos = new Set<string>();
  let creados = 0;

  for (const fila of filas) {
    // Ignora filas completamente vacías
    if (!fila.name && !fila.employeeNumber && !fila.password) continue;

    if (!fila.name) {
      errores.push({ fila: fila.fila, motivo: "Falta el nombre" });
      continue;
    }
    if (!fila.employeeNumber) {
      errores.push({ fila: fila.fila, motivo: "Falta el número de nómina" });
      continue;
    }
    if (!fila.password) {
      errores.push({ fila: fila.fila, motivo: "Falta la contraseña" });
      continue;
    }

    if (numerosVistos.has(fila.employeeNumber)) {
      errores.push({
        fila: fila.fila,
        motivo: `Número de nómina "${fila.employeeNumber}" repetido en el archivo`,
      });
      continue;
    }

    const yaExiste = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.employeeNumber, fila.employeeNumber))
      .limit(1);
    if (yaExiste.length > 0) {
      errores.push({
        fila: fila.fila,
        motivo: `Ya existe un empleado con número de nómina "${fila.employeeNumber}"`,
      });
      continue;
    }

    let groupId: string | null = null;
    if (fila.groupName) {
      const key = fila.groupName.toLowerCase();
      if (gruposCache.has(key)) {
        groupId = gruposCache.get(key)!;
      } else {
        const [nuevoGrupo] = await db
          .insert(groups)
          .values({ name: fila.groupName })
          .returning();
        gruposCache.set(key, nuevoGrupo.id);
        gruposCreados.push(nuevoGrupo.name);
        groupId = nuevoGrupo.id;
      }
    }

    try {
      const passwordHash = await bcrypt.hash(fila.password, 10);
      await db.insert(users).values({
        name: fila.name,
        employeeNumber: fila.employeeNumber,
        email: fila.email || null,
        passwordHash,
        role: "empleado",
        area: fila.area || null,
        puesto: fila.puesto || null,
        groupId,
      });
      numerosVistos.add(fila.employeeNumber);
      creados++;
    } catch (err) {
      errores.push({
        fila: fila.fila,
        motivo: err instanceof Error ? err.message : "Error desconocido al guardar",
      });
    }
  }

  revalidatePath("/admin/empleados");

  return {
    totalFilas: filas.length,
    creados,
    errores,
    gruposCreados,
  };
}
