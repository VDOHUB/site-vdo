export type Socio = {
  nome: string;
  /** Função na empresa. Só aparece na página quando preenchida (a definir com o cliente). */
  funcao?: string;
  /** Breve descrição da experiência e atuação. Só aparece quando preenchida. */
  bio?: string;
};

/** Ambos integram a administração da empresa (informação do cliente). Funções confirmadas pelo cliente; bios ainda não fornecidas. */
export const SOCIOS: Socio[] = [
  { nome: "Carlos Alberto Cordeiro de Oliveira", funcao: "Sócio-administrador · Área comercial" },
  { nome: "Caio Santos de Oliveira", funcao: "Sócio-administrador · Execução de obras" },
];
