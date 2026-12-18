"use server";

// Server Actions do Adm. Regras (ver actions.test.ts):
// 1. A primeira linha de cada action e `await requireAdmin()` (getUser + isAdmin).
// 2. Todo argumento/FormData e validado aqui antes de chegar ao banco.
// 3. Usa so o cliente da sessao do usuario: o RLS (is_admin) continua sendo a ultima barreira.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/admin/auth";
import { isClubPath, isCursoCapaPath, isUploadPathFor, validatePhoto } from "@/lib/admin/upload";
import { CURSO_LIMITS } from "@/lib/cursos-types";
import { MARCA_FOTO_SLUGS, type MarcaFotoSlug } from "@/lib/club-fotos";
import {
  VIDEO_LIMITS,
  getBloco,
  isPosterPathFor,
  isVideoPathFor,
  validateVideoFile,
  type VideoFormato,
  type VideoMarca,
} from "@/lib/videos";
import {
  buildDestaqueUpdates,
  isUuid,
  parseLeadStatus,
  slugify,
  uniqueSlug,
  validateObraInput,
  validateRecursoInput,
} from "@/lib/admin/validation";

export type ActionResult =
  | { ok: true; id?: string }
  | { ok: false; error?: string; errors?: Record<string, string> };

const BUCKET = "obras";
const MAX_FOTOS = 300;
const MAX_DESTAQUES = 12;
const GENERIC = "Não foi possível salvar agora. Tente novamente.";
const fail = (error: string): ActionResult => ({ ok: false, error });

function revalidatePublic(slug?: string | null) {
  for (const p of ["/", "/catalogo", "/andamento", "/imoveis"]) revalidatePath(p);
  if (slug) revalidatePath(`/catalogo/${slug}`);
  revalidatePath("/admin/obras");
}

/** Remove arquivos enviados pelo Adm (so caminhos uploads/<obraId>/...); falha so e logada. */
async function removeUploads(supabase: SupabaseClient, obraId: string, paths: string[]) {
  const mine = paths.filter((p) => isUploadPathFor(obraId, p));
  if (!mine.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(mine);
  if (error) console.error(`[adm] falha ao apagar ${mine.length} arquivo(s) da obra ${obraId}`);
}

// ---------------------------------------------------------------------------
// Obras
// ---------------------------------------------------------------------------

/** Cria (sem `id`) ou atualiza (com `id`) uma obra. Ao criar, redireciona para a edicao. */
export async function saveObra(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" && idRaw !== "" ? idRaw : null;
  if (id !== null && !isUuid(id)) return fail("Obra inválida.");

  const v = validateObraInput(Object.fromEntries(formData.entries()));
  if (!v.ok) return { ok: false, errors: v.errors };
  const data = v.data;

  if (id) {
    const { data: row, error } = await supabase.from("obras").update(data).eq("id", id).select("id, slug").maybeSingle();
    if (error) {
      console.error("[adm] saveObra update falhou", error.code);
      return fail(GENERIC);
    }
    if (!row) return fail("Obra não encontrada.");
    revalidatePublic((row as { slug: string }).slug);
    return { ok: true, id };
  }

  // Criacao: slug unico derivado do titulo (so [a-z0-9-], entao seguro no LIKE).
  const base = slugify(data.titulo);
  const { data: taken } = await supabase.from("obras").select("slug").like("slug", `${base}%`).limit(1000);
  const { data: last } = await supabase.from("obras").select("ordem").order("ordem", { ascending: false }).limit(1).maybeSingle();
  const ordem = ((last as { ordem: number } | null)?.ordem ?? 0) + 1;
  let slug = uniqueSlug(base, ((taken ?? []) as { slug: string }[]).map((r) => r.slug));

  let created: { id: string } | null = null;
  for (let attempt = 0; attempt < 2 && !created; attempt++) {
    const { data: row, error } = await supabase.from("obras").insert({ ...data, slug, ordem }).select("id").single();
    if (!error) created = row as { id: string };
    else if (error.code === "23505" && attempt === 0) {
      // Corrida com outro cadastro do mesmo titulo: sufixo aleatorio.
      slug = uniqueSlug(`${base.slice(0, 70)}-${crypto.randomUUID().slice(0, 6)}`, []);
    } else {
      console.error("[adm] saveObra insert falhou", error.code);
      return fail(GENERIC);
    }
  }
  if (!created) return fail(GENERIC);
  revalidatePublic(slug);
  redirect(`/admin/obras/${created.id}?nova=1`);
}

export async function togglePublicado(id: string, publicado: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id) || typeof publicado !== "boolean") return fail("Dados inválidos.");
  const { data, error } = await supabase.from("obras").update({ publicado }).eq("id", id).select("slug").maybeSingle();
  if (error) return fail(GENERIC);
  if (!data) return fail("Obra não encontrada.");
  revalidatePublic((data as { slug: string }).slug);
  return { ok: true, id };
}

export async function deleteObra(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return fail("Obra inválida.");
  const { data: obra } = await supabase.from("obras").select("slug, obra_fotos(path)").eq("id", id).maybeSingle();
  if (!obra) return fail("Obra não encontrada.");
  const { error } = await supabase.from("obras").delete().eq("id", id);
  if (error) return fail("Não foi possível excluir agora. Tente novamente.");
  const o = obra as { slug: string; obra_fotos: { path: string }[] | null };
  await removeUploads(supabase, id, (o.obra_fotos ?? []).map((f) => f.path));
  revalidatePublic(o.slug);
  redirect("/admin/obras");
}

// ---------------------------------------------------------------------------
// Fotos (o arquivo sobe direto do navegador para o Storage com a sessao do admin;
// aqui so registramos a foto depois de conferir caminho, tipo e tamanho).
// ---------------------------------------------------------------------------

export async function addFoto(obraId: string, path: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(obraId) || typeof path !== "string" || !isUploadPathFor(obraId, path)) return fail("Foto inválida.");

  const { data: obra } = await supabase.from("obras").select("titulo, slug").eq("id", obraId).maybeSingle();
  if (!obra) return fail("Obra não encontrada.");
  const { titulo, slug } = obra as { titulo: string; slug: string };

  // Mesmo arquivo registrado duas vezes: apagar uma linha removeria o arquivo da outra.
  const { data: dup } = await supabase.from("obra_fotos").select("id").eq("path", path).maybeSingle();
  if (dup) return fail("Esta foto já foi adicionada.");

  // Confere o objeto no Storage (o bucket tambem limita tipo e tamanho).
  const folder = `uploads/${obraId}`;
  const name = path.slice(folder.length + 1);
  const { data: files, error: listError } = await supabase.storage.from(BUCKET).list(folder, { search: name, limit: 10 });
  const file = files?.find((f) => f.name === name);
  if (listError || !file) return fail("A foto não chegou ao servidor. Tente enviar de novo.");
  const meta = (file.metadata ?? {}) as { mimetype?: string; size?: number };
  const check = validatePhoto({ type: meta.mimetype ?? "", size: Number(meta.size) });
  if (!check.ok) {
    await removeUploads(supabase, obraId, [path]);
    return fail(check.error);
  }

  const { data: fotos } = await supabase.from("obra_fotos").select("ordem").eq("obra_id", obraId);
  const list = (fotos ?? []) as { ordem: number }[];
  if (list.length >= MAX_FOTOS) return fail(`Limite de ${MAX_FOTOS} fotos por obra.`);
  const ordem = list.reduce((m, f) => Math.max(m, f.ordem), 0) + 1;

  const { data: row, error } = await supabase
    .from("obra_fotos")
    .insert({ obra_id: obraId, path, ordem, alt: `${titulo}, foto ${ordem}`.slice(0, 300) })
    .select("id")
    .single();
  if (error || !row) {
    console.error("[adm] addFoto falhou", error?.code);
    return fail(GENERIC);
  }
  revalidatePublic(slug);
  revalidatePath(`/admin/obras/${obraId}`);
  return { ok: true, id: (row as { id: string }).id };
}

export async function deleteFoto(fotoId: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(fotoId)) return fail("Foto inválida.");
  const { data: foto } = await supabase.from("obra_fotos").select("obra_id, path, obras(slug)").eq("id", fotoId).maybeSingle();
  if (!foto) return fail("Foto não encontrada.");
  const f = foto as unknown as { obra_id: string; path: string; obras: { slug: string } | null };
  const { error } = await supabase.from("obra_fotos").delete().eq("id", fotoId);
  if (error) return fail("Não foi possível remover agora. Tente novamente.");
  await removeUploads(supabase, f.obra_id, [f.path]);
  revalidatePublic(f.obras?.slug);
  revalidatePath(`/admin/obras/${f.obra_id}`);
  return { ok: true };
}

/** `ids` = todas as fotos da obra na nova ordem. */
export async function reorderFotos(obraId: string, ids: string[]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(obraId) || !Array.isArray(ids) || ids.length > MAX_FOTOS || !ids.every(isUuid) || new Set(ids).size !== ids.length) {
    return fail("Ordem inválida.");
  }
  const { data: fotos } = await supabase.from("obra_fotos").select("id").eq("obra_id", obraId);
  const current = new Set(((fotos ?? []) as { id: string }[]).map((f) => f.id));
  if (current.size !== ids.length || !ids.every((id) => current.has(id))) return fail("A lista de fotos mudou. Recarregue a página.");
  const results = await Promise.all(
    ids.map((id, i) => supabase.from("obra_fotos").update({ ordem: i + 1 }).eq("id", id).eq("obra_id", obraId)),
  );
  if (results.some((r) => r.error)) return fail(GENERIC);
  const { data: obra } = await supabase.from("obras").select("slug").eq("id", obraId).maybeSingle();
  revalidatePublic((obra as { slug: string } | null)?.slug);
  revalidatePath(`/admin/obras/${obraId}`);
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Mensagens (leads)
// ---------------------------------------------------------------------------

export async function setLeadStatus(id: string, status: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const s = parseLeadStatus(status);
  if (!isUuid(id) || !s) return fail("Dados inválidos.");
  const { data, error } = await supabase.from("leads").update({ status: s }).eq("id", id).select("id").maybeSingle();
  if (error) return fail(GENERIC);
  if (!data) return fail("Mensagem não encontrada.");
  revalidatePath("/admin/mensagens");
  return { ok: true, id };
}

// ---------------------------------------------------------------------------
// Recursos internos
// ---------------------------------------------------------------------------

export async function saveRecurso(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" && idRaw !== "" ? idRaw : null;
  if (id !== null && !isUuid(id)) return fail("Recurso inválido.");
  const v = validateRecursoInput(Object.fromEntries(formData.entries()));
  if (!v.ok) return { ok: false, errors: v.errors };

  const q = id
    ? supabase.from("recursos_internos").update(v.data).eq("id", id).select("id").maybeSingle()
    : supabase.from("recursos_internos").insert(v.data).select("id").single();
  const { data, error } = await q;
  if (error) {
    console.error("[adm] saveRecurso falhou", error.code);
    return fail(GENERIC);
  }
  if (!data) return fail("Recurso não encontrado.");
  revalidatePath("/admin/recursos");
  return { ok: true, id: (data as { id: string }).id };
}

export async function deleteRecurso(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return fail("Recurso inválido.");
  const { error } = await supabase.from("recursos_internos").delete().eq("id", id);
  if (error) return fail("Não foi possível excluir agora. Tente novamente.");
  revalidatePath("/admin/recursos");
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Destaques da Home: `ids` em ordem; as demais obras deixam de ser destaque.
// ---------------------------------------------------------------------------

export async function saveDestaques(ids: string[]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const updates = Array.isArray(ids) && ids.length <= MAX_DESTAQUES && ids.every(isUuid) ? buildDestaqueUpdates(ids) : null;
  if (!updates) return fail("Seleção inválida.");

  // A ordem da Home fica em `destaque_ordem` (1..n); `ordem` (catalogo) nao e tocada.
  if (ids.length) {
    const { data: escolhidas, error: e0 } = await supabase.from("obras").select("id").in("id", ids);
    if (e0) return fail(GENERIC);
    if ((escolhidas ?? []).length !== ids.length) return fail("Alguma obra escolhida não existe mais. Recarregue a página.");
  }
  const { data: atuais, error: e1 } = await supabase.from("obras").select("id").eq("destaque", true);
  if (e1) return fail(GENERIC);
  const remover = ((atuais ?? []) as { id: string }[]).map((o) => o.id).filter((id) => !ids.includes(id));
  if (remover.length) {
    const { error } = await supabase.from("obras").update({ destaque: false, destaque_ordem: null }).in("id", remover);
    if (error) return fail(GENERIC);
  }
  const results = await Promise.all(
    updates.map((u) => supabase.from("obras").update({ destaque: true, destaque_ordem: u.destaque_ordem }).eq("id", u.id)),
  );
  if (results.some((r) => r.error)) return fail(GENERIC);
  revalidatePublic();
  revalidatePath("/admin/destaques");
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Fotos do CLUB (carrossel de /marcas/vdo-club). Mesmo bucket, prefixo club/.
// ---------------------------------------------------------------------------

const MAX_CLUB_FOTOS = 200;
const CLUB_ALT_MAX = 300;

const isMarcaFoto = (v: unknown): v is MarcaFotoSlug => typeof v === "string" && (MARCA_FOTO_SLUGS as readonly string[]).includes(v);

function revalidateClub() {
  for (const p of ["/marcas/vdo-club", "/marcas/vdo-hub", "/admin/club", "/admin/hub"]) revalidatePath(p);
}

async function removeClubFiles(supabase: SupabaseClient, paths: string[]) {
  const mine = paths.filter(isClubPath);
  if (!mine.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(mine);
  if (error) console.error(`[adm] falha ao apagar ${mine.length} arquivo(s) do CLUB`);
}

/** Registra uma foto ja enviada ao Storage (club/<uuid>.<ext>), conferindo tipo e tamanho. */
export async function addClubFoto(path: string, marca: MarcaFotoSlug = "club"): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isClubPath(path) || !isMarcaFoto(marca)) return fail("Foto inválida.");

  const { data: dup } = await supabase.from("club_fotos").select("id").eq("path", path).maybeSingle();
  if (dup) return fail("Esta foto já foi adicionada.");

  const name = path.slice("club/".length);
  const { data: files, error: listError } = await supabase.storage.from(BUCKET).list("club", { search: name, limit: 10 });
  const file = files?.find((f) => f.name === name);
  if (listError || !file) return fail("A foto não chegou ao servidor. Tente enviar de novo.");
  const meta = (file.metadata ?? {}) as { mimetype?: string; size?: number };
  const check = validatePhoto({ type: meta.mimetype ?? "", size: Number(meta.size) });
  if (!check.ok) {
    await removeClubFiles(supabase, [path]);
    return fail(check.error);
  }

  const { data: fotos } = await supabase.from("club_fotos").select("ordem").eq("marca", marca);
  const list = (fotos ?? []) as { ordem: number }[];
  if (list.length >= MAX_CLUB_FOTOS) {
    await removeClubFiles(supabase, [path]);
    return fail(`Limite de ${MAX_CLUB_FOTOS} fotos.`);
  }
  const ordem = list.reduce((m, f) => Math.max(m, f.ordem), 0) + 1;
  const { data: row, error } = await supabase.from("club_fotos").insert({ path, marca, ordem, alt: null, publicado: true }).select("id").single();
  if (error || !row) {
    console.error("[adm] addClubFoto falhou", error?.code);
    return fail(GENERIC);
  }
  revalidateClub();
  return { ok: true, id: (row as { id: string }).id };
}

/** Texto alternativo / legenda da foto (vazio = usa o texto padrao no site). */
export async function updateClubFotoAlt(id: string, alt: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id) || typeof alt !== "string") return fail("Dados inválidos.");
  const text = alt.trim().replace(/\s+/g, " ");
  if (text.length > CLUB_ALT_MAX) return fail(`O texto pode ter no máximo ${CLUB_ALT_MAX} caracteres.`);
  const { data, error } = await supabase.from("club_fotos").update({ alt: text || null }).eq("id", id).select("id").maybeSingle();
  if (error) return fail(GENERIC);
  if (!data) return fail("Foto não encontrada.");
  revalidateClub();
  return { ok: true, id };
}

export async function toggleClubFoto(id: string, publicado: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id) || typeof publicado !== "boolean") return fail("Dados inválidos.");
  const { data, error } = await supabase.from("club_fotos").update({ publicado }).eq("id", id).select("id").maybeSingle();
  if (error) return fail(GENERIC);
  if (!data) return fail("Foto não encontrada.");
  revalidateClub();
  return { ok: true, id };
}

/** `ids` = todas as fotos da marca (CLUB ou HUB) na nova ordem. */
export async function reorderClubFotos(ids: string[], marca: MarcaFotoSlug = "club"): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isMarcaFoto(marca) || !Array.isArray(ids) || ids.length > MAX_CLUB_FOTOS || !ids.every(isUuid) || new Set(ids).size !== ids.length) {
    return fail("Ordem inválida.");
  }
  const { data: fotos } = await supabase.from("club_fotos").select("id").eq("marca", marca);
  const current = new Set(((fotos ?? []) as { id: string }[]).map((f) => f.id));
  if (current.size !== ids.length || !ids.every((id) => current.has(id))) return fail("A lista de fotos mudou. Recarregue a página.");
  const results = await Promise.all(ids.map((id, i) => supabase.from("club_fotos").update({ ordem: i + 1 }).eq("id", id)));
  if (results.some((r) => r.error)) return fail(GENERIC);
  revalidateClub();
  return { ok: true };
}

/** Apaga a foto e o arquivo no Storage. */
export async function deleteClubFoto(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return fail("Foto inválida.");
  const { data: foto } = await supabase.from("club_fotos").select("path").eq("id", id).maybeSingle();
  if (!foto) return fail("Foto não encontrada.");
  const { error } = await supabase.from("club_fotos").delete().eq("id", id);
  if (error) return fail("Não foi possível remover agora. Tente novamente.");
  await removeClubFiles(supabase, [(foto as { path: string }).path]);
  revalidateClub();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Videos das marcas (bucket "videos", limite de 50 MB). O arquivo sobe direto do navegador;
// aqui conferimos caminho, tipo e tamanho no Storage antes de registrar.
// ---------------------------------------------------------------------------

const VIDEO_BUCKET = "videos";
const MAX_VIDEOS = 200;

function revalidateVideos(marca?: string) {
  revalidatePath("/admin/videos");
  if (marca) revalidatePath(`/marcas/${marca}`);
}

async function removeVideoFiles(supabase: SupabaseClient, paths: (string | null)[]) {
  const list = paths.filter((p): p is string => Boolean(p));
  if (!list.length) return;
  const { error } = await supabase.storage.from(VIDEO_BUCKET).remove(list);
  if (error) console.error(`[adm] falha ao apagar ${list.length} arquivo(s) de video`);
}

async function storageMeta(supabase: SupabaseClient, path: string) {
  const i = path.lastIndexOf("/");
  const folder = path.slice(0, i);
  const name = path.slice(i + 1);
  const { data: files, error } = await supabase.storage.from(VIDEO_BUCKET).list(folder, { search: name, limit: 10 });
  const file = files?.find((f) => f.name === name);
  if (error || !file) return null;
  const meta = (file.metadata ?? {}) as { mimetype?: string; size?: number };
  return { type: meta.mimetype ?? "", size: Number(meta.size) };
}

export type AddVideoInput = {
  marca: VideoMarca;
  bloco: string;
  titulo: string;
  descricao?: string;
  formato: VideoFormato;
  path: string;
  posterPath?: string | null;
};

export async function addMarcaVideo(input: AddVideoInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const i = (input ?? {}) as Partial<AddVideoInput>;
  const bloco = typeof i.bloco === "string" ? getBloco(i.bloco) : undefined;
  const titulo = typeof i.titulo === "string" ? i.titulo.trim().replace(/\s+/g, " ") : "";
  const descricao = typeof i.descricao === "string" ? i.descricao.trim() : "";
  if (!bloco || bloco.marca !== i.marca) return fail("Bloco inválido.");
  if (i.formato !== "vertical" && i.formato !== "horizontal") return fail("Formato inválido.");
  if (!bloco.formatos.includes(i.formato)) return fail("Este bloco não aceita esse formato de vídeo.");
  if (!titulo || titulo.length > VIDEO_LIMITS.titulo) return fail("Informe um título (até 200 caracteres).");
  if (descricao.length > VIDEO_LIMITS.descricao) return fail("A descrição pode ter no máximo 1000 caracteres.");
  if (!isVideoPathFor(bloco.marca, i.path)) return fail("Vídeo inválido.");
  const path = i.path;
  let poster: string | null = null;
  if (i.posterPath != null) {
    if (!isPosterPathFor(bloco.marca, i.posterPath)) return fail("Capa inválida.");
    poster = i.posterPath;
  }

  const { data: dup } = await supabase.from("marca_videos").select("id").eq("path", path).maybeSingle();
  if (dup) return fail("Este vídeo já foi adicionado.");

  const meta = await storageMeta(supabase, path);
  if (!meta) return fail("O vídeo não chegou ao servidor. Tente enviar de novo.");
  const check = validateVideoFile(meta);
  if (!check.ok) {
    await removeVideoFiles(supabase, [path, poster]);
    return fail(check.error);
  }
  // Capa e opcional: se nao chegou, publica sem ela (o player usa o primeiro quadro).
  if (poster && !(await storageMeta(supabase, poster))) poster = null;

  const { data: rows } = await supabase.from("marca_videos").select("ordem").eq("marca", bloco.marca).eq("bloco", bloco.bloco);
  const list = (rows ?? []) as { ordem: number }[];
  if (list.length >= MAX_VIDEOS) {
    await removeVideoFiles(supabase, [path, poster]);
    return fail(`Limite de ${MAX_VIDEOS} vídeos por bloco.`);
  }
  const ordem = list.reduce((m, r) => Math.max(m, r.ordem), 0) + 1;
  const { data: row, error } = await supabase
    .from("marca_videos")
    .insert({ marca: bloco.marca, bloco: bloco.bloco, titulo, descricao: descricao || null, formato: i.formato, path, poster_path: poster, ordem, publicado: true })
    .select("id")
    .single();
  if (error || !row) {
    console.error("[adm] addMarcaVideo falhou", error?.code);
    return fail(GENERIC);
  }
  revalidateVideos(bloco.marca);
  return { ok: true, id: (row as { id: string }).id };
}

export async function updateMarcaVideo(id: string, titulo: string, descricao: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id) || typeof titulo !== "string" || typeof descricao !== "string") return fail("Dados inválidos.");
  const t = titulo.trim().replace(/\s+/g, " ");
  const d = descricao.trim();
  if (!t || t.length > VIDEO_LIMITS.titulo) return fail("Informe um título (até 200 caracteres).");
  if (d.length > VIDEO_LIMITS.descricao) return fail("A descrição pode ter no máximo 1000 caracteres.");
  const { data, error } = await supabase.from("marca_videos").update({ titulo: t, descricao: d || null }).eq("id", id).select("marca").maybeSingle();
  if (error) return fail(GENERIC);
  if (!data) return fail("Vídeo não encontrado.");
  revalidateVideos((data as { marca: string }).marca);
  return { ok: true, id };
}

export async function toggleMarcaVideo(id: string, publicado: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id) || typeof publicado !== "boolean") return fail("Dados inválidos.");
  const { data, error } = await supabase.from("marca_videos").update({ publicado }).eq("id", id).select("marca").maybeSingle();
  if (error) return fail(GENERIC);
  if (!data) return fail("Vídeo não encontrado.");
  revalidateVideos((data as { marca: string }).marca);
  return { ok: true, id };
}

/** `ids` = todos os videos do bloco na nova ordem. */
export async function reorderMarcaVideos(bloco: string, ids: string[]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const b = typeof bloco === "string" ? getBloco(bloco) : undefined;
  if (!b || !Array.isArray(ids) || ids.length > MAX_VIDEOS || !ids.every(isUuid) || new Set(ids).size !== ids.length) {
    return fail("Ordem inválida.");
  }
  const { data: rows } = await supabase.from("marca_videos").select("id").eq("bloco", b.bloco);
  const current = new Set(((rows ?? []) as { id: string }[]).map((r) => r.id));
  if (current.size !== ids.length || !ids.every((id) => current.has(id))) return fail("A lista de vídeos mudou. Recarregue a página.");
  const results = await Promise.all(ids.map((id, n) => supabase.from("marca_videos").update({ ordem: n + 1 }).eq("id", id).eq("bloco", b.bloco)));
  if (results.some((r) => r.error)) return fail(GENERIC);
  revalidateVideos(b.marca);
  return { ok: true };
}

/** Apaga o registro e os arquivos (video e capa) do Storage. */
export async function deleteMarcaVideo(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return fail("Vídeo inválido.");
  const { data: v } = await supabase.from("marca_videos").select("marca, path, poster_path").eq("id", id).maybeSingle();
  if (!v) return fail("Vídeo não encontrado.");
  const row = v as { marca: string; path: string; poster_path: string | null };
  const { error } = await supabase.from("marca_videos").delete().eq("id", id);
  if (error) return fail("Não foi possível excluir agora. Tente novamente.");
  await removeVideoFiles(supabase, [row.path, row.poster_path]);
  revalidateVideos(row.marca);
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Cursos da Viver de Obra Educacao. A capa sobe direto do navegador para o Storage
// (cursos/<uuid>.<ext> no bucket "obras"); aqui conferimos caminho, tipo e tamanho.
// ---------------------------------------------------------------------------

const MAX_CURSOS = 100;

function revalidateCursos(slug?: string) {
  revalidatePath("/marcas/viver-de-obra-educacao");
  revalidatePath("/admin/cursos");
  if (slug) revalidatePath(`/marcas/viver-de-obra-educacao/cursos/${slug}`);
}

async function removeCursoCapa(supabase: SupabaseClient, path: string | null) {
  if (!path || !isCursoCapaPath(path)) return;
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) console.error("[adm] falha ao apagar capa de curso");
}

export type SaveCursoInput = {
  id?: string | null;
  nome: string;
  descricao: string;
  detalhes: string;
  capaPath: string | null;
  publicado: boolean;
};

/** Cria (sem `id`) ou atualiza (com `id`) um curso. O slug nasce do nome e nao muda nas edicoes. */
export async function saveCurso(input: SaveCursoInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const i = (input ?? {}) as Partial<SaveCursoInput>;
  const id = typeof i.id === "string" && i.id !== "" ? i.id : null;
  if (id !== null && !isUuid(id)) return fail("Curso inválido.");
  const nome = typeof i.nome === "string" ? i.nome.trim().replace(/\s+/g, " ") : "";
  const descricao = typeof i.descricao === "string" ? i.descricao.trim() : "";
  const detalhes = typeof i.detalhes === "string" ? i.detalhes.trim() : "";
  const errors: Record<string, string> = {};
  if (!nome) errors.nome = "Informe o nome do curso.";
  else if (nome.length > CURSO_LIMITS.nome) errors.nome = `O nome pode ter no máximo ${CURSO_LIMITS.nome} caracteres.`;
  if (descricao.length > CURSO_LIMITS.descricao) errors.descricao = `A descrição pode ter no máximo ${CURSO_LIMITS.descricao} caracteres.`;
  if (detalhes.length > CURSO_LIMITS.detalhes) errors.detalhes = `O texto pode ter no máximo ${CURSO_LIMITS.detalhes} caracteres.`;
  if (typeof i.publicado !== "boolean") errors.publicado = "Valor inválido.";
  const capa = i.capaPath ?? null;
  if (capa !== null && !isCursoCapaPath(capa)) errors.capa = "Capa inválida.";
  if (Object.keys(errors).length) return { ok: false, errors };

  // Capa nova: confere o arquivo no Storage (tipo e tamanho).
  let capaAnterior: string | null = null;
  if (id) {
    const { data: atual } = await supabase.from("cursos").select("capa_path").eq("id", id).maybeSingle();
    if (!atual) return fail("Curso não encontrado.");
    capaAnterior = (atual as { capa_path: string | null }).capa_path;
  }
  if (capa && capa !== capaAnterior) {
    const name = capa.slice("cursos/".length);
    const { data: files, error: listError } = await supabase.storage.from(BUCKET).list("cursos", { search: name, limit: 10 });
    const file = files?.find((f) => f.name === name);
    if (listError || !file) return fail("A capa não chegou ao servidor. Tente enviar de novo.");
    const meta = (file.metadata ?? {}) as { mimetype?: string; size?: number };
    const check = validatePhoto({ type: meta.mimetype ?? "", size: Number(meta.size) });
    if (!check.ok) {
      await removeCursoCapa(supabase, capa);
      return fail(check.error);
    }
  }

  if (id) {
    const { data: row, error } = await supabase
      .from("cursos")
      .update({ nome, descricao, detalhes, capa_path: capa, publicado: i.publicado })
      .eq("id", id)
      .select("slug")
      .maybeSingle();
    if (error) {
      console.error("[adm] saveCurso update falhou", error.code);
      return fail(GENERIC);
    }
    if (!row) return fail("Curso não encontrado.");
    if (capaAnterior && capaAnterior !== capa) await removeCursoCapa(supabase, capaAnterior);
    revalidateCursos((row as { slug: string }).slug);
    return { ok: true, id };
  }

  const base = slugify(nome);
  const { data: taken } = await supabase.from("cursos").select("slug, ordem").like("slug", `${base}%`).limit(1000);
  const { data: all } = await supabase.from("cursos").select("ordem");
  const list = (all ?? []) as { ordem: number }[];
  if (list.length >= MAX_CURSOS) return fail(`Limite de ${MAX_CURSOS} cursos.`);
  const ordem = list.reduce((m, r) => Math.max(m, r.ordem), 0) + 1;
  let slug = uniqueSlug(base, ((taken ?? []) as { slug: string }[]).map((r) => r.slug));
  for (let attempt = 0; attempt < 2; attempt++) {
    const { data: row, error } = await supabase
      .from("cursos")
      .insert({ slug, nome, descricao, detalhes, capa_path: capa, publicado: i.publicado, ordem })
      .select("id")
      .single();
    if (!error && row) {
      revalidateCursos(slug);
      return { ok: true, id: (row as { id: string }).id };
    }
    if (error?.code === "23505" && attempt === 0) {
      slug = uniqueSlug(`${base.slice(0, 70)}-${crypto.randomUUID().slice(0, 6)}`, []);
      continue;
    }
    console.error("[adm] saveCurso insert falhou", error?.code);
    return fail(GENERIC);
  }
  return fail(GENERIC);
}

export async function toggleCurso(id: string, publicado: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id) || typeof publicado !== "boolean") return fail("Dados inválidos.");
  const { data, error } = await supabase.from("cursos").update({ publicado }).eq("id", id).select("slug").maybeSingle();
  if (error) return fail(GENERIC);
  if (!data) return fail("Curso não encontrado.");
  revalidateCursos((data as { slug: string }).slug);
  return { ok: true, id };
}

/** `ids` = todos os cursos na nova ordem. */
export async function reorderCursos(ids: string[]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!Array.isArray(ids) || ids.length > MAX_CURSOS || !ids.every(isUuid) || new Set(ids).size !== ids.length) return fail("Ordem inválida.");
  const { data: rows } = await supabase.from("cursos").select("id");
  const current = new Set(((rows ?? []) as { id: string }[]).map((r) => r.id));
  if (current.size !== ids.length || !ids.every((id) => current.has(id))) return fail("A lista de cursos mudou. Recarregue a página.");
  const results = await Promise.all(ids.map((id, n) => supabase.from("cursos").update({ ordem: n + 1 }).eq("id", id)));
  if (results.some((r) => r.error)) return fail(GENERIC);
  revalidateCursos();
  return { ok: true };
}

/** Apaga o curso e a capa no Storage. */
export async function deleteCurso(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return fail("Curso inválido.");
  const { data: c } = await supabase.from("cursos").select("slug, capa_path").eq("id", id).maybeSingle();
  if (!c) return fail("Curso não encontrado.");
  const row = c as { slug: string; capa_path: string | null };
  const { error } = await supabase.from("cursos").delete().eq("id", id);
  if (error) return fail("Não foi possível excluir agora. Tente novamente.");
  await removeCursoCapa(supabase, row.capa_path);
  revalidateCursos(row.slug);
  return { ok: true };
}
