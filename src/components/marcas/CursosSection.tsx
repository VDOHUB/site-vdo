import Image from "next/image";
import Link from "next/link";
import { CURSOS_MARCA, listCursos } from "@/lib/cursos";
import { photoUrl } from "@/lib/photo";

/** Cursos da Viver de Obra Educação (cards). Sem cursos publicados, a seção não aparece. */
export async function CursosSection() {
  const cursos = await listCursos();
  if (cursos.length === 0) return null;
  return (
    <section className="marca-sec" aria-labelledby="cursos-title">
      <h2 id="cursos-title">Cursos</h2>
      <ul className="cursos-grid">
        {cursos.map((c) => (
          <li key={c.id}>
            <Link className="curso-card" href={`/marcas/${CURSOS_MARCA}/cursos/${c.slug}`}>
              <div className="curso-capa">
                {c.capa_path && <Image src={photoUrl(c.capa_path, 800)} alt="" fill unoptimized sizes="(max-width: 720px) 90vw, 300px" />}
              </div>
              <div className="curso-body">
                <h3>{c.nome}</h3>
                {c.descricao && <p>{c.descricao}</p>}
                <span className="curso-more">
                  Mais informações <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
