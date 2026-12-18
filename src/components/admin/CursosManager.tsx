"use client";

import Image from "next/image";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { deleteCurso, reorderCursos, saveCurso, toggleCurso } from "@/lib/admin/actions";
import { prepareImage } from "@/lib/admin/resize";
import { cursoCapaPath } from "@/lib/admin/upload";
import { CURSO_LIMITS, type Curso } from "@/lib/cursos-types";
import { photoUrl } from "@/lib/photo";
import { createBrowserClient } from "@/lib/supabase/client";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

function CursoForm({ curso, onDone }: { curso?: Curso; onDone?: () => void }) {
  const [nome, setNome] = useState(curso?.nome ?? "");
  const [descricao, setDescricao] = useState(curso?.descricao ?? "");
  const [detalhes, setDetalhes] = useState(curso?.detalhes ?? "");
  const [publicado, setPublicado] = useState(curso?.publicado ?? true);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function salvar() {
    if (saving) return;
    setSaving(true);
    setMsg(null);
    const supabase = createBrowserClient();
    let capaPath: string | null = curso?.capa_path ?? null;
    let novaCapa: string | null = null;
    const file = fileRef.current?.files?.[0];
    if (file) {
      const prep = await prepareImage(file);
      if (!prep.ok) {
        setSaving(false);
        return setMsg({ ok: false, text: prep.error });
      }
      const path = cursoCapaPath(crypto.randomUUID(), prep.type);
      const { error } = await supabase.storage.from("obras").upload(path, prep.blob, { contentType: prep.type, upsert: false, cacheControl: "31536000" });
      if (error) {
        setSaving(false);
        return setMsg({ ok: false, text: "Falha no envio da capa. Verifique a conexão e tente de novo." });
      }
      capaPath = path;
      novaCapa = path;
    }
    const r = await saveCurso({ id: curso?.id ?? null, nome, descricao, detalhes, capaPath, publicado });
    setSaving(false);
    if (!r.ok) {
      if (novaCapa) await supabase.storage.from("obras").remove([novaCapa]);
      const first = r.errors ? Object.values(r.errors)[0] : undefined;
      return setMsg({ ok: false, text: r.error ?? first ?? "Não foi possível salvar." });
    }
    setMsg({ ok: true, text: "Curso salvo." });
    if (!curso) {
      setNome("");
      setDescricao("");
      setDetalhes("");
      setPublicado(true);
    }
    if (fileRef.current) fileRef.current.value = "";
    onDone?.();
  }

  return (
    <div className="vid-form curso-form">
      <label>
        Nome do curso
        <input type="text" value={nome} maxLength={CURSO_LIMITS.nome} onChange={(e) => setNome(e.target.value)} />
      </label>
      <label>
        Descrição curta (aparece no card)
        <textarea rows={2} value={descricao} maxLength={CURSO_LIMITS.descricao} onChange={(e) => setDescricao(e.target.value)} />
      </label>
      <label>
        Mais informações (página do curso)
        <textarea rows={6} value={detalhes} maxLength={CURSO_LIMITS.detalhes} onChange={(e) => setDetalhes(e.target.value)} />
      </label>
      <label>
        Foto de capa {curso?.capa_path ? "(envie outra para trocar)" : ""}
        <input ref={fileRef} type="file" accept={ACCEPT} />
      </label>
      <label className="check">
        <input type="checkbox" checked={publicado} onChange={(e) => setPublicado(e.target.checked)} /> Publicado no site
      </label>
      <div className="form-actions">
        <button type="button" className="btn pri" disabled={saving} onClick={() => void salvar()}>
          {saving ? "Salvando…" : curso ? "Salvar alterações" : "Adicionar curso"}
        </button>
      </div>
      {msg && (
        <p className={msg.ok ? "muted-text" : "form-error"} role={msg.ok ? "status" : "alert"}>
          {msg.text}
        </p>
      )}
    </div>
  );
}

export function CursosManager({ cursos }: { cursos: Curso[] }) {
  const [lista, setOtimista] = useOptimistic(cursos);
  const [pending, start] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function mover(index: number, delta: number) {
    const alvo = index + delta;
    if (alvo < 0 || alvo >= lista.length) return;
    const nova = [...lista];
    [nova[index], nova[alvo]] = [nova[alvo], nova[index]];
    start(async () => {
      setErro(null);
      setOtimista(nova);
      const r = await reorderCursos(nova.map((c) => c.id));
      if (!r.ok) setErro(r.error ?? "Não foi possível reordenar.");
    });
  }

  return (
    <div className="photos">
      <details className="curso-new">
        <summary>Novo curso</summary>
        <CursoForm />
      </details>

      {erro && (
        <p className="form-error" role="alert">
          {erro}
        </p>
      )}

      {lista.length === 0 ? (
        <p className="adm-empty">Nenhum curso ainda. Enquanto não houver cursos publicados, a seção não aparece no site.</p>
      ) : (
        <ol className="cursos-adm" aria-busy={pending}>
          {lista.map((c, i) => (
            <li key={c.id}>
              <div className="curso-row">
                <div className="thumb curso-thumb">
                  {c.capa_path ? <Image src={photoUrl(c.capa_path, 800)} alt="" fill unoptimized sizes="160px" /> : <span className="thumb-none">Sem capa</span>}
                </div>
                <div className="curso-info">
                  <b>{c.nome}</b>
                  <small className="muted-cell">{c.publicado ? "Publicado" : "Oculto"} · /cursos/{c.slug}</small>
                </div>
                <div className="thumb-actions">
                  <button type="button" onClick={() => mover(i, -1)} disabled={i === 0 || pending} aria-label={`Subir ${c.nome}`}>
                    ↑
                  </button>
                  <button type="button" onClick={() => mover(i, 1)} disabled={i === lista.length - 1 || pending} aria-label={`Descer ${c.nome}`}>
                    ↓
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    aria-pressed={c.publicado}
                    onClick={() =>
                      start(async () => {
                        setErro(null);
                        setOtimista(lista.map((x) => (x.id === c.id ? { ...x, publicado: !x.publicado } : x)));
                        const r = await toggleCurso(c.id, !c.publicado);
                        if (!r.ok) setErro(r.error ?? "Não foi possível alterar.");
                      })
                    }
                  >
                    {c.publicado ? "Ocultar" : "Publicar"}
                  </button>
                  <button
                    type="button"
                    className="rm"
                    disabled={pending}
                    onClick={() => {
                      if (!window.confirm(`Excluir o curso “${c.nome}”? A capa enviada também é apagada.`)) return;
                      start(async () => {
                        setErro(null);
                        setOtimista(lista.filter((x) => x.id !== c.id));
                        const r = await deleteCurso(c.id);
                        if (!r.ok) setErro(r.error ?? "Não foi possível excluir.");
                      });
                    }}
                  >
                    Excluir
                  </button>
                </div>
              </div>
              <details className="curso-edit">
                <summary>Editar</summary>
                <CursoForm key={`${c.id}:${c.nome}:${c.descricao}:${c.detalhes}:${c.capa_path}`} curso={c} />
              </details>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
