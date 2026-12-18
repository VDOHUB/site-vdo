"use client";

import Image from "next/image";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { addClubFoto, deleteClubFoto, reorderClubFotos, toggleClubFoto, updateClubFotoAlt } from "@/lib/admin/actions";
import { prepareImage } from "@/lib/admin/resize";
import { clubPath } from "@/lib/admin/upload";
import { photoUrl } from "@/lib/photo";
import { createBrowserClient } from "@/lib/supabase/client";
import type { ClubFoto, MarcaFotoSlug } from "@/lib/club-fotos";

type Envio = { key: string; nome: string; estado: "enviando" | "ok" | "erro"; erro?: string };

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

/**
 * Fotos do VDO CLUB: envio de várias fotos de uma vez (reduzidas no navegador, enviadas direto ao
 * Storage em club/<uuid>.<ext> e registradas por `addClubFoto`), legenda/texto alternativo,
 * ordem (subir/descer), publicar/ocultar e excluir.
 */
export function ClubFotosManager({ fotos, marca = "club" }: { fotos: ClubFoto[]; marca?: MarcaFotoSlug }) {
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [drag, setDrag] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [lista, setOtimista] = useOptimistic(fotos);
  const busy = useRef(false);

  const atualizar = (key: string, patch: Partial<Envio>) => setEnvios((all) => all.map((e) => (e.key === key ? { ...e, ...patch } : e)));

  async function enviar(files: File[]) {
    if (!files.length || busy.current) return;
    busy.current = true;
    const novos = files.map((f, i) => ({ key: `${Date.now()}-${i}`, nome: f.name, estado: "enviando" as const }));
    setEnvios((all) => [...novos, ...all].slice(0, 40));
    const supabase = createBrowserClient();
    for (let i = 0; i < files.length; i++) {
      const key = novos[i].key;
      const prep = await prepareImage(files[i]);
      if (!prep.ok) {
        atualizar(key, { estado: "erro", erro: prep.error });
        continue;
      }
      const path = clubPath(crypto.randomUUID(), prep.type);
      const { error } = await supabase.storage
        .from("obras")
        .upload(path, prep.blob, { contentType: prep.type, upsert: false, cacheControl: "31536000" });
      if (error) {
        atualizar(key, { estado: "erro", erro: "Falha no envio. Verifique a conexão e tente de novo." });
        continue;
      }
      const r = await addClubFoto(path, marca);
      if (!r.ok) {
        await supabase.storage.from("obras").remove([path]);
        atualizar(key, { estado: "erro", erro: r.error ?? "Não foi possível registrar a foto." });
        continue;
      }
      atualizar(key, { estado: "ok" });
    }
    busy.current = false;
  }

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, fallback: string) {
    start(async () => {
      setErro(null);
      const r = await fn();
      if (!r.ok) setErro(r.error ?? fallback);
    });
  }

  function mover(index: number, delta: number) {
    const alvo = index + delta;
    if (alvo < 0 || alvo >= lista.length) return;
    const nova = [...lista];
    [nova[index], nova[alvo]] = [nova[alvo], nova[index]];
    start(async () => {
      setErro(null);
      setOtimista(nova);
      const r = await reorderClubFotos(nova.map((f) => f.id), marca);
      if (!r.ok) setErro(r.error ?? "Não foi possível reordenar.");
    });
  }

  function remover(foto: ClubFoto, n: number) {
    if (!window.confirm(`Excluir a foto ${n} do site? O arquivo enviado também é apagado.`)) return;
    start(async () => {
      setErro(null);
      setOtimista(lista.filter((f) => f.id !== foto.id));
      const r = await deleteClubFoto(foto.id);
      if (!r.ok) setErro(r.error ?? "Não foi possível excluir.");
    });
  }

  function alternar(foto: ClubFoto) {
    start(async () => {
      setErro(null);
      setOtimista(lista.map((f) => (f.id === foto.id ? { ...f, publicado: !f.publicado } : f)));
      const r = await toggleClubFoto(foto.id, !foto.publicado);
      if (!r.ok) setErro(r.error ?? "Não foi possível alterar.");
    });
  }

  const enviando = envios.some((e) => e.estado === "enviando");

  return (
    <div className="photos">
      <label
        className={`drop${drag ? " over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void enviar(Array.from(e.dataTransfer.files));
        }}
      >
        <input
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          aria-label={`Escolher fotos do ${marca === "hub" ? "HUB" : "CLUB"}`}
          onChange={(e) => {
            const files = Array.from(e.currentTarget.files ?? []);
            e.currentTarget.value = "";
            void enviar(files);
          }}
        />
        <b>Arraste várias fotos aqui ou clique para escolher.</b>
        <small>JPG, PNG, WebP ou AVIF. O site reduz para até 2400 px e 6 MB antes de enviar.</small>
      </label>

      {envios.length > 0 && (
        <ul className="uploads" aria-live="polite">
          {envios.map((e) => (
            <li key={e.key} className={e.estado}>
              <span>{e.nome}</span>
              <span>{e.estado === "enviando" ? "Enviando…" : e.estado === "ok" ? "Enviada" : e.erro}</span>
            </li>
          ))}
        </ul>
      )}
      {erro && (
        <p className="form-error" role="alert">
          {erro}
        </p>
      )}

      {lista.length === 0 ? (
        <p className="adm-empty">{enviando ? "Enviando fotos…" : "Nenhuma foto ainda. Enquanto não houver fotos publicadas, a seção não aparece no site."}</p>
      ) : (
        <ol className="thumbs club-thumbs" aria-busy={pending}>
          {lista.map((f, i) => (
            <li key={f.id}>
              <div className="thumb">
                <Image src={photoUrl(f.path, 800)} alt={f.alt ?? ""} fill unoptimized sizes="220px" />
                {!f.publicado && <span className="pill thumb-cover">Oculta</span>}
              </div>
              <AltInput key={`${f.id}:${f.alt ?? ""}`} n={i + 1} initial={f.alt ?? ""} onSave={(v) => run(() => updateClubFotoAlt(f.id, v), "Não foi possível salvar o texto.")} />
              <div className="thumb-actions">
                <button type="button" onClick={() => mover(i, -1)} disabled={i === 0 || pending} aria-label={`Mover foto ${i + 1} para antes`}>
                  ←
                </button>
                <button type="button" onClick={() => mover(i, 1)} disabled={i === lista.length - 1 || pending} aria-label={`Mover foto ${i + 1} para depois`}>
                  →
                </button>
                <button type="button" onClick={() => alternar(f)} disabled={pending} aria-pressed={f.publicado} aria-label={`${f.publicado ? "Ocultar" : "Publicar"} foto ${i + 1}`}>
                  {f.publicado ? "Ocultar" : "Publicar"}
                </button>
                <button type="button" className="rm" onClick={() => remover(f, i + 1)} disabled={pending} aria-label={`Excluir foto ${i + 1}`}>
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function AltInput({ n, initial, onSave }: { n: number; initial: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(initial);
  return (
    <input
      type="text"
      className="club-alt"
      value={v}
      maxLength={300}
      placeholder="Legenda / texto alternativo"
      aria-label={`Legenda da foto ${n}`}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => {
        if (v.trim() !== initial.trim()) onSave(v);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
}
