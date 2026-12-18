"use client";

import Image from "next/image";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { addMarcaVideo, deleteMarcaVideo, reorderMarcaVideos, toggleMarcaVideo, updateMarcaVideo } from "@/lib/admin/actions";
import { createBrowserClient } from "@/lib/supabase/client";
import {
  VIDEO_BLOCOS,
  VIDEO_MARCA_NOMES,
  posterPath,
  validateVideoFile,
  videoPath,
  videoUrl,
  type MarcaVideo,
  type PosterType,
  type VideoFormato,
  type VideoType,
} from "@/lib/videos";

const ACCEPT = "video/mp4,video/webm,video/quicktime";

/** Primeiro quadro do vídeo como capa (WebP, ou JPEG se o navegador não gerar WebP). Falha = sem capa. */
async function capturePoster(file: File): Promise<{ blob: Blob; type: PosterType } | null> {
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = url;
    await new Promise<void>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("timeout")), 8000);
      video.onloadeddata = () => {
        clearTimeout(t);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(t);
        reject(new Error("erro"));
      };
    });
    video.currentTime = Math.min(0.5, (video.duration || 1) / 2);
    await new Promise<void>((resolve) => {
      video.onseeked = () => resolve();
      setTimeout(resolve, 3000);
    });
    const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    for (const type of ["image/webp", "image/jpeg"] as const) {
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, type, 0.8));
      if (blob && blob.type === type) return { blob, type };
    }
    return null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function VideosManager({ videos }: { videos: MarcaVideo[] }) {
  const [lista, setOtimista] = useOptimistic(videos);
  const [pending, start] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  // formulario de envio
  const [bloco, setBloco] = useState(VIDEO_BLOCOS[0].bloco);
  const blocoInfo = VIDEO_BLOCOS.find((b) => b.bloco === bloco)!;
  const [formato, setFormato] = useState<VideoFormato>(blocoInfo.formatos[0]);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [envio, setEnvio] = useState<{ estado: "enviando" | "ok" | "erro"; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const busy = useRef(false);

  function escolherBloco(b: string) {
    setBloco(b);
    const info = VIDEO_BLOCOS.find((x) => x.bloco === b)!;
    if (!info.formatos.includes(formato)) setFormato(info.formatos[0]);
  }

  async function enviar() {
    if (busy.current) return;
    const file = fileRef.current?.files?.[0];
    if (!titulo.trim()) return setEnvio({ estado: "erro", msg: "Informe um título para o vídeo." });
    if (!file) return setEnvio({ estado: "erro", msg: "Escolha o arquivo de vídeo." });
    const check = validateVideoFile({ type: file.type, size: file.size });
    if (!check.ok) return setEnvio({ estado: "erro", msg: check.error });
    busy.current = true;
    setEnvio({ estado: "enviando", msg: "Enviando o vídeo… (pode levar alguns minutos)" });
    const supabase = createBrowserClient();
    const marca = blocoInfo.marca;
    const id = crypto.randomUUID();
    const path = videoPath(marca, id, file.type as VideoType);
    const { error } = await supabase.storage.from("videos").upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
    if (error) {
      busy.current = false;
      return setEnvio({ estado: "erro", msg: "Falha no envio. Verifique a conexão e o tamanho do arquivo (até 50 MB) e tente de novo." });
    }
    let poster: string | null = null;
    const cap = await capturePoster(file);
    if (cap) {
      const pp = posterPath(marca, id, cap.type);
      const up = await supabase.storage.from("videos").upload(pp, cap.blob, { contentType: cap.type, upsert: false, cacheControl: "31536000" });
      if (!up.error) poster = pp;
    }
    const r = await addMarcaVideo({ marca, bloco, titulo, descricao, formato, path, posterPath: poster });
    busy.current = false;
    if (!r.ok) {
      await supabase.storage.from("videos").remove([path, ...(poster ? [poster] : [])]);
      return setEnvio({ estado: "erro", msg: r.error ?? "Não foi possível registrar o vídeo." });
    }
    setEnvio({ estado: "ok", msg: "Vídeo enviado e publicado." });
    setTitulo("");
    setDescricao("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function mover(b: string, ids: string[], index: number, delta: number) {
    const alvo = index + delta;
    if (alvo < 0 || alvo >= ids.length) return;
    const nova = [...ids];
    [nova[index], nova[alvo]] = [nova[alvo], nova[index]];
    start(async () => {
      setErro(null);
      setOtimista(nova.map((id, n) => ({ ...lista.find((v) => v.id === id)!, ordem: n + 1 })).concat(lista.filter((v) => v.bloco !== b)));
      const r = await reorderMarcaVideos(b, nova);
      if (!r.ok) setErro(r.error ?? "Não foi possível reordenar.");
    });
  }

  return (
    <div className="photos videos-adm">
      <fieldset className="vid-form" disabled={envio?.estado === "enviando"}>
        <legend>Novo vídeo</legend>
        <label>
          Bloco da página
          <select value={bloco} onChange={(e) => escolherBloco(e.target.value)}>
            {VIDEO_BLOCOS.map((b) => (
              <option key={b.bloco} value={b.bloco}>
                {VIDEO_MARCA_NOMES[b.marca]} — {b.titulo}
              </option>
            ))}
          </select>
        </label>
        <label>
          Formato
          <select value={formato} onChange={(e) => setFormato(e.target.value as VideoFormato)}>
            {blocoInfo.formatos.map((f) => (
              <option key={f} value={f}>
                {f === "vertical" ? "Vertical (9:16)" : "Horizontal (16:9)"}
              </option>
            ))}
          </select>
        </label>
        <label>
          Título (resumo do que se trata)
          <input type="text" value={titulo} maxLength={200} onChange={(e) => setTitulo(e.target.value)} />
        </label>
        <label>
          Descrição (opcional)
          <input type="text" value={descricao} maxLength={1000} onChange={(e) => setDescricao(e.target.value)} />
        </label>
        <label>
          Arquivo (MP4, WebM ou MOV, até 50 MB)
          <input ref={fileRef} type="file" accept={ACCEPT} />
        </label>
        <div className="form-actions">
          <button type="button" className="btn pri" onClick={() => void enviar()}>
            Enviar vídeo
          </button>
        </div>
        {envio && (
          <p className={envio.estado === "erro" ? "form-error" : "muted-text"} role={envio.estado === "erro" ? "alert" : "status"}>
            {envio.msg}
          </p>
        )}
      </fieldset>

      {erro && (
        <p className="form-error" role="alert">
          {erro}
        </p>
      )}

      {VIDEO_BLOCOS.map((b) => {
        const itens = lista.filter((v) => v.bloco === b.bloco).sort((x, y) => x.ordem - y.ordem);
        const ids = itens.map((v) => v.id);
        return (
          <section key={b.bloco} aria-labelledby={`b-${b.bloco}`}>
            <h2 className="sub" id={`b-${b.bloco}`}>
              {VIDEO_MARCA_NOMES[b.marca]} — {b.titulo}
            </h2>
            {itens.length === 0 ? (
              <p className="adm-empty">Nenhum vídeo. Enquanto não houver vídeos publicados, o bloco não aparece no site.</p>
            ) : (
              <ol className="thumbs vid-thumbs" aria-busy={pending}>
                {itens.map((v, i) => (
                  <li key={v.id}>
                    <div className={`thumb ${v.formato === "vertical" ? "thumb-v" : ""}`}>
                      {v.poster_path ? (
                        <Image src={videoUrl(v.poster_path)} alt="" fill unoptimized sizes="220px" />
                      ) : (
                        <span className="thumb-none">Sem capa</span>
                      )}
                      <span className="pill thumb-cover">{v.formato === "vertical" ? "Vertical" : "Horizontal"}{!v.publicado ? " · Oculto" : ""}</span>
                    </div>
                    <VideoMeta
                      key={`${v.id}:${v.titulo}:${v.descricao ?? ""}`}
                      n={i + 1}
                      titulo={v.titulo}
                      descricao={v.descricao ?? ""}
                      onSave={(t, d) =>
                        start(async () => {
                          setErro(null);
                          const r = await updateMarcaVideo(v.id, t, d);
                          if (!r.ok) setErro(r.error ?? "Não foi possível salvar.");
                        })
                      }
                    />
                    <div className="thumb-actions">
                      <button type="button" onClick={() => mover(b.bloco, ids, i, -1)} disabled={i === 0 || pending} aria-label={`Mover vídeo ${i + 1} de ${b.titulo} para antes`}>
                        ←
                      </button>
                      <button type="button" onClick={() => mover(b.bloco, ids, i, 1)} disabled={i === itens.length - 1 || pending} aria-label={`Mover vídeo ${i + 1} de ${b.titulo} para depois`}>
                        →
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        aria-pressed={v.publicado}
                        onClick={() =>
                          start(async () => {
                            setErro(null);
                            setOtimista(lista.map((x) => (x.id === v.id ? { ...x, publicado: !x.publicado } : x)));
                            const r = await toggleMarcaVideo(v.id, !v.publicado);
                            if (!r.ok) setErro(r.error ?? "Não foi possível alterar.");
                          })
                        }
                      >
                        {v.publicado ? "Ocultar" : "Publicar"}
                      </button>
                      <button
                        type="button"
                        className="rm"
                        disabled={pending}
                        onClick={() => {
                          if (!window.confirm("Excluir este vídeo do site? O arquivo enviado também é apagado.")) return;
                          start(async () => {
                            setErro(null);
                            setOtimista(lista.filter((x) => x.id !== v.id));
                            const r = await deleteMarcaVideo(v.id);
                            if (!r.ok) setErro(r.error ?? "Não foi possível excluir.");
                          });
                        }}
                      >
                        Excluir
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        );
      })}
    </div>
  );
}

function VideoMeta({ n, titulo, descricao, onSave }: { n: number; titulo: string; descricao: string; onSave: (t: string, d: string) => void }) {
  const [t, setT] = useState(titulo);
  const [d, setD] = useState(descricao);
  const save = () => {
    if (t.trim() && (t.trim() !== titulo.trim() || d.trim() !== descricao.trim())) onSave(t, d);
  };
  return (
    <>
      <input type="text" className="club-alt" value={t} maxLength={200} aria-label={`Título do vídeo ${n}`} onChange={(e) => setT(e.target.value)} onBlur={save} />
      <input type="text" className="club-alt" value={d} maxLength={1000} placeholder="Descrição (opcional)" aria-label={`Descrição do vídeo ${n}`} onChange={(e) => setD(e.target.value)} onBlur={save} />
    </>
  );
}
