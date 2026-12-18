import { Suspense } from "react";
import { VideosManager } from "@/components/admin/VideosManager";
import { getAdmin } from "@/lib/admin/session";
import type { MarcaVideo } from "@/lib/videos";

export const metadata = { title: "Vídeos" };

async function Manager() {
  const { supabase } = await getAdmin();
  const { data, error } = await supabase
    .from("marca_videos")
    .select("id, marca, bloco, titulo, descricao, formato, path, poster_path, ordem, publicado, created_at")
    .order("ordem", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    return (
      <p className="form-error" role="alert">
        Não foi possível carregar os vídeos agora. Confirme que a migração 0009 foi aplicada no Supabase.
      </p>
    );
  }
  return <VideosManager videos={(data ?? []) as MarcaVideo[]} />;
}

export default function Page() {
  return (
    <>
      <div className="pane-head">
        <h1>Vídeos</h1>
      </div>
      <p className="muted-text">
        Vídeos das páginas VDO HUB, VDO CLUB, VDO Incorporadora e Viver de Obra Educação. Escolha o bloco da página, dê um título e envie o arquivo
        (MP4, WebM ou MOV, <strong>até 50 MB</strong>: exporte clipes curtos). Sem vídeos publicados, o bloco não aparece no site.
      </p>
      <Suspense fallback={<p role="status" className="muted-text">Carregando…</p>}>
        <Manager />
      </Suspense>
    </>
  );
}
