// Regras de grupo e permissão. Módulo puro (sem banco).
import type { Grupo } from "./types.ts";

export interface ListasDominio { pipek: string[]; dasa: string[] }

/** Domínios da Enter, fixos: o nome comercial e o da Talisman (e-mails antigos do time, como o do Luccas). */
const DOMINIOS_ENTER = ["getenter.ai", "talismanai.co"];

/** Negar por padrão: só domínio reconhecido vira grupo. Domínio da Enter é fixo. */
export function grupoPorEmail(email: string, listas: ListasDominio): Grupo | null {
  const dominio = (email.split("@")[1] || "").toLowerCase();
  if (!dominio) return null;
  if (DOMINIOS_ENTER.includes(dominio)) return "enter";
  if (listas.pipek.includes(dominio)) return "pipek";
  if (listas.dasa.includes(dominio)) return "dasa";
  return null;
}

export const podeValidar = (g: Grupo) => g === "pipek" || g === "enter";
export const podeCorrigir = (g: Grupo) => g === "pipek" || g === "enter";
export const podeLiberarAlcada = (g: Grupo) => g === "dasa" || g === "enter";
export const podeAprovarAlcada = (g: Grupo) => g === "enter";
export const podeEditarNegociacao = (g: Grupo) => g === "enter";
export const podeVerAuditoria = (g: Grupo) => g === "enter";
/** Premissas por verba (Pc, Gd, cobertura) são a metodologia: Enter e Pipek veem, a Dasa não. */
export const podeVerPremissas = (g: Grupo) => g !== "dasa";
export const podeConfigurarPolitica = (g: Grupo) => g === "enter";
/** Corrigir a data da audiência quando o monitoramento erra (como na Verzani, só a Enter). */
export const podeCorrigirAudiencia = (g: Grupo) => g === "enter";
export const podeSincronizar = (g: Grupo) => g === "enter";
/** Disparar cálculo e Rivet pelo app (como na Verzani: só a Enter adiciona e refaz casos). */
export const podeProcessar = (g: Grupo) => g === "enter";

/** Casos que o grupo enxerga na fila: a Dasa só vê o que já foi liberado para ela. */
export const veEstagioValidacao = (g: Grupo) => g !== "dasa";

/** "Por que sem preço" para quem não vê a metodologia: o motivo da Rivet fala de matriz, Pc e Gd lido. */
export const MOTIVO_SEM_PRECO_CLIENTE = "Não há decisões suficientes para estimar o risco desta verba. O valor do cálculo aparece à parte e não entra no risco.";

/**
 * Detalhe do caso para quem não pode ver a metodologia (Dasa): sai do servidor sem alavancas, julgados,
 * intervalo, cobertura do Gd, versão e base das premissas, nem o número da execução, a sinalização de alçada da Rivet e o motivo técnico de verba sem preço. Esconder só na tela não basta,
 * o JSON chega ao navegador. Pc, Gd, valores, reflexos e laudos por grau ficam, como na Verzani.
 */
export function semMetodologia<T extends { caso: any; linhas: { pedido: any; efetivo: any }[] }>(d: T): T {
  const contexto = d.caso.contexto ? { ...d.caso.contexto } : d.caso.contexto;
  if (contexto?.info && typeof contexto.info === "object") contexto.info = { ...contexto.info, execucao: null };
  return {
    ...d,
    caso: { ...d.caso, execution_id_referencia: null, rivet_alcada: null, rivet_versao_premissas: "", rivet_premissas_as_of: "", rivet_cobertura_gd: "", contexto },
    linhas: d.linhas.map((l) => ({
      ...l,
      pedido: { ...l.pedido, alavancas: "", n_julgado: null, ic95_pp: "", procedencia: "", cobertura_gd: null,
        motivo_nao_precificada: l.pedido.nao_precificada ? MOTIVO_SEM_PRECO_CLIENTE : l.pedido.motivo_nao_precificada },
      efetivo: l.efetivo,
    })),
  };
}
