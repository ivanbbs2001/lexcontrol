// Mesclagem do documento principal do Firestore.
// Cada aparelho guarda a "base" (o que o servidor tinha na última leitura/gravação).
// Ao gravar, só as alterações feitas localmente em relação à base são aplicadas
// sobre o que está no servidor agora. Assim uma aba antiga não apaga o trabalho de outra.

import { semIdsRepetidos } from "./valores.js";

export const LISTAS = ["contracts", "costs", "manual", "clientesExtra", "audiencias", "parceiros", "dativas"];

// JSON com chaves ordenadas: comparação estável entre aparelhos
export const J = x => JSON.stringify(x ?? null, (k, v) =>
  v && typeof v === "object" && !Array.isArray(v)
    ? Object.keys(v).sort().reduce((o, kk) => ((o[kk] = v[kk]), o), {})
    : v);

const chave = (it, i) => (it && it.id != null ? "id:" + String(it.id) : "#" + i + ":" + J(it));

export function mergeLista(base = [], local = [], remote = []) {
  const bm = new Map(base.map((x, i) => [chave(x, i), x]));
  const lm = new Map(local.map((x, i) => [chave(x, i), x]));
  const rm = new Map(remote.map((x, i) => [chave(x, i), x]));
  const out = [];
  const vistos = new Set();
  // ordem do servidor; itens só mexidos localmente vão ao final
  for (const [k, rv] of rm) {
    vistos.add(k);
    if (!lm.has(k)) {
      if (bm.has(k)) continue;          // removido neste aparelho
      out.push(rv);                      // novo no servidor
      continue;
    }
    const lv = lm.get(k);
    const mudouAqui = !bm.has(k) || J(lv) !== J(bm.get(k));
    out.push(mudouAqui ? lv : rv);       // local só vence se foi alterado aqui
  }
  for (const [k, lv] of lm) {
    if (vistos.has(k)) continue;
    if (bm.has(k)) continue;             // removido no servidor por outro aparelho
    out.push(lv);                        // novo neste aparelho
  }
  return out;
}

export function mergeDoc(base, local, remote) {
  const b = base || {}, l = local || {}, r = remote || {};
  const out = { ...r };
  for (const k of LISTAS) {
    if (r[k] === undefined) out[k] = l[k];
    else out[k] = mergeLista(b[k] || [], l[k] || [], r[k] || []);
  }
  const bc = b.contatos || {}, lc = l.contatos || {}, rc = r.contatos || {};
  const cont = { ...rc };
  for (const key of Object.keys(lc)) if (J(lc[key]) !== J(bc[key])) cont[key] = lc[key];
  out.contatos = cont;
  out.theme = l.theme !== b.theme ? l.theme : r.theme;
  return out;
}

export function normalizarDoc(d = {}, parceirosPadrao = []) {
  const arr = v => (Array.isArray(v) ? semIdsRepetidos(v) : []);
  return {
    contracts: arr(d.contracts).map(c => {
      if (!c || !Array.isArray(c.schedule)) return c;
      const schedule = semIdsRepetidos(c.schedule);
      return schedule === c.schedule ? c : { ...c, schedule };
    }),
    // categoria "Aluguel" foi renomeada para "Condomínio"; lançamentos antigos são migrados
    costs: arr(d.costs).map(c => (c && c.categoria === "Aluguel" ? { ...c, categoria: "Condomínio" } : c)),
    manual: arr(d.manual),
    clientesExtra: arr(d.clientesExtra),
    contatos: d.contatos && typeof d.contatos === "object" ? d.contatos : {},
    audiencias: arr(d.audiencias),
    dativas: arr(d.dativas),
    parceiros: Array.isArray(d.parceiros) ? d.parceiros : parceirosPadrao,
    theme: d.theme,
  };
}
