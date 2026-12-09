"use client";

import { useEffect, useState } from "react";
import { Shell, chamar } from "@/components/Shell";
import { pct, pctCobertura, SEM_LEITURA } from "@/lib/formato";

export default function PremissasPage() {
  const [P, setP] = useState<any>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => { chamar("/api/premissas").then((r) => (r.ok ? setP(r.dados.premissas) : setErro(r.erro ?? "Erro"))); }, []);
  const gdTexto = (m: any) =>
    m.gd_tipo === "faixa" ? `${pct(m.gd_piso / 100)} a ${pct(m.gd_teto / 100)}` : m.gd_a_usar != null ? pct(m.gd_a_usar / 100) : SEM_LEITURA;
  return (
    <Shell ativa="premissas">
      {() => erro ? <div className="aviso erro">{erro}</div> : !P ? <div className="vazio">Carregando</div> : (
        <section className="cartao">
          <h2>Premissas por verba</h2>
          <p className="detalhe-linha">Pc e Gd medidos na base de decisões da Dasa (versão {P.matriz[0]?.versao_matriz}, base de {P.matriz[0]?.as_of}). Gd em faixa traz o limite inferior (piso) e o superior (teto); "sem leitura" marca verba com Pc e sem Gd lido, que a Rivet devolve como linha não precificada.</p>
          <div className="rolagem"><table className="tab">
            <thead><tr><th>Verba na matriz</th><th>Pedido</th><th className="num">Julgados</th><th className="num">Pc</th><th className="num">Gd</th><th>Tipo do Gd</th><th className="num">Cobertura do Gd</th></tr></thead>
            <tbody>{P.matriz.map((m: any) => (
              <tr key={m.pedido_categoria_pjecalc}>
                <td className="mono">{m.pedido_categoria_pjecalc}</td><td>{m.rotulo_do_pedido}</td>
                <td className="num">{m.n_julgado?.toLocaleString("pt-BR")}</td>
                <td className="num">{pct(m.pp_a_usar / 100)}</td>
                <td className="num">{gdTexto(m)}</td><td>{m.gd_tipo}</td>
                <td className="num">{pctCobertura(m.cobertura_gd_pct != null ? m.cobertura_gd_pct / 100 : null)}</td>
              </tr>))}</tbody>
          </table></div>
        </section>
      )}
    </Shell>
  );
}
