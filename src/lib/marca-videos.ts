import { unstable_rethrow } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import type { MarcaVideo, VideoMarca } from "@/lib/videos";

/** Videos publicados de uma marca, na ordem do Adm. Sem Supabase (build, testes) ou em erro, devolve vazio. */
export async function listMarcaVideos(marca: VideoMarca): Promise<MarcaVideo[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return [];
  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("marca_videos")
      .select("id, marca, bloco, titulo, descricao, formato, path, poster_path, ordem, publicado, created_at")
      .eq("marca", marca)
      .eq("publicado", true)
      .order("ordem", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) {
      console.error("[videos] listMarcaVideos failed", error.code);
      return [];
    }
    return (data ?? []) as MarcaVideo[];
  } catch (e) {
    unstable_rethrow(e);
    console.error("[videos] listMarcaVideos failed", e);
    return [];
  }
}
