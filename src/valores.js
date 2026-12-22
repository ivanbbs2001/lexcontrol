// Leitura de valores digitados, códigos internos e conferência de lançamentos.

// Dinheiro no formato brasileiro: "1.500,50" = 1500.5 · "1.500" = 1500 · "1500,50" = 1500.5 · "1500.50" = 1500.5
export function valorNum(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  let t = String(v ?? "").replace(/[^\d.,-]/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ""); // só pontos de milhar
  return parseFloat(t) || 0;
}

// Percentual: aqui o ponto é sempre decimal ("33.333" = 33,333%)
export function pctNum(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  return parseFloat(String(v ?? "").replace(/[^\d.,-]/g, "").replace(",", ".")) || 0;
}

// Número gravado → texto do campo de edição, com vírgula decimal (evita reler "1.234" como mil)
export const valorCampo = v => (typeof v === "number" ? String(v).replace(".", ",") : String(v ?? ""));

// Código interno sempre crescente: nunca se repete no mesmo aparelho, mesmo gerando várias parcelas de uma vez
let ultimoId = 0;
export function novoId() {
  ultimoId = Math.max(ultimoId + 1, Date.now() * 1000 + Math.floor(Math.random() * 1000));
  return ultimoId;
}

// Lançamentos antigos que ficaram com o mesmo código: o segundo recebe um sufixo.
// Mesmo resultado em todos os aparelhos, porque depende só da ordem gravada.
export function semIdsRepetidos(lista) {
  const vistos = new Set();
  let mudou = false;
  const out = lista.map(x => {
    if (!x || x.id == null) return x;
    let id = x.id, n = 2;
    while (vistos.has(String(id))) id = `${x.id}-${n++}`;
    vistos.add(String(id));
    if (id === x.id) return x;
    mudou = true;
    return { ...x, id };
  });
  return mudou ? out : lista;
}

// Valores que podem ter sido gravados errados pelo ponto de milhar (só aponta; não altera nada)
export function valoresSuspeitos({ contracts = [], manual = [], costs = [] }) {
  const quebrado = v => Math.abs(v * 100 - Math.round(v * 100)) > 1e-6;
  const motivo = (v, min) => (!(v > 0) ? "" : quebrado(v) ? "tem mais de 2 casas decimais" : v < min ? "valor muito baixo" : "");
  const out = [];
  contracts.forEach(c => {
    const sch = c.schedule || [], total = c.tipoHonor === "exito" ? 0 : valorNum(c.valorTotal);
    const soma = sch.reduce((a, s) => a + valorNum(s.valor), 0);
    if (total > 0 && soma > 0 && soma < total / 10)
      out.push({ k: "c" + c.id, onde: "Contrato", nome: c.cliente || "—", desc: "Soma das parcelas", valor: soma, motivo: "muito abaixo do total do contrato", total });
    sch.forEach(s => { const m = motivo(valorNum(s.valor), 100); if (m) out.push({ k: "s" + c.id + ":" + s.id, onde: "Contrato", nome: c.cliente || "—", desc: s.descricao || "Parcela", mes: s.mes, ano: s.ano, valor: valorNum(s.valor), motivo: m }); });
  });
  manual.forEach(p => { const m = motivo(valorNum(p.valor), 100); if (m) out.push({ k: "m" + p.id, onde: "Pagamento", nome: p.cliente || "—", desc: p.descricao || "Pagamento", mes: p.mes, ano: p.ano, valor: valorNum(p.valor), motivo: m }); });
  costs.forEach(p => { const m = motivo(valorNum(p.valor), 10); if (m) out.push({ k: "u" + p.id, onde: "Custo", nome: p.descricao || "—", desc: p.categoria || "", mes: p.mes, ano: p.ano, valor: valorNum(p.valor), motivo: m }); });
  return out;
}
