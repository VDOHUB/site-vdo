import { describe, it, expect, vi } from "vitest";
import { SITE } from "./site";

describe("SITE", () => {
  it("monta a URL do WhatsApp com mensagem codificada", () => {
    expect(SITE.whatsappUrl("Olá")).toBe(
      "https://api.whatsapp.com/send?phone=5562992445881&text=Ol%C3%A1",
    );
  });
  it("monta a URL do WhatsApp sem mensagem", () => {
    expect(SITE.whatsappUrl()).toBe("https://api.whatsapp.com/send?phone=5562992445881");
  });
});

describe("SITE.social.facebook", () => {
  it("usa a URL limpa padrão sem NEXT_PUBLIC_FACEBOOK_URL (sem parâmetros de rastreio)", async () => {
    vi.stubEnv("NEXT_PUBLIC_FACEBOOK_URL", "");
    vi.resetModules();
    const m = await import("./site");
    expect(m.SITE.social.facebook).toBe("https://www.facebook.com/viverdobra");
    vi.unstubAllEnvs();
  });
  it("usa NEXT_PUBLIC_FACEBOOK_URL quando definida", async () => {
    vi.stubEnv("NEXT_PUBLIC_FACEBOOK_URL", "https://facebook.com/vdo");
    vi.resetModules();
    const m = await import("./site");
    expect(m.SITE.social.facebook).toBe("https://facebook.com/vdo");
    vi.unstubAllEnvs();
  });
});

describe("SITE dados cadastrais", () => {
  it("razão social e CNPJ informados; e-mail ainda vazio (rodapé só mostra se preenchido)", () => {
    expect(SITE.razaoSocial).toBe("Viver de Obra Construções Ltda");
    expect(SITE.cnpj).toBe("44.735.677/0001-43");
    expect(SITE.email).toBeNull();
  });
});

describe("SITE social", () => {
  it("Instagram novo e sem YouTube", () => {
    expect(SITE.social.instagram).toBe("https://www.instagram.com/viverdeobraconstrutora/");
    expect("youtube" in SITE.social).toBe(false);
  });
  it("tem o link de localização (Google) nas redes", () => {
    expect(SITE.social.google).toBe("https://g.page/viver-de-obra-engenharia");
  });
});
