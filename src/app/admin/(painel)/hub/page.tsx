import { Suspense } from "react";
import { ClubFotosManager } from "@/components/admin/ClubFotosManager";
import { getAdmin } from "@/lib/admin/session";
import type { ClubFoto } from "@/lib/club-fotos";

export const metadata = { title: "Fotos do HUB" };

async function Manager() {
  const { supabase } = await getAdmin();
  const { data, error } = await supabase
    .from("club_fotos")
    .select("id, marca, path, alt, ordem, publicado, created_at")
    .eq("marca", "hub")
    .order("ordem", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    return (
      <p className="form-error" role="alert">
        Não foi possível carregar as fotos agora. Confirme que as migrações 0006 e 0008 foram aplicadas no Supabase.
      </p>
    );
  }
  return <ClubFotosManager marca="hub" fotos={(data ?? []) as ClubFoto[]} />;
}

export default function Page() {
  return (
    <>
      <div className="pane-head">
        <h1>Fotos do HUB</h1>
      </div>
      <p className="muted-text">
        Fotos do espaço que aparecem no carrossel “Conheça nossa estrutura” da página do VDO HUB. Envie várias de uma vez, escreva uma legenda
        (também usada como texto alternativo), ajuste a ordem e oculte o que não quiser mostrar. Sem fotos publicadas, a seção não aparece no site.
      </p>
      <Suspense fallback={<p role="status" className="muted-text">Carregando…</p>}>
        <Manager />
      </Suspense>
    </>
  );
}
