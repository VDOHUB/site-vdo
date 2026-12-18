import { beforeEach, describe, expect, it, vi } from "vitest";

const single = vi.fn();
const createServiceClient = vi.fn();
const sendLeadEmail = vi.fn();
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/service", () => ({ createServiceClient: () => createServiceClient() }));
vi.mock("@/lib/leads-email", () => ({
  sendLeadEmail: (...a: unknown[]) => sendLeadEmail(...a),
  LeadEmailError: class LeadEmailError extends Error {},
}));

import { submitLead } from "./actions";

function fd(o: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
}
const valid = { topico: "Sugestões", nome: "joao teste teste", whatsapp: "(62) 98629-5836", mensagem: "testando", website: "" };

beforeEach(() => {
  single.mockReset();
  sendLeadEmail.mockReset();
  createServiceClient.mockReset();
  createServiceClient.mockReturnValue({ from: () => ({ insert: () => ({ select: () => ({ single }) }) }) });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("submitLead", () => {
  it("grava e responde ok", async () => {
    single.mockResolvedValue({ data: { id: "1" }, error: null });
    expect(await submitLead({ status: "idle" }, fd(valid))).toEqual({ status: "ok" });
    expect(sendLeadEmail).toHaveBeenCalledTimes(1);
  });

  it("erro do banco: devolve a mensagem generica e loga codigo/mensagem/detalhes", async () => {
    single.mockResolvedValue({ data: null, error: { code: "42501", message: "permission denied for table leads", details: "d", hint: "h" } });
    const r = await submitLead({ status: "idle" }, fd(valid));
    expect(r.status).toBe("error");
    expect(r.errors?.form).toMatch(/Não foi possível enviar agora/);
    expect(console.error).toHaveBeenCalledWith("[leads] insert falhou", expect.objectContaining({ code: "42501", message: "permission denied for table leads" }));
    expect(sendLeadEmail).not.toHaveBeenCalled();
  });

  it("variavel de ambiente ausente (cliente lanca): erro generico e log da causa", async () => {
    createServiceClient.mockImplementation(() => {
      throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY");
    });
    const r = await submitLead({ status: "idle" }, fd(valid));
    expect(r.status).toBe("error");
    expect(console.error).toHaveBeenCalledWith("[leads] excecao ao gravar lead:", "Falta SUPABASE_SERVICE_ROLE_KEY");
  });

  it("lead salvo e e-mail falha: continua sucesso e loga o motivo", async () => {
    single.mockResolvedValue({ data: { id: "9" }, error: null });
    const { LeadEmailError } = await import("@/lib/leads-email");
    sendLeadEmail.mockRejectedValue(new LeadEmailError("Resend respondeu 403: dominio nao verificado"));
    expect(await submitLead({ status: "idle" }, fd(valid))).toEqual({ status: "ok" });
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("lead 9"), expect.stringContaining("403"));
  });

  it("honeypot: finge sucesso sem gravar", async () => {
    expect(await submitLead({ status: "idle" }, fd({ ...valid, website: "http://spam" }))).toEqual({ status: "ok" });
    expect(createServiceClient).not.toHaveBeenCalled();
  });

  it("dados invalidos nao chegam ao banco", async () => {
    const r = await submitLead({ status: "idle" }, fd({ ...valid, nome: "" }));
    expect(r.status).toBe("error");
    expect(createServiceClient).not.toHaveBeenCalled();
  });
});
