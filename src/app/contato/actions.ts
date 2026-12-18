"use server";

import { validateLead, type LeadState } from "@/lib/leads";
import { LeadEmailError, sendLeadEmail } from "@/lib/leads-email";
import { createServiceClient } from "@/lib/supabase/service";

const GENERIC_ERROR = "Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp.";

export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  const raw = {
    topico: formData.get("topico"),
    nome: formData.get("nome"),
    whatsapp: formData.get("whatsapp"),
    mensagem: formData.get("mensagem"),
    website: formData.get("website"),
  };
  const s = (x: unknown) => (typeof x === "string" ? x : "");
  const values = { topico: s(raw.topico), nome: s(raw.nome), whatsapp: s(raw.whatsapp), mensagem: s(raw.mensagem) };
  const v = validateLead(raw);
  if (!v.ok) return { status: "error", errors: v.errors, values };
  // Honeypot: finge sucesso, sem gravar nem enviar e-mail.
  if (v.data.website.trim() !== "") return { status: "ok" };

  const { topico, nome, whatsapp, mensagem } = v.data;

  // 1) Grava primeiro: o lead nunca se perde por falha de e-mail.
  let id: string | undefined;
  try {
    const { data, error } = await createServiceClient()
      .from("leads")
      .insert({ topico, nome, whatsapp, mensagem, status: "nova" })
      .select("id")
      .single();
    if (error || !data) {
      // Diagnostico nos logs do servidor (Vercel): codigo/mensagem/detalhes do Postgres/PostgREST.
      // Nunca loga o conteudo do lead nem chaves.
      console.error("[leads] insert falhou", {
        code: error?.code ?? null,
        message: error?.message ?? "sem dados retornados",
        details: error?.details ?? null,
        hint: error?.hint ?? null,
      });
      return { status: "error", errors: { form: GENERIC_ERROR }, values };
    }
    id = (data as { id: string }).id;
  } catch (e) {
    // Ex.: variavel de ambiente ausente, rede, DNS.
    console.error("[leads] excecao ao gravar lead:", e instanceof Error ? e.message : "erro");
    return { status: "error", errors: { form: GENERIC_ERROR }, values };
  }

  // 2) Aviso por e-mail: best effort; falha so e logada (sem conteudo do lead) e o envio segue como sucesso.
  try {
    await sendLeadEmail({ topico, nome, whatsapp, mensagem });
  } catch (e) {
    // So loga a mensagem de erros do provedor (status/corpo do Resend); outros erros, so o tipo.
    console.error(`[leads] falha ao enviar e-mail do lead ${id}:`, e instanceof LeadEmailError ? e.message : e instanceof Error ? e.name : "erro");
  }
  return { status: "ok" };
}
