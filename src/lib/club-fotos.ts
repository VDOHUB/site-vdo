import { unstable_rethrow } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";

export type MarcaFotoSlug = "club" | "hub";
export const MARCA_FOTO_SLUGS: readonly MarcaFotoSlug[] = ["club", "hub"];

export type ClubFoto = {
  id: string;
  marca?: MarcaFotoSlug;
  path: string;
  alt: string | null;
  ordem: number;
  publicado: boolean;
  created_at: string;
};

export const CLUB_ALT_PADRAO = "Foto de oficina do VDO CLUB";
export const ALT_PADRAO: Record<MarcaFotoSlug, string> = { club: CLUB_ALT_PADRAO, hub: "Foto do espaço do VDO HUB" };

/** Fotos publicadas de uma marca (CLUB ou HUB), na ordem do Adm. Sem Supabase (build, testes) ou em erro, devolve vazio. */
export async function listClubFotos(marca: MarcaFotoSlug = "club"): Promise<ClubFoto[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return [];
  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("club_fotos")
      .select("id, marca, path, alt, ordem, publicado, created_at")
      .eq("marca", marca)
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
