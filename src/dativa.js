// Honorários de advogado dativo: rateio por mês de competência e separação RRA (art. 12-A, Lei 7.713/88).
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

// Retorna o rateio mês a mês, com centavos ajustados no último mês para fechar o total.
export function calcDativa(d) {
  const meses = mesesCobertos(d.mesIni, d.anoIni, d.mesFim, d.anoFim);
  const bruto = Math.round((Number(d.valorBruto) || 0) * 100) / 100;
  const anoRec = anoDeData(d.dataRecebimento);
  const n = meses.length;
  if (!n || !anoRec) return { meses: [], rateio: [], n, bruto, rra: 0, anoAtual: 0, valido: false, erro: !n ? "Competência inválida (fim antes do início)." : "Informe a data do recebimento." };
  const base = Math.floor((bruto / n) * 100) / 100;
  const rateio = meses.map((x, i) => {
    const v = i === n - 1 ? Math.round((bruto - base * (n - 1)) * 100) / 100 : base;
    return { ...x, valor: v, rra: x.ano < anoRec };
  });
  const rra = Math.round(rateio.filter(r => r.rra).reduce((s, r) => s + r.valor, 0) * 100) / 100;
  const anoAtual = Math.round((bruto - rra) * 100) / 100;
  return { meses, rateio, n, bruto, rra, anoAtual, valido: true, erro: null };
}
