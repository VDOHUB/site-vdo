// Videos das paginas de marca (modulo sem dependencias de servidor: usado no navegador e no servidor).

export type VideoFormato = "vertical" | "horizontal";
export type VideoMarca = "vdo-hub" | "vdo-club" | "vdo-incorporadora" | "viver-de-obra-educacao";

export type VideoBloco = {
  bloco: string;
  marca: VideoMarca;
  /** Titulo exato do bloco na pagina da marca (texto do cliente). */
  titulo: string;
  /** Formatos aceitos neste bloco. */
  formatos: VideoFormato[];
};

/** Blocos com titulo, um por marca, conforme o layout do cliente. */
export const VIDEO_BLOCOS: VideoBloco[] = [
  { bloco: "muito-alem-do-networking", marca: "vdo-club", titulo: "Muito além do networking", formatos: ["vertical", "horizontal"] },
  { bloco: "uma-nova-forma-de-trabalhar", marca: "vdo-hub", titulo: "Uma nova forma de trabalhar", formatos: ["vertical"] },
  { bloco: "oportunidades-que-ganham-forma", marca: "vdo-incorporadora", titulo: "Oportunidades que ganham forma", formatos: ["vertical", "horizontal"] },
  { bloco: "a-experiencia-de-quem-vive-a-obra", marca: "viver-de-obra-educacao", titulo: "A experiência de quem vive a obra", formatos: ["vertical"] },
];

export const VIDEO_MARCA_NOMES: Record<VideoMarca, string> = {
  "vdo-hub": "VDO HUB",
  "vdo-club": "VDO CLUB",
  "vdo-incorporadora": "VDO Incorporadora",
  "viver-de-obra-educacao": "Viver de Obra Educação",
};

export function blocoDeMarca(marca: string): VideoBloco | undefined {
  return VIDEO_BLOCOS.find((b) => b.marca === marca);
}
export function getBloco(bloco: string): VideoBloco | undefined {
  return VIDEO_BLOCOS.find((b) => b.bloco === bloco);
}

export type MarcaVideo = {
  id: string;
  marca: VideoMarca;
  bloco: string;
  titulo: string;
  descricao: string | null;
  formato: VideoFormato;
  path: string;
  poster_path: string | null;
  ordem: number;
  publicado: boolean;
  created_at: string;
};

/** 50 MB: teto do plano gratuito do Supabase (= file_size_limit do bucket "videos"). */
export const VIDEO_MAX_BYTES = 50 * 1024 * 1024;
export const VIDEO_TYPES = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" } as const;
export type VideoType = keyof typeof VIDEO_TYPES;
export const POSTER_TYPES = { "image/webp": "webp", "image/jpeg": "jpg" } as const;
export type PosterType = keyof typeof POSTER_TYPES;

export const VIDEO_ERRORS = {
  type: "Formato não aceito. Envie vídeos em MP4, WebM ou MOV.",
  size: "O vídeo passa de 50 MB. Exporte um clipe mais curto ou com menos qualidade e envie de novo.",
  empty: "O arquivo está vazio.",
} as const;

export function isVideoType(t: string): t is VideoType {
  return Object.prototype.hasOwnProperty.call(VIDEO_TYPES, t);
}

export function validateVideoFile(file: { type: string; size: number }): { ok: true } | { ok: false; error: string } {
  if (!isVideoType(file.type)) return { ok: false, error: VIDEO_ERRORS.type };
  if (!Number.isFinite(file.size) || file.size <= 0) return { ok: false, error: VIDEO_ERRORS.empty };
  if (file.size > VIDEO_MAX_BYTES) return { ok: false, error: VIDEO_ERRORS.size };
  return { ok: true };
}

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const MARCAS_RE = "(vdo-hub|vdo-club|vdo-incorporadora|viver-de-obra-educacao)";
const VIDEO_RE = new RegExp(`^${MARCAS_RE}/${UUID}\\.(mp4|webm|mov)$`);
const POSTER_RE = new RegExp(`^${MARCAS_RE}/${UUID}-poster\\.(webp|jpg)$`);

export function videoPath(marca: VideoMarca, uuid: string, type: VideoType): string {
  return `${marca}/${uuid}.${VIDEO_TYPES[type]}`;
}
export function posterPath(marca: VideoMarca, uuid: string, type: PosterType): string {
  return `${marca}/${uuid}-poster.${POSTER_TYPES[type]}`;
}
export function isVideoPathFor(marca: string, path: unknown): path is string {
  if (typeof path !== "string") return false;
  const m = VIDEO_RE.exec(path);
  return Boolean(m && m[1] === marca);
}
export function isPosterPathFor(marca: string, path: unknown): path is string {
  if (typeof path !== "string") return false;
  const m = POSTER_RE.exec(path);
  return Boolean(m && m[1] === marca);
}

/** URL publica no bucket "videos". Neutraliza traversal. */
export function videoUrl(path: string): string {
  const clean = path
    .split("/")
    .filter((s) => s !== "" && s !== "." && s !== "..")
    .join("/");
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/videos/${clean}`;
}

export const VIDEO_LIMITS = { titulo: 200, descricao: 1000 } as const;
