import { Suspense } from "react";
import { CursosManager } from "@/components/admin/CursosManager";
import { getAdmin } from "@/lib/admin/session";
import type { Curso } from "@/lib/cursos-types";

export const metadata = { title: "Cursos" };

async function Manager() {
  const { supabase } = await getAdmin();
  const { data, error } = await supabase
    .from("cursos")
    .select("id, slug, nome, descricao, detalhes, capa_path, ordem, publicado, created_at")
    .order("ordem", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    return (
      <p className="form-error" role="alert">
        Não foi possível carregar os cursos agora. Confirme que a migração 0010 foi aplicada no Supabase.
      </p>
    );
  }
  return <CursosManager cursos={(data ?? []) as Curso[]} />;
}

export default function Page() {
  return (
    <>
      <div className="pane-head">
        <h1>Cursos</h1>
      </div>
      <p className="muted-text">
        Cursos da Viver de Obra Educação. Cada curso aparece como um card (capa, nome e descrição) na página da marca e tem uma página própria com mais
        informações e o contato para adquirir. Sem cursos publicados, a seção não aparece no site.
      </p>
      <Suspense fallback={<p role="status" className="muted-text">Carregando…</p>}>
        <Manager />
      </Suspense>
    </>
  );
}
