// Honorários de advogado dativo.
// Registros novos (v2): todo recebimento é RRA; informa-se a quantos meses se refere.
// Registros antigos (sem v2): rateio por mês de competência e separação RRA (art. 12-A, Lei 7.713/88).
// RRA = parte do valor referente a anos-calendário anteriores ao ano do recebimento.

export function mesesCobertos(mi, ai, mf, af) {
  const out = [];
  let m = Number(mi), a = Number(ai);
  const fimM = Number(mf), fimA = Number(af);
  if (!m || !a || !fimM || !fimA) return out;
  while (a < fimA || (a === fimA && m <= fimM)) {
    out.push({ mes: m, ano: a });
    m++; if (m > 12) { m = 1; a++; }
    if (out.length > 600) break; // proteção contra datas absurdas
  }
  return out;
}

export function anoDeData(iso) {
  const m = String(iso || "").match(/^(\d{4})-\d{2}-\d{2}$/);
  return m ? Number(m[1]) : null;
}

// Processos de um recebimento (formato novo: lista; formato antigo: campo único).
export function processosDe(d) {
  if (Array.isArray(d.processos) && d.processos.length) return d.processos;
  return d.processo ? [d.processo] : [];
}

const centavos = v => Math.round(v * 100) / 100;

function calcV2(d) {
  const bruto = centavos(Number(d.valorBruto) || 0);
  const rraMeses = Math.max(0, Math.floor(Number(d.rraMeses) || 0));
  const rra = bruto; // todo dativo entra como RRA
  let erro = null;
  if (!anoDeData(d.dataRecebimento)) erro = "Informe a data do recebimento.";
  else if (!(bruto > 0)) erro = "Informe o valor bruto.";
  else if (rraMeses < 1) erro = "Informe a quantos meses o recebimento se refere.";
  else if (d.tipo === "Judicial" && (!String(d.juizo || "").trim() || !processosDe(d).length)) erro = "Recebimento judicial exige número do processo e vara.";
  return { meses: [], rateio: [], n: rraMeses, bruto, rra, anoAtual: centavos(bruto - rra), rraMeses, valido: !erro, erro };
}

function calcLegado(d) {
  const meses = mesesCobertos(d.mesIni, d.anoIni, d.mesFim, d.anoFim);
  const bruto = centavos(Number(d.valorBruto) || 0);
  const anoRec = anoDeData(d.dataRecebimento);
  const n = meses.length;
  if (!n || !anoRec) return { meses: [], rateio: [], n, bruto, rra: 0, anoAtual: 0, rraMeses: 0, valido: false, erro: !n ? "Competência inválida (fim antes do início)." : "Informe a data do recebimento." };
  const base = Math.floor((bruto / n) * 100) / 100;
  const rateio = meses.map((x, i) => {
    const v = i === n - 1 ? centavos(bruto - base * (n - 1)) : base;
    return { ...x, valor: v, rra: x.ano < anoRec };
  });
  const rra = centavos(rateio.filter(r => r.rra).reduce((s, r) => s + r.valor, 0));
  const rraMeses = rateio.filter(r => r.rra).length;
  return { meses, rateio, n, bruto, rra, anoAtual: centavos(bruto - rra), rraMeses, valido: true, erro: null };
}

export function calcDativa(d) {
  return d.v2 ? calcV2(d) : calcLegado(d);
}
