import { unstable_rethrow } from "next/navigation";
import type { Curso } from "@/lib/cursos-types";
import { createServerClient } from "@/lib/supabase/server";

export { CURSO_LIMITS, CURSOS_MARCA } from "@/lib/cursos-types";
export type { Curso } from "@/lib/cursos-types";

const COLS = "id, slug, nome, descricao, detalhes, capa_path, ordem, publicado, created_at";
const hasSupabase = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

/** Cursos publicados, na ordem do Adm. Sem Supabase ou em erro, devolve vazio. */
export async function listCursos(): Promise<Curso[]> {
  if (!hasSupabase()) return [];
  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("cursos")
      .select(COLS)
      .eq("publicado", true)
      .order("ordem", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) {
      console.error("[cursos] listCursos failed", error.code);
      return [];
    }
    return (data ?? []) as Curso[];
  } catch (e) {
    unstable_rethrow(e);
    console.error("[cursos] listCursos failed", e);
    return [];
  }
}

export async function getCurso(slug: string): Promise<Curso | null> {
  if (!hasSupabase() || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase.from("cursos").select(COLS).eq("slug", slug).eq("publicado", true).maybeSingle();
    if (error) {
      console.error("[cursos] getCurso failed", error.code);
      return null;
    }
    return (data as Curso | null) ?? null;
  } catch (e) {
    unstable_rethrow(e);
    console.error("[cursos] getCurso failed", e);
    return null;
  }
}
