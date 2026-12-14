import { unstable_rethrow } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";

export type ClubFoto = {
  id: string;
  path: string;
  alt: string | null;
  ordem: number;
  publicado: boolean;
  created_at: string;
};

export const CLUB_ALT_PADRAO = "Foto de oficina do VDO CLUB";

/** Fotos publicadas do CLUB, na ordem do Adm. Sem Supabase (build, testes) ou em erro, devolve vazio. */
export async function listClubFotos(): Promise<ClubFoto[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return [];
  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("club_fotos")
      .select("id, path, alt, ordem, publicado, created_at")
      .eq("publicado", true)
      .order("ordem", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) {
      console.error("[club] listClubFotos failed", error.code);
      return [];
    }
    return (data ?? []) as ClubFoto[];
  } catch (e) {
    unstable_rethrow(e);
    console.error("[club] listClubFotos failed", e);
    return [];
  }
}
