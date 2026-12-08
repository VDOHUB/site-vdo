"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Dropdowns: fecham com Escape (devolvendo o foco ao botão) e com clique fora.
  useEffect(() => {
    if (!group) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const id = group;
        setGroup(null);
        btnRefs.current[id]?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const dd = (e.target as Element | null)?.closest?.("[data-dd]");
      if (dd?.getAttribute("data-dd") !== group) setGroup(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [group]);

  const close = () => {
    setOpen(false);
    setGroup(null);
  };

  return (
    <header className="site-header">
      <div className="in">
        <Link href="/" aria-label="Viver de Obra Engenharia - início">
          {/* Logo renderizada do vetor em tamanho exato para 1x, 2x e 3x (sem reamostragem: "ENGENHARIA" nítida). */}
          <picture>
            <source
              media="(max-width: 980px)"
              srcSet="/brand/logo-header-m-1x.png 1x, /brand/logo-header-m-2x.png 2x, /brand/logo-header-m-3x.png 3x"
            />
            <img
              src="/brand/logo-header-1x.png"
              srcSet="/brand/logo-header-1x.png 1x, /brand/logo-header-2x.png 2x, /brand/logo-header-3x.png 3x"
              alt="Viver de Obra Engenharia"
              width={90}
              height={77}
              className="logo"
              decoding="async"
              fetchPriority="high"
            />
          </picture>
        </Link>
        <button
          type="button"
          className="burger"
          aria-label="Abrir menu"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((v) => !v)}
        >
          Menu
        </button>
        <nav id="main-nav" aria-label="Principal" className={`main-nav${open ? " show" : ""}`}>
          <div className="links">
            {NAV.map((n) => {
              if (n.kind === "link") {
                return (
                  <Link key={n.href} href={n.href} className="link" onClick={close} aria-current={pathname === n.href ? "page" : undefined}>
                    {n.label}
                  </Link>
                );
              }
              const isOpen = group === n.id;
              const menuId = `dd-${n.id}`;
              const active = pathname.startsWith(n.base) || n.items.some((i) => pathname.startsWith(i.href));
              return (
                <div className="dd" data-dd={n.id} key={n.id}>
                  <button
                    type="button"
                    className={`link dd-btn${active ? " active" : ""}`}
                    ref={(el) => {
                      btnRefs.current[n.id] = el;
                    }}
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    aria-controls={menuId}
                    onClick={() => setGroup(isOpen ? null : n.id)}
                  >
                    {n.label} <span aria-hidden="true">▾</span>
                  </button>
                  {isOpen && (
                    <div className="dd-menu" id={menuId}>
                      {n.items.map((i) => (
                        <Link key={i.href} href={i.href} onClick={close} aria-current={pathname === i.href ? "page" : undefined}>
                          <b>{i.label}</b>
                          {i.desc && <small>{i.desc}</small>}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <a
            className="nav-cta"
            href={SITE.whatsappUrl("Olá! Vim pelo site e quero conversar sobre uma obra.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon className="wa-ico" />
            <span>
              <span className="cta-long">Falar no </span>WhatsApp
            </span>
          </a>
        </nav>
      </div>
    </header>
  );
}
