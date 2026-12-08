// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Hero } from "./Hero";

afterEach(cleanup);

describe("Hero", () => {
  it("é slideshow de fotos das obras: sem vídeo, 1º slide como LCP com prioridade alta", () => {
    const { container } = render(<Hero />);
    expect(container.querySelector("video")).toBeNull();
    const img = container.querySelector(".hero-slide.is-first img")!;
    expect(img.getAttribute("fetchpriority")).toBe("high");
    expect(img.getAttribute("src")).toMatch(/\/obras\/dunas-douradas\/14-1600\.webp$/);
    expect(container.querySelector(".hero-scrim")).not.toBeNull();
  });

  it("expõe o h1 com o texto completo de forma acessível", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1, name: "Alto padrão além do que se vê." })).toBeTruthy();
  });

  it("tem as chamadas para o portfólio e orçamento", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: /Conheça nossas obras/ }).getAttribute("href")).toBe("/marcas/vdo-construtora");
    expect(screen.getByRole("link", { name: /Fale com a nossa equipe/ }).getAttribute("href")).toBe("/contato");
  });

  it("usa as fotos recebidas (uploads do Adm só em webp) e fica estático com uma só foto", () => {
    const { container } = render(<Hero slides={[{ avif: null, webp: "https://x.test/a.jpg" }]} />);
    const img = container.querySelector(".hero-slide.is-first img")!;
    expect(img.getAttribute("src")).toBe("https://x.test/a.jpg");
    expect(container.querySelector(".hero-slide.is-first source")).toBeNull();
  });
});
