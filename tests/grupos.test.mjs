import test from "node:test";
import assert from "node:assert/strict";
import { grupoPorEmail, podeValidar, podeLiberarAlcada, podeAprovarAlcada, podeEditarNegociacao, podeVerAuditoria, podeVerPremissas, semMetodologia, MOTIVO_SEM_PRECO_CLIENTE, veEstagioValidacao } from "../lib/grupos.ts";

const L = { pipek: ["pipek.exemplo"], dasa: ["cliente.exemplo"] };

test("negar por padrão: domínio desconhecido não vira grupo nenhum", () => {
  assert.equal(grupoPorEmail("a@gmail.com", L), null);
  assert.equal(grupoPorEmail("sem-arroba", L), null);
  assert.equal(grupoPorEmail("a@getenter.ai.evil.com", L), null);
  assert.equal(grupoPorEmail("a@talismanai.co.evil.com", L), null);
  assert.equal(grupoPorEmail("a@talismanai.com", L), null);
});

test("três grupos por domínio", () => {
  assert.equal(grupoPorEmail("a@getenter.ai", L), "enter");
  assert.equal(grupoPorEmail("Luccas.Castanheira@TalismanAI.co", L), "enter");
  assert.equal(grupoPorEmail("A@Pipek.Exemplo", L), "pipek");
  assert.equal(grupoPorEmail("a@cliente.exemplo", L), "dasa");
  assert.equal(grupoPorEmail("a@pipek.exemplo", { pipek: [], dasa: [] }), null);
});

test("permissões por grupo", () => {
  assert.deepEqual(["pipek", "enter", "dasa"].map(podeValidar), [true, true, false]);
  assert.deepEqual(["pipek", "enter", "dasa"].map(podeLiberarAlcada), [false, true, true]);
  assert.deepEqual(["pipek", "enter", "dasa"].map(podeAprovarAlcada), [false, true, false]);
  assert.deepEqual(["pipek", "enter", "dasa"].map(podeEditarNegociacao), [false, true, false]);
  assert.deepEqual(["pipek", "enter", "dasa"].map(podeVerAuditoria), [false, true, false]);
  assert.deepEqual(["pipek", "enter", "dasa"].map(podeVerPremissas), [true, true, false]);
  assert.deepEqual(["pipek", "enter", "dasa"].map(veEstagioValidacao), [true, true, false]);
});

test("semMetodologia tira alavancas, julgados, cobertura, premissas e execução, e mantém Pc, Gd e valores", () => {
  const d = {
    caso: { cnj: "x", execution_id_referencia: 99, rivet_versao_premissas: "v7", rivet_premissas_as_of: "2026-11", rivet_cobertura_gd: "80%", rivet_total_risco_piso: 10, rivet_alcada: { status: "padrao_provisorio", falta: ["x"] }, contexto: { info: { execucao: 99, resumo: "ok" } } },
    linhas: [
      { pedido: { pc: 0.7, gd: 0.5, valor_calculado: 100, alavancas: "a", n_julgado: 5, ic95_pp: "1-2", procedencia: "p", cobertura_gd: 0.9 }, efetivo: { riscoPiso: 35 } },
      { pedido: { pc: 0.3, valor_calculado: 50, nao_precificada: true, motivo_nao_precificada: "Pc medido de 30% na matriz, sem Gd lido" }, efetivo: {} },
    ],
  };
  const o = semMetodologia(d);
  const json = JSON.stringify(o);
  for (const proibido of ['"alavancas":"a"', '"n_julgado":5', '"ic95_pp":"1-2"', '"procedencia":"p"', "v7", "2026-11", "80%", '"execucao":99', '"execution_id_referencia":99', "padrao_provisorio", "matriz", "Gd lido"]) assert.ok(!json.includes(proibido), proibido);
  assert.equal(o.linhas[0].pedido.pc, 0.7); assert.equal(o.linhas[0].pedido.gd, 0.5); assert.equal(o.caso.contexto.info.resumo, "ok"); assert.equal(o.caso.rivet_total_risco_piso, 10);
  assert.equal(o.caso.rivet_alcada, null); assert.equal(o.linhas[1].pedido.motivo_nao_precificada, MOTIVO_SEM_PRECO_CLIENTE);
  assert.equal(d.linhas[0].pedido.alavancas, "a", "não altera o original");
});
