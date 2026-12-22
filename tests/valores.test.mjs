import test from "node:test";
import assert from "node:assert/strict";
import { valorNum, pctNum, valorCampo, novoId, semIdsRepetidos, valoresSuspeitos } from "../src/valores.js";
import { normalizarDoc, mergeDoc, J } from "../src/sync.js";
import { textoCobrancaDia, textoHorario, textoAudiencia, pendenciasMensagem } from "../src/textosMensagem.js";

test("dinheiro digitado", () => {
  for (const [t, n] of [["1.500,50", 1500.5], ["1.500", 1500], ["R$ 12.000,00", 12000], ["1.234.567,89", 1234567.89], ["1.234.567", 1234567],
    ["1500,50", 1500.5], ["1500.50", 1500.5], ["8500.00", 8500], ["0.500", 0.5], ["99,9", 99.9], ["R$\u00a0755,25", 755.25], ["", 0], [null, 0], [undefined, 0], ["abc", 0], [1.234, 1.234], [1500, 1500], ["-1.500,00", -1500]])
    assert.equal(valorNum(t), n, String(t));
});
test("percentual usa ponto decimal", () => { assert.equal(pctNum("33.333"), 33.333); assert.equal(pctNum("33,5"), 33.5); assert.equal(pctNum(""), 0); });
test("editar e salvar não muda o valor", () => { for (const v of [1500.5, 1.234, 12.345, 0.5, 1500, 833.33]) assert.equal(valorNum(valorCampo(v)), v); });
test("códigos não se repetem", () => { const s = new Set(Array.from({ length: 5000 }, novoId)); assert.equal(s.size, 5000); assert.ok([...s].every(Number.isSafeInteger)); });
test("repara códigos repetidos sem perder parcela nem custo", () => {
  const d = { contracts: [{ id: 1, schedule: [{ id: 7, v: "a" }, { id: 7, v: "b" }, { id: 8 }] }], costs: [{ id: 3, v: 1 }, { id: 3, v: 2 }] };
  const n = normalizarDoc(d);
  assert.deepEqual(n.contracts[0].schedule.map(x => x.id), [7, "7-2", 8]);
  assert.equal(J(normalizarDoc(n)), J(n));
  assert.equal(mergeDoc(n, n, n).costs.length, 2);
  const ok = [{ id: 1 }, { id: 2 }]; assert.equal(semIdsRepetidos(ok), ok);
});
test("conferência de valores", () => {
  const r = valoresSuspeitos({ contracts: [{ id: 1, cliente: "A", valorTotal: "150.000,00", schedule: [{ id: 1, valor: 150 }] }, { id: 2, valorTotal: "3000", schedule: [{ id: 1, valor: 1500 }, { id: 2, valor: 1500 }] }],
    manual: [{ id: 1, valor: 1.5 }, { id: 2, valor: 500 }, { id: 3, valor: 0 }], costs: [{ id: 1, valor: 12.345 }, { id: 2, valor: 45.9 }] });
  assert.deepEqual(r.map(x => x.k), ["c1", "m1", "u1"]);
});
test("mensagens: pendências", () => {
  assert.deepEqual(pendenciasMensagem(textoHorario("Ana")), ["xx/xx/xxxx", "xxhxx"]);
  assert.equal(pendenciasMensagem(textoCobrancaDia("Ana", null)).length, 2);
  const h = textoCobrancaDia("Ana", { data: "2026-12-22", hoje: "2026-12-22", valor: "R$ 755,25" });
  assert.match(h, /vence hoje/); assert.match(h, /\*R\$ 755,25\*/); assert.deepEqual(pendenciasMensagem(h), []);
  assert.match(textoCobrancaDia("Ana", { data: "2027-01-10", hoje: "2026-12-22", valor: "R$ 1,00" }), /vence no dia \*10\/01\/2027\*/);
  assert.match(textoCobrancaDia("Ana", { data: "2026-12-31", hoje: "2026-12-22", semDia: true, valor: "R$ 1,00" }), /mês de \*dezembro\/26\*/);
  const ambos = pendenciasMensagem(textoAudiencia("Ana", null));
  for (const x of ["[VIRTUAL]", "[PRESENCIAL]", "xx/xx/xxxx", "xxhxx", "xxxxxxxx", "[INFORMAÇÃO SOBRE A SALA!]"]) assert.ok(ambos.includes(x), x);
  const v = textoAudiencia("Ana", { data: "2027-01-10", hora: "14:30", modalidade: "Virtual", link: "https://meet.google.com/xxx-xx-xx" });
  assert.deepEqual(pendenciasMensagem(v), []); assert.match(v, /14h30/); assert.doesNotMatch(v, /Tancredo|PRESENCIAL/);
  const p = textoAudiencia("Ana", { data: "2027-01-10", hora: "14:30", modalidade: "Presencial", local: "2ª Vara Cível" });
  assert.deepEqual(pendenciasMensagem(p), []); assert.match(p, /2ª Vara Cível/); assert.doesNotMatch(p, /virtual/);
  assert.deepEqual(pendenciasMensagem("Max Xavier, exxon, Rua XX de Novembro"), []);
});
