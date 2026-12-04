// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Header } from "./Header";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: (p: { alt: string }) => <img alt={p.alt} />,
}));

afterEach(cleanup);

describe("Header: dropdowns", () => {
  it("Nossas marcas abre, liga aria-controls ao menu e fecha com Escape devolvendo o foco", () => {
    render(<Header />);
    const btn = screen.getByRole("button", { name: /Nossas marcas/ });
    fireEvent.click(btn);
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(btn.getAttribute("aria-controls")!)).not.toBeNull();
    expect(screen.getByRole("link", { name: /VDO Club/ }).getAttribute("href")).toBe("/marcas/vdo-club");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(btn);
  });

  it("fecha com pointerdown fora, mas não dentro", () => {
    render(<Header />);
    const btn = screen.getByRole("button", { name: /Nossas marcas/ });
    fireEvent.click(btn);
    fireEvent.pointerDown(screen.getByText("Todas as marcas"));
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    fireEvent.pointerDown(document.body);
    expect(btn.getAttribute("aria-expanded")).toBe("false");
  });

  it("abrir Projetos e obras fecha Nossas marcas e lista as 3 páginas", () => {
    render(<Header />);
    const marcas = screen.getByRole("button", { name: /Nossas marcas/ });
    const projetos = screen.getByRole("button", { name: /Projetos e obras/ });
    fireEvent.click(marcas);
    fireEvent.pointerDown(projetos);
    fireEvent.click(projetos);
    expect(marcas.getAttribute("aria-expanded")).toBe("false");
    expect(projetos.getAttribute("aria-expanded")).toBe("true");
    for (const t of ["Catálogo de Obras", "Em andamento", "Imóveis à venda"]) {
      expect(screen.getByRole("link", { name: new RegExp(t) })).toBeTruthy();
    }
  });

  it("tem o CTA do WhatsApp e não tem mais o botão Acessar", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: /WhatsApp/ }).getAttribute("href")).toContain("whatsapp.com");
    expect(screen.queryByRole("button", { name: /Acessar/ })).toBeNull();
  });
});
