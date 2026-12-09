import { rota } from "@/lib/api";
import { casoVisivel, detalheCaso } from "@/lib/acesso";
import { podeCorrigir, podeLiberarAlcada, podeValidar, podeVerPremissas, semMetodologia } from "@/lib/grupos";
import { audienciaENovaDoCaso } from "@/lib/audiencia-repo";

export const dynamic = "force-dynamic";
export const GET = rota(async (_req, u, ctx) => {
  await casoVisivel(u, ctx.params.id);
  const completo = (await detalheCaso(ctx.params.id))!;
  // Dasa recebe o caso sem a metodologia (alavancas, julgados, cobertura, premissas, execução).
  const d = podeVerPremissas(u.grupo) ? completo : semMetodologia(completo);
  // Audiência que vale (monitoramento com a correção da Enter), nova audiência pedindo nova alçada e remarcação da
  // audiência da alçada (só informa).
  const { audiencia, novaAudiencia, remarcacao } = await audienciaENovaDoCaso(d.caso, d.alcada);
  return {
    ...d, audiencia, novaAudiencia, remarcacao, grupo: u.grupo,
    podeCorrigir: podeCorrigir(u.grupo) && d.caso.estagio === "validacao", podeValidar: podeValidar(u.grupo), podeLiberarAlcada: podeLiberarAlcada(u.grupo),
  };
});
