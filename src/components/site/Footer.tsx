import Image from "next/image";
import Link from "next/link";
import { MARCAS } from "@/lib/marcas";
import { SITE } from "@/lib/site";

export function Footer() {
  const redes = [
    { label: "Instagram", href: SITE.social.instagram },
    { label: "Facebook", href: SITE.social.facebook },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  const site = [
    { href: "/quem-somos", label: "Quem somos" },
    { href: "/servicos", label: "Serviços" },
    { href: "/contato", label: "Contato" },
  ];

  return (
    <footer className="site-footer">
      <div className="g">
        <div className="brand">
          <Image src="/brand/logo-preto-amarelo.png" alt="Viver de Obra" width={54} height={46} className="logo" style={{ height: 46, width: "auto" }} />
          <p className="muted"><strong>{SITE.legalName}</strong></p>
          {(SITE.razaoSocial || SITE.cnpj) && (
            <p className="muted">{[SITE.razaoSocial, SITE.cnpj && `CNPJ ${SITE.cnpj}`].filter(Boolean).join(" · ")}</p>
          )}
          <p className="muted">{SITE.address}</p>
          {SITE.email && (
            <p className="muted">
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </p>
          )}
        </div>
        <div>
          <h4>Site</h4>
          {site.map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
        </div>
        <div>
          <h4>Áreas de atuação</h4>
          {MARCAS.map((m) => (
            <Link key={m.slug} href={`/marcas/${m.slug}`}>{m.name}</Link>
          ))}
        </div>
        <div>
          <h4>Redes</h4>
          {redes.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
          ))}
        </div>
        <div>
          <h4>Localização</h4>
          <a href={SITE.social.google} target="_blank" rel="noopener noreferrer">Nossa localização</a>
        </div>
      </div>
      <div className="copy">
        <span>© {SITE.legalName}</span>
        <span>{SITE.hours}</span>
      </div>
    </footer>
  );
}
