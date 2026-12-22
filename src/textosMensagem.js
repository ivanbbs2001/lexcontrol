// Textos das mensagens de WhatsApp aos clientes. O que ficar como "xx" ou entre colchetes impede o envio.
const brData = iso => iso.split("-").reverse().join("/");
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

// p = {data:"AAAA-MM-DD", hoje:"AAAA-MM-DD", semDia, valor:"R$ 500,00"} ou null quando não há parcela a vencer
export function textoCobrancaDia(nome, p) {
  const quando = !p ? "vence no dia *xx/xx/xxxx*"
    : p.semDia ? `vence no mês de *${MESES[Number(p.data.slice(5, 7)) - 1]}/${p.data.slice(2, 4)}*`
    : p.data === p.hoje ? "vence hoje"
    : `vence no dia *${brData(p.data)}*`;
  return `Olá, ${nome}! Tudo bem?

Passando para lembrar que ${quando} o pagamento do valor dos honorários referente ao seu processo, no valor de *${p ? p.valor : "R$ xx"}*.

Chave PIX para pagamento:
*45991141317*

Importante: ao efetuar o pagamento, confira se o nome que aparece é o *Juliana Gomes Savi*, para garantir que a transferência foi feita corretamente.

Qualquer dúvida, estou à disposição!

Atenciosamente,
Juliana Savi`;
}

export const textoHorario = nome => `Olá, ${nome}! Tudo bem?

Passando para lembrar que nossa reunião está agendada para *xx/xx/xxxx*, às *xxhxx*.

Rua Sete de Setembro, nº. 3034, 13º andar, Sala 132, Centro, Cascavel – PR, CEP 85810-090.

Localização no Google Maps:
https://maps.app.goo.gl/xQEG8HXoaFkStjLv8

Aguardo você!

Caso ocorra algum imprevisto ou precise de alguma alteração no horário, peço que avise com antecedência.

Até breve!

Juliana Savi – Advogada`;

// a = audiência cadastrada (data, hora, modalidade, link, local) ou null: aí vão as duas opções para escolher
export function textoAudiencia(nome, a) {
  const data = a?.data ? brData(a.data) : "xx/xx/xxxx";
  const hora = a?.hora ? a.hora.replace(":", "h") : "xxhxx";
  const local = (a?.local || "").trim();
  const inicio = `Sua audiência foi agendada para o dia *${data}*, às *${hora}*.`;
  const virtual = `${inicio} Ela ocorrerá de forma virtual e você poderá participar através do link: ${a?.link?.trim() || "*xxxxxxxx*"}`;
  const presencial = `${inicio} Ela ocorrerá de forma presencial e este é o endereço:

Av. Tancredo Neves, nº. 2320, bairro Alto Alegre, Cascavel - PR, CEP 85805-036. *${local || "[INFORMAÇÃO SOBRE A SALA!]"}*

Localização no Google Maps:
https://maps.app.goo.gl/5bni4vkU7CajAwnq9`;
  const corpo = !a ? `[VIRTUAL] ${virtual}\n\n[PRESENCIAL] ${presencial}` : a.modalidade === "Virtual" ? virtual : presencial;
  return `Olá, ${nome}. Tudo bem?

${corpo}

Reserve essa data e se prepare para estar disponível com pelo menos *20 minutos de antecedência*.

Qualquer dúvida, estou à disposição!

Atenciosamente,
Juliana Savi`;
}

// O que ainda precisa ser preenchido (lista vazia = pode enviar)
export function pendenciasMensagem(msg) {
  const semLinks = String(msg).replace(/https?:\/\/\S+/g, "");
  const m = semLinks.match(/xx\/xx(?:\/x+)?|xxhxx|(?<![\p{L}\d])x{2,}(?![\p{L}\d])|\[(?:VIRTUAL|PRESENCIAL|INFORMAÇÃO SOBRE A SALA!?)\]/gu) || [];
  return [...new Set(m)];
}
