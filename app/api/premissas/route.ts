import { rota, negar } from "@/lib/api";
import { podeVerPremissas } from "@/lib/grupos";
import premissas from "@/data/premissas_matriz.json";

export const dynamic = "force-dynamic";
/** A matriz de premissas só sai do servidor para quem pode vê-la; antes o JSON ia dentro do código da página, para todos. */
export const GET = rota(async (_req, u) => {
  if (!podeVerPremissas(u.grupo)) return negar("As premissas por verba são de uso da Enter e da Pipek.");
  return { premissas };
});
