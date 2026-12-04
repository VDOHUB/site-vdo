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

  it("não tem mais o dropdown Projetos e obras", () => {
    render(<Header />);
    expect(screen.queryByRole("button", { name: /Projetos e obras/ })).toBeNull();
  });

  it("tem o CTA do WhatsApp e não tem mais o botão Acessar", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: /WhatsApp/ }).getAttribute("href")).toContain("whatsapp.com");
    expect(screen.queryByRole("button", { name: /Acessar/ })).toBeNull();
  });
});
