
import {useState,useEffect,useRef} from "react";
import {createPortal} from "react-dom";
import Chart from "chart.js/auto";
import mammoth from "mammoth/mammoth.browser";
import {db,WS,auth,USUARIOS} from "./firebase";
import {askConfirm,notify,DialogHost} from "./ui";
import {Handshake,FileSignature,FileCheck,CalendarPlus,Home,Zap,Globe,Smartphone,Laptop,UserRound,Calculator,Paperclip,Car,Pin,CreditCard,CircleDollarSign,Filter,FilterX,Printer,CornerDownLeft,GripVertical,Gavel,CalendarDays,BellRing,Video,MapPin,Check,ChevronLeft,ChevronRight,Inbox,AlertTriangle,Scale,MessageSquare,Phone,Sparkles,Mail,LayoutDashboard,PanelLeftClose,PanelLeftOpen,AlertCircle,CalendarClock,TrendingUp,TrendingDown,Plus,ExternalLink,Users as UsersI,Briefcase,CheckCircle2,Hourglass,Banknote,FolderOpen,Calendar,Download as DownloadI,Undo2,FileText,Wallet,Building2,Users,BarChart3,Settings,Link2,Cloud,CloudOff,CloudUpload,Search,Pencil,Trash2,X,LogOut,MessageCircle,Save,ClipboardList,Clock3} from "lucide-react";
import {getAntKey,setAntKey} from "./aiKey";
import {mensagemDoDia} from "./mensagens";
import {MODELOS_CONTRATO,MODELOS_PROCURACAO,num} from "./docConfig";
import {runAutoBackup,listBackups,backupPayload} from "./backup";
import {mergeDoc,normalizarDoc,J} from "./sync";
import {calcDativa,processosDe,anoDeData} from "./dativa";
import {valorNum,pctNum,valorCampo,novoId,valoresSuspeitos} from "./valores";
import {textoCobrancaDia,textoHorario,textoAudiencia,pendenciasMensagem} from "./textosMensagem";

/* ═══════════════════════════════════════════════════════
   THEMES
═══════════════════════════════════════════════════════ */
const THEMES={
  industrial:{id:"industrial",label:"Industrial",
    bg:"#c5bdb0",card:"#d5cfc3",card2:"#cdc7ba",border:"#a09890",border2:"#767068",
    text:"#1a1410",muted:"#58504a",strong:"#0c0804",
    accent:"#bf4e18",accentText:"#fff",accentDim:"#f2ddd4",
    hover:"#beb8ac",inp:"#c8c2b6",
    dangerBg:"#eedcdc",dangerText:"#7a1010",dangerBorder:"#cc9090",
    successBg:"#d4ecd4",successText:"#185018",
    warnBg:"#ece4c8",warnText:"#7a4808",
    infoBg:"#d0e0ec",infoText:"#183060",
    hdr:"#b4ada0",stripe:"#cfc9bc",
    tabActive:"#bf4e18",tabActiveText:"#fff",
    chartGrid:"rgba(0,0,0,0.08)",chartText:"#58504a",
    sOkBg:"#d4ecd4",sOkTx:"#185018",sOkDot:"#22c55e",
    sErrBg:"#eedcdc",sErrTx:"#7a1010",sErrDot:"#ef4444",
    sWaitBg:"#ece4c8",sWaitTx:"#7a4808",sWaitDot:"#f59e0b",
  },
  dark:{id:"dark",label:"Escuro",
    bg:"#06101e",card:"#0c1828",card2:"#091422",border:"#192c44",border2:"#243d5c",
    text:"#c2d2e6",muted:"#4e6278",strong:"#daeaf8",
    accent:"#d4b86a",accentText:"#06101e",accentDim:"#1c1508",
    hover:"#112033",inp:"#091422",
    dangerBg:"#270d0d",dangerText:"#f87171",dangerBorder:"#7f1d1d",
    successBg:"#051e0f",successText:"#4ade80",
    warnBg:"#27190a",warnText:"#fbbf24",
    infoBg:"#081a34",infoText:"#60a5fa",
    hdr:"#040c18",stripe:"#081322",
    tabActive:"#d4b86a",tabActiveText:"#06101e",
    chartGrid:"rgba(255,255,255,0.06)",chartText:"#4e6278",
    sOkBg:"#051e0f",sOkTx:"#4ade80",sOkDot:"#4ade80",
    sErrBg:"#270d0d",sErrTx:"#f87171",sErrDot:"#ef4444",
    sWaitBg:"#1a1a08",sWaitTx:"#fbbf24",sWaitDot:"#f59e0b",
  },
  light:{id:"light",label:"Claro",
    bg:"#f0ebe0",card:"#fdfaf4",card2:"#f5f0e8",border:"#d8cdb8",border2:"#b8a888",
    text:"#241808",muted:"#7a6850",strong:"#100c04",
    accent:"#8a6010",accentText:"#fff",accentDim:"#fdf5e0",
    hover:"#ebe4d4",inp:"#f5f0e8",
    dangerBg:"#fff3f3",dangerText:"#991c1c",dangerBorder:"#fca5a5",
    successBg:"#ecfdf5",successText:"#166534",
    warnBg:"#fffbeb",warnText:"#b45309",
    infoBg:"#eff6ff",infoText:"#1e40af",
    hdr:"#e4ddd0",stripe:"#f8f3ea",
    tabActive:"#8a6010",tabActiveText:"#fff",
    chartGrid:"rgba(0,0,0,0.06)",chartText:"#7a6850",
    sOkBg:"#ecfdf5",sOkTx:"#166534",sOkDot:"#22c55e",
    sErrBg:"#fff3f3",sErrTx:"#991c1c",sErrDot:"#ef4444",
    sWaitBg:"#fffbeb",sWaitTx:"#b45309",sWaitDot:"#f59e0b",
  },
};

/* ═══════════════════════════════════════════════════════
   CONSTANTS
═══════════════════════════════════════════════════════ */
const MFL=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const MFS=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const COST_CATS=["Condomínio","Energia","Internet","Telefone","Software","Pessoal","Contabilidade","Material de Escritório","Transporte","Outros"];
const AREAS=["Cível","Previdenciária","Penal / Criminal","Trabalhista","Administrativa","Consumidor","Família e Sucessões","Tributária / Fiscal","Empresarial","Imobiliária","Ambiental","Eleitoral","Militar","Internacional","Outro"];
const FORMAS=["PIX","Boleto","Transferência","Dinheiro","Cartão de Crédito","Cartão de Débito","Cheque","Outro"];
const AREA_COLORS={"Cível":"#3b82f6","Previdenciária":"#10b981","Penal / Criminal":"#ef4444","Trabalhista":"#f59e0b","Administrativa":"#8b5cf6","Consumidor":"#06b6d4","Família e Sucessões":"#ec4899","Tributária / Fiscal":"#f97316","Empresarial":"#6366f1","Imobiliária":"#84cc16","Ambiental":"#14b8a6","Outro":"#94a3b8"};
const STATUS_CFG={
  pendente:     {label:"Pendente",              icon:Hourglass,   color:"#f59e0b"},
  em_pagamento: {label:"Em Pagamento",           icon:CreditCard,  color:"#3b82f6"},
  pago:         {label:"Pago",                   icon:CheckCircle2,color:"#10b981"},
  pago_pendente:{label:"Pago · Serviço Pendente",icon:AlertTriangle,color:"#a78bfa"},
};
const StatusIcon=({status,size=13})=>{const st=STATUS_CFG[status]||STATUS_CFG.pendente;const I=st.icon;return <I size={size} color={st.color} style={{flexShrink:0}}/>;};
const COST_ICON={"Condomínio":Home,"Energia":Zap,"Internet":Globe,"Telefone":Smartphone,"Software":Laptop,"Pessoal":UserRound,"Contabilidade":Calculator,"Material de Escritório":Paperclip,"Transporte":Car,"Outros":Pin};
const CostIcon=({cat,size=15,color})=>{const I=COST_ICON[cat]||Pin;return <I size={size} color={color} style={{flexShrink:0}}/>;};

const AI_PROMPT=`Você é especialista em contratos jurídicos brasileiros.
Retorne SOMENTE JSON válido, sem texto extra, sem markdown:
{"advogado":"","cliente":"","telefone":"","numeroProcesso":"","areaAtuacao":"Cível","valorTotal":"8500.00","formaPagamento":"","totalParcelas":"3","valorParcela":"2833.33","prazos":"","observacoes":""}
Se não encontrar, deixe como string vazia.`;

/* ═══════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════ */
const genId=novoId;
const fmt=v=>/\d/.test(String(v??0))?valorNum(v??0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}):(String(v)||"—");
const fmtN=valorNum;
const fmtTel=v=>{let d=String(v||"").replace(/\D/g,"");if(d.length>11&&d.startsWith("55"))d=d.slice(2);d=d.slice(0,11);if(!d)return "";if(d.length<=2)return "("+d;const r=d.slice(2);return `(${d.slice(0,2)}) ${r.length>4?r.slice(0,-4)+"-"+r.slice(-4):r}`;};
const waLink=phone=>{const d=phone.replace(/\D/g,"");const num=d.length===11||d.length===10?"55"+d:d;return`https://wa.me/${num}`;};
const ADV_PRINCIPAL = "Juliana";
const LOGO_SRC=import.meta.env.BASE_URL+"logo.png";

const newC=()=>({id:null,nomeArquivo:"",advogado:ADV_PRINCIPAL,cliente:"",telefone:"",cpf:"",email:"",tipoProcesso:"",parceiroPct:"",tipoPgto:"",entradaValor:"",entradaData:"",primeiraData:"",dataAvista:"",numeroProcesso:"",areaAtuacao:"Cível",valorTotal:"",formaPagamento:"",totalParcelas:1,valorParcela:"",tipoHonor:"fixo",percExito:"",valorCausa:"",dataSentenca:"",valorExito:"",objeto:"",pagamentoFuturo:false,prazos:"",observacoes:"",status:"pendente",dataUpload:new Date().toLocaleDateString("pt-BR"),schedule:[]});
const newP=()=>({id:null,cliente:"",advogado:ADV_PRINCIPAL,coAdvogado:"",percCoAdv:"",telefone:"",numeroProcesso:"",areaAtuacao:"Cível",descricao:"",valor:"",mes:new Date().getMonth()+1,ano:new Date().getFullYear(),formaPagamento:"PIX",pago:false,dataLancamento:new Date().toLocaleDateString("pt-BR")});

/* ═══════════════════════════════════════════════════════
/* ═══════════════════════════════════════════════════════
   ATOMS
═══════════════════════════════════════════════════════ */
const Btn=({T,variant="primary",onClick,children,style={},disabled})=>
  <button className={`btn btn-${variant}`} onClick={onClick} disabled={disabled} style={style}>{children}</button>;
const Fld=({T,label,value,onChange,type="text",options,ph="",style={},list})=>(
  <div style={{display:"flex",flexDirection:"column",gap:5}}>
    <label className="field-label" style={{color:T.muted}}>{label}</label>
    {options
      ?<select value={value} onChange={e=>onChange(e.target.value)} className="field" style={{background:T.inp,border:`1px solid ${T.border2}`,color:T.text,...style}}>{options.map(o=><option key={o.v??o} value={o.v??o}>{o.l??o}</option>)}</select>
      :type==="textarea"
        ?<textarea value={value} onChange={e=>onChange(e.target.value)} rows={3} placeholder={ph} className="field" style={{background:T.inp,border:`1px solid ${T.border2}`,color:T.text,resize:"vertical",...style}}/>
        :<input type={type} list={list} value={value} onChange={e=>onChange(e.target.value)} placeholder={ph} className="field" style={{background:T.inp,border:`1px solid ${T.border2}`,color:T.text,...style}}/>}
  </div>
);
const StatCard=({T,label,value,color,sub,accent=false})=>(
  <div style={{background:accent?color+"22":T.card,border:`1px solid ${accent?color+"66":T.border}`,borderRadius:10,padding:"13px 16px",flex:"1 1 105px",textAlign:"center",boxShadow:"var(--shadow-sm)"}} className="card-lift">
    <div style={{fontSize:24,fontWeight:700,color:color??T.accent,fontFamily:"'Cormorant Garamond',serif",lineHeight:1}}>{value}</div>
    {sub&&<div style={{fontSize:12,color:color??T.accent,fontWeight:600,marginTop:2}}>{sub}</div>}
    <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.07em",marginTop:4}}>{label}</div>
  </div>
);
const Modal=({T,title,sub,onClose,children,footer,width=720})=>(
  <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()} style={{position:"fixed",inset:0,background:"#00000088",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20}}>
    <div className="pop" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,width:"100%",maxWidth:width,maxHeight:"92vh",display:"flex",flexDirection:"column",boxShadow:"var(--shadow-lg)"}}>
      <div style={{padding:"18px 24px 14px",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div><div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,color:T.accent,fontWeight:700}}>{title}</div>{sub&&<div style={{fontSize:11,color:T.muted,marginTop:2}}>{sub}</div>}</div>
        <button onClick={onClose} className="bhov" aria-label="Fechar" style={{background:"none",border:"none",color:T.muted,cursor:"pointer",display:"flex"}}><X size={20}/></button>
      </div>
      <div style={{overflowY:"auto",flex:1,padding:"18px 24px"}}>{children}</div>
      {footer&&<div style={{padding:"12px 24px",borderTop:`1px solid ${T.border}`,display:"flex",justifyContent:"flex-end",gap:10}}>{footer}</div>}
    </div>
  </div>
);
const ABadge=({area})=>{const c=AREA_COLORS[area]||"#94a3b8";return <span style={{background:c+"22",color:c,border:`1px solid ${c}44`,borderRadius:4,padding:"2px 8px",fontSize:11,whiteSpace:"nowrap",fontWeight:500}}>{area||"—"}</span>;};
const SecTitle=({T,children})=><div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:10,borderBottom:`1px solid ${T.border}`,paddingBottom:6,marginTop:4}}>{children}</div>;
const PhoneLink=({phone})=>{
  if(!phone)return <span style={{color:"inherit"}}>—</span>;
  return <a href={waLink(phone)} target="_blank" rel="noopener noreferrer" style={{color:"#25d366",fontWeight:500,display:"inline-flex",alignItems:"center",gap:4}}>
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
    {fmtTel(phone)}
  </a>;
};

/* ═══════════════════════════════════════════════════════
   CONTRATO FORM
═══════════════════════════════════════════════════════ */
/* ── cobrança de parcelas em atraso ── */
const PIX_COBRANCA="45991141317";
const parcelaVenceEm=s=>new Date(Number(s.ano),Number(s.mes)-1,Number(s.dia)||new Date(Number(s.ano),Number(s.mes),0).getDate());
const isAtrasada=s=>!s.pago&&!!s.ano&&!!s.mes&&parcelaVenceEm(s)<new Date(new Date().setHours(0,0,0,0));
const valorAtrasado=c=>c.pagamentoFuturo?0:(c.schedule||[]).filter(isAtrasada).reduce((a,s)=>a+fmtN(s.valor),0);
// marca/desmarca como pago, sempre com a data (o Contador depende dela)
const alternaPago=x=>({...x,pago:!x.pago,dataPgto:!x.pago?(x.dataPgto||toISO0()):""});
function mensagemCobranca(c){
  if(c.pagamentoFuturo)return null;
  const sched=c.schedule||[];
  const atr=sched.filter(isAtrasada);
  if(!atr.length)return null;
  const idx=s=>Number(s.ano)*12+(Number(s.mes)-1);
  const min=Math.min(...atr.map(idx)), max=Math.max(...atr.map(idx));
  const total=sched.filter(s=>idx(s)>=min&&idx(s)<=max).reduce((a,s)=>a+fmtN(s.valor),0);
  const aberto=atr.reduce((a,s)=>a+fmtN(s.valor),0);
  const mesAno=i=>`${MFL[i%12].toLowerCase()}/${String(Math.floor(i/12)).slice(-2)}`;
  const ref=min===max?`ao mês de ${mesAno(min)}`:`aos meses de ${mesAno(min)} a ${mesAno(max)}`;
  const nome=c.cliente||"";
  const texto=`Olá, ${nome}! Tudo bem?

O financeiro me cobrou dos honorários referente *${ref}*, no valor total de *${fmt(total)}*. Não encontraram o pagamento dos valores em dia, que seriam o montante de *${fmt(aberto)}*. Caso você já tenha realizado, você pode me enviar o comprovante, por gentileza?

Caso você precise ainda fazer o pagamento, aqui está a chave PIX:
*${PIX_COBRANCA}*

Importante: ao efetuar o pagamento, confira se o nome que aparece é o *Juliana Gomes Savi*, para garantir que a transferência foi feita corretamente.

Qualquer dúvida, estou à disposição!

Atenciosamente,
Juliana Savi`;
  return {nome,telefone:c.telefone||"",texto};
}

function TabelaHonorarios({T,data,onToggle,onRemove,onCobrar}){
  const parcPct=data.parceiroId?pctNum(data.parceiroPct):0;
  const julPct=100-parcPct;
  const sched=data.schedule||[];
  const tot=sched.reduce((a,x)=>a+fmtN(x.valor),0);
  const cell={padding:"7px 10px",borderBottom:`1px solid ${T.border}`,textAlign:"center",whiteSpace:"nowrap"};
  return(
    <div className="tbl-wrap" style={{border:`1px solid ${T.border}`,borderRadius:8,marginBottom:10}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:520}}>
        <thead><tr>{["Nome parcela","Total da parcela","Valor Juliana","Valor parceiro","Status de pagamento"].map(h=><th key={h} style={{textAlign:h==="Nome parcela"?"left":"center",padding:"7px 10px",fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.06em",borderBottom:`1px solid ${T.border2}`,background:T.card2,whiteSpace:"nowrap"}}>{h}</th>)}{onRemove&&<th style={{background:T.card2,borderBottom:`1px solid ${T.border2}`}}></th>}</tr></thead>
        <tbody>
          {sched.map(s=>{
            const v=fmtN(s.valor);
            return(
              <tr key={s.id} style={{background:s.pago?T.successBg+"55":"transparent"}}>
                <td style={{padding:"7px 10px",borderBottom:`1px solid ${T.border}`,color:T.strong,fontWeight:s.descricao==="ENTRADA"?700:500}}>{s.descricao||"Parcela"}<div style={{fontSize:10,color:T.muted,fontWeight:400}}>{s.dia?String(s.dia).padStart(2,"0"):""}{s.dia?"/":""}{String(s.mes).padStart(2,"0")}/{s.ano}</div></td>
                <td style={{...cell,fontWeight:600}}>{fmt(v)}{onCobrar&&isAtrasada(s)&&<button type="button" className="bhov" title="Cobrar pelo WhatsApp" onClick={()=>onCobrar(s)} style={{marginLeft:8,background:"#25d36622",color:"#25d366",border:"1px solid #25d36655",borderRadius:6,padding:"2px 7px",fontSize:10,cursor:"pointer",fontWeight:600,verticalAlign:"middle"}}><MessageCircle size={11} style={{verticalAlign:"-1px"}}/> cobrar</button>}</td>
                <td style={{...cell,color:T.successText,fontWeight:600}}>{fmt(v*julPct/100)}</td>
                <td style={{...cell,color:T.infoText}}>{parcPct>0?fmt(v*parcPct/100):"—"}</td>
                <td style={cell}>
                  {onToggle?<button type="button" className="bhov" onClick={()=>onToggle(s.id)} style={{background:s.pago?T.successBg:T.card2,color:s.pago?T.successText:T.warnText,border:`1px solid ${T.border2}`,borderRadius:6,padding:"3px 9px",fontSize:11,cursor:"pointer",whiteSpace:"nowrap"}}>{s.pago?"✓ Pago":"Pendente"}</button>
                  :<span style={{fontSize:11,color:s.pago?T.successText:T.warnText,fontWeight:600}}>{s.pago?"✓ Pago":"Pendente"}</span>}
                </td>
                {onRemove&&<td style={{padding:"7px 6px",borderBottom:`1px solid ${T.border}`}}><button type="button" className="bhov" title="Remover parcela" onClick={()=>onRemove(s.id)} style={{background:"none",border:"none",color:T.muted,cursor:"pointer"}}><X size={14}/></button></td>}
              </tr>
            );
          })}
        </tbody>
        <tfoot><tr>
          <td style={{padding:"7px 10px",fontWeight:700,color:T.strong}}>Total</td>
          <td style={{...cell,fontWeight:700}}>{fmt(tot)}</td>
          <td style={{...cell,fontWeight:700,color:T.successText}}>{fmt(tot*julPct/100)}</td>
          <td style={{...cell,fontWeight:700,color:T.infoText}}>{parcPct>0?fmt(tot*parcPct/100):"—"}</td>
          <td colSpan={onRemove?2:1}></td>
        </tr></tfoot>
      </table>
    </div>
  );
}

function CForm({T,data,set,nA,sA,nS,sS,parceiros=[],clientesCad=[]}){
  function addS(){if(!nS.valor)return;set(d=>({...d,schedule:[...(d.schedule||[]),{id:genId(),...nS,valor:fmtN(nS.valor)}]}));sS({mes:new Date().getMonth()+1,ano:new Date().getFullYear(),valor:"",descricao:"",pago:false});}
  function togS(sid){set(d=>({...d,schedule:d.schedule.map(s=>s.id===sid?alternaPago(s):s)}));}
  function remS(sid){set(d=>({...d,schedule:d.schedule.filter(s=>s.id!==sid)}));}
  function escolherCliente(v){
    const k=v.trim().toLowerCase();
    const c=k?clientesCad.find(x=>x.nome.trim().toLowerCase()===k):null;
    set(d=>c?({...d,cliente:c.nome,telefone:c.telefone||"",cpf:c.cpf||"",email:c.email||""}):({...d,cliente:v}));
  }
  const parcPct=data.parceiroId?pctNum(data.parceiroPct):0;
  const julPct=100-parcPct;
  const total=fmtN(data.valorTotal);
  const ent=fmtN(data.entradaValor);
  const nParc=parseInt(data.totalParcelas)||0;
  const valorCada=data.tipoPgto!=="avista"&&nParc>0&&total>ent?Math.floor((total-ent)*100/nParc)/100:0;
  const btnTipo=(on)=>({flex:1,padding:"8px 10px",borderRadius:7,border:`1px solid ${on?T.accent:T.border2}`,background:on?T.accent+"22":T.inp,color:on?T.accent:T.text,fontWeight:on?700:500,fontSize:12,cursor:"pointer"});
  const inpS={background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"6px 10px",color:T.text,fontFamily:"var(--font-ui)",fontSize:12};
  async function gerarCron(){
    if(!(total>0)){notify("Informe o valor total dos honorários.");return;}
    let rows=[];
    if(data.tipoPgto==="avista"){
      if(!data.dataAvista){notify("Informe a data do pagamento à vista.");return;}
      rows=[{nome:"À VISTA",valor:total,iso:data.dataAvista}];
    }else{
      if(!(nParc>0)||nParc>120){notify("Informe o número de parcelas (de 1 a 120).");return;}
      if(ent>=total){notify("A entrada precisa ser menor que o valor total.");return;}
      if(ent>0&&!data.entradaData){notify("Informe a data de pagamento da entrada.");return;}
      if(!data.primeiraData){notify("Informe a data de pagamento da primeira parcela.");return;}
      const restC=Math.round((total-ent)*100),baseC=Math.floor(restC/nParc),restoC=restC-baseC*nParc;
      if(ent>0)rows.push({nome:"ENTRADA",valor:ent,iso:data.entradaData});
      for(let i=0;i<nParc;i++)rows.push({nome:`Parcela ${i+1}/${nParc}`,valor:(baseC+(i===nParc-1?restoC:0))/100,iso:null,idx:i});
    }
    const ja=(data.schedule||[]).length;
    if(ja&&!await askConfirm(`Substituir as ${ja} parcela${ja>1?"s":""} atuais pelo novo cronograma? Os status de pago serão zerados.`))return;
    const [py,pm,pd]=(data.primeiraData||"").split("-").map(Number);
    const dataDe=(r)=>{
      if(r.iso){const [y,m,d]=r.iso.split("-").map(Number);return{ano:y,mes:m,dia:d};}
      const t=pm-1+r.idx,ano=py+Math.floor(t/12),mes=t%12+1;
      return{ano,mes,dia:Math.min(pd,new Date(ano,mes,0).getDate())};
    };
    const novas=rows.map(r=>({id:genId(),...dataDe(r),valor:r.valor,descricao:r.nome,pago:false}));
    set(d=>({...d,schedule:novas,valorParcela:nParc>0&&data.tipoPgto!=="avista"?String(valorCada):d.valorParcela}));
  }
  return(
    <div>
      <datalist id="cli-cad">{clientesCad.map(c=><option key={c.nome} value={c.nome}/>)}</datalist>
      <SecTitle T={T}>Dados do Processo</SecTitle>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
        <Fld T={T} label="Advogado Responsável" value={data.advogado} onChange={v=>set(d=>({...d,advogado:v}))}/>
        <Fld T={T} label="Cliente (digite para buscar cadastrado)" list="cli-cad" value={data.cliente} onChange={escolherCliente}/>
        <Fld T={T} label="Telefone / WhatsApp" value={data.telefone||""} onChange={v=>set(d=>({...d,telefone:fmtTel(v)}))} ph="(00) 00000-0000"/>
        <Fld T={T} label="CPF" value={data.cpf||""} onChange={v=>set(d=>({...d,cpf:fmtCPF(v)}))} ph="000.000.000-00"/>
        <div style={{gridColumn:"1/-1"}}><Fld T={T} label="E-mail" value={data.email||""} onChange={v=>set(d=>({...d,email:v}))} ph="email@exemplo.com"/></div>
        <Fld T={T} label="Nº do Processo" value={data.numeroProcesso||""} onChange={v=>set(d=>({...d,numeroProcesso:v}))} ph="0000000-00.0000.0.00.0000"/>
        <div style={{gridColumn:"1/-1",display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,alignItems:"end"}}>
          <Fld T={T} label="Área de Atuação" value={data.areaAtuacao||"Cível"} onChange={v=>set(d=>({...d,areaAtuacao:v}))} options={AREAS}/>
          <Fld T={T} label="Objeto do contrato" value={data.objeto||""} onChange={v=>set(d=>({...d,objeto:v}))} ph="Ex.: ação de indenização por danos morais"/>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            <label className="field-label" style={{color:T.muted}}>Tipo do processo</label>
            <div style={{display:"flex",gap:6}}>
              <button type="button" onClick={()=>set(d=>({...d,tipoProcesso:"JUDICIAL"}))} style={btnTipo(data.tipoProcesso==="JUDICIAL")}>JUDICIAL</button>
              <button type="button" onClick={()=>set(d=>({...d,tipoProcesso:"EXTRAJUDICIAL"}))} style={btnTipo(data.tipoProcesso==="EXTRAJUDICIAL")}>EXTRAJUDICIAL</button>
            </div>
          </div>
        </div>
        <div style={{gridColumn:"1/-1",display:"grid",gridTemplateColumns:data.parceiroId?"1fr 160px":"1fr",gap:12,alignItems:"end"}}>
          <Fld T={T} label="Advogado(a) parceiro(a) — usado nos documentos de parceria" value={data.parceiroId||""} onChange={v=>set(d=>({...d,parceiroId:v}))} options={[{v:"",l:"— sem parceria —"},...parceiros.filter(p=>p.ativo!==false||p.id===data.parceiroId).map(p=>({v:p.id,l:p.nome}))]}/>
          {data.parceiroId&&<Fld T={T} label="% do parceiro neste contrato" value={data.parceiroPct||""} onChange={v=>set(d=>({...d,parceiroPct:v}))} type="number" ph="Ex.: 30"/>}
        </div>
      </div>
      <SecTitle T={T}>Honorários</SecTitle>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
        <div style={{gridColumn:"1/-1",display:"flex",flexDirection:"column",gap:5}}>
          <label className="field-label" style={{color:T.muted}}>Tipo de honorário</label>
          <div style={{display:"flex",gap:6,maxWidth:520}}>
            {[["fixo","FIXO"],["exito","ÊXITO"],["misto","MISTO (fixo + êxito)"]].map(([v,l])=>(
              <button key={v} type="button" onClick={()=>set(d=>({...d,tipoHonor:v}))} style={btnTipo((data.tipoHonor||"fixo")===v)}>{l}</button>
            ))}
          </div>
        </div>
        <label style={{gridColumn:"1/-1",display:"flex",alignItems:"center",gap:8,fontSize:12,color:T.text,cursor:"pointer"}}>
          <input type="checkbox" checked={!!data.pagamentoFuturo} onChange={e=>set(d=>({...d,pagamentoFuturo:e.target.checked}))}/>
          Pagamento futuro — as parcelas serão definidas depois (não entra em atraso nem na cobrança)
        </label>
        {(data.tipoHonor==="exito"||data.tipoHonor==="misto")&&<Fld T={T} label="% sobre o valor da causa (êxito)" value={data.percExito||""} onChange={v=>set(d=>({...d,percExito:v}))} ph="30"/>}
        {data.tipoHonor==="exito"&&<div style={{gridColumn:"1/-1",fontSize:11,color:T.muted,marginTop:-4}}>O valor da causa e a data da sentença são lançados na ficha do contrato, quando a sentença sair.</div>}
        {data.tipoHonor!=="exito"&&<Fld T={T} label={data.tipoHonor==="misto"?"Valor fixo (R$)":"Valor Total (R$)"} value={data.valorTotal} onChange={v=>set(d=>({...d,valorTotal:v}))}/>}
        <Fld T={T} label="Forma de Pagamento" value={data.formaPagamento} onChange={v=>set(d=>({...d,formaPagamento:v}))} options={FORMAS}/>
        {data.tipoHonor!=="exito"&&<>
        <div style={{gridColumn:"1/-1",display:"flex",flexDirection:"column",gap:5}}>
          <label className="field-label" style={{color:T.muted}}>Modo de pagamento</label>
          <div style={{display:"flex",gap:6,maxWidth:360}}>
            <button type="button" onClick={()=>set(d=>({...d,tipoPgto:"avista"}))} style={btnTipo(data.tipoPgto==="avista")}>A VISTA</button>
            <button type="button" onClick={()=>set(d=>({...d,tipoPgto:"parcelado"}))} style={btnTipo(data.tipoPgto==="parcelado")}>PARCELADO</button>
          </div>
        </div>
        {data.tipoPgto==="avista"&&<Fld T={T} label="Data do pagamento" type="date" value={data.dataAvista||""} onChange={v=>set(d=>({...d,dataAvista:v}))}/>}
        {data.tipoPgto==="parcelado"&&<>
          <Fld T={T} label="Entrada (R$)" value={data.entradaValor||""} onChange={v=>set(d=>({...d,entradaValor:v}))} ph="0,00"/>
          <Fld T={T} label="Data do pagamento da entrada" type="date" value={data.entradaData||""} onChange={v=>set(d=>({...d,entradaData:v}))}/>
          <Fld T={T} label="Nº de parcelas" type="number" value={data.totalParcelas||""} onChange={v=>set(d=>({...d,totalParcelas:v}))}/>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            <label className="field-label" style={{color:T.muted}}>Valor de cada parcela (automático)</label>
            <div style={{...inpS,padding:"7px 10px",color:T.strong,fontWeight:600}}>{valorCada>0?fmt(valorCada):"—"}</div>
          </div>
          <div style={{gridColumn:"1/-1"}}><Fld T={T} label="Data do pagamento da 1ª parcela (as demais: 1 mês após a anterior)" type="date" value={data.primeiraData||""} onChange={v=>set(d=>({...d,primeiraData:v}))}/></div>
        </>}
        {data.tipoPgto&&<div style={{gridColumn:"1/-1"}}><button type="button" className="bhov" onClick={gerarCron} style={{...btnTipo(false),flex:"none",padding:"8px 14px"}}>Gerar cronograma de honorários</button></div>}
        </>}
        <Fld T={T} label="Prazos" value={data.prazos} onChange={v=>set(d=>({...d,prazos:v}))}/>
        <Fld T={T} label="Status" value={data.status} onChange={v=>set(d=>({...d,status:v}))} options={Object.entries(STATUS_CFG).map(([k,v])=>({v:k,l:v.label}))}/>
        <div style={{gridColumn:"1/-1"}}><Fld T={T} label="Observações" value={data.observacoes} onChange={v=>set(d=>({...d,observacoes:v}))} type="textarea"/></div>
      </div>
      <SecTitle T={T}>Parcelas do Honorário</SecTitle>
      {(data.schedule||[]).length>0?<TabelaHonorarios T={T} data={data} onToggle={togS} onRemove={remS}/>:<div style={{fontSize:12,color:T.muted,marginBottom:10}}>Nenhuma parcela ainda. Escolha o modo de pagamento acima e gere o cronograma, ou adicione uma parcela abaixo.</div>}
      {data.parceiroId&&!parcPct&&<div style={{fontSize:11,color:T.warnText,marginBottom:8}}>Informe a % do parceiro para calcular a parte dele.</div>}
      {data.tipoHonor!=="exito"&&<div style={{background:T.successBg,borderRadius:7,padding:"7px 10px",fontSize:12,color:T.successText,marginBottom:12}}>{data.advogado||"Adv. Principal"}: {julPct}% = {fmt(total*julPct/100)}{parcPct>0?` · Parceiro: ${parcPct}% = ${fmt(total*parcPct/100)}`:""}</div>}
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:8}}>
        <select value={nS.mes} onChange={e=>sS(d=>({...d,mes:Number(e.target.value)}))} style={inpS}>{MFL.map((m,i)=><option key={i} value={i+1}>{m}</option>)}</select>
        <input type="number" value={nS.ano} onChange={e=>sS(d=>({...d,ano:Number(e.target.value)}))} style={{width:80,...inpS}}/>
        <input placeholder="R$" value={nS.valor} onChange={e=>sS(d=>({...d,valor:e.target.value}))} style={{width:100,...inpS}}/>
        <input placeholder="Nome da parcela" value={nS.descricao} onChange={e=>sS(d=>({...d,descricao:e.target.value}))} style={{flex:1,minWidth:140,...inpS}}/>
        <Btn T={T} variant="ghost" onClick={addS}>+ Parcela</Btn>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB CONTRATOS
═══════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════
   PARCERIAS — advogados parceiros (alimentam os documentos de parceria)
═══════════════════════════════════════════════════════ */
const PARCEIROS_INICIAIS=()=>[{id:"parc-talita",nome:"Talita Mayer Bueno",sexo:"F",estadoCivil:"casado",oab:"63.702",telefone:"",email:"",observacoes:"Parceira principal",ativo:true}];
const EMPTY_PARCEIRO=()=>({id:"parc-"+genId(),nome:"",sexo:"F",estadoCivil:"casado",oab:"",telefone:"",email:"",observacoes:"",ativo:true});
// "Enviado por ele": cliente com origem "Indicação de advogado" cujo advogado indicador é o parceiro.
// Demais contratos com parceiro entram como "enviado para ele".
function direcaoParceria(c,parceiro,clientesExtra){
  const cli=clientesExtra.find(x=>(x.nome||"").trim().toLowerCase()===(c.cliente||"").trim().toLowerCase());
  if(!cli||cli.origem!=="Indicação de advogado")return "para";
  if(cli.indicadorParceiroId)return cli.indicadorParceiroId===parceiro.id?"por":"para";
  const ind=(cli.indicadoPor||"").trim().toLowerCase();
  const nome=(parceiro.nome||"").trim().toLowerCase();
  return ind&&nome&&(ind===nome||ind.includes(nome))?"por":"para";
}
function TabParcerias({T,parceiros,setParceiros,contracts,clientesExtra=[],manual=[]}){
  const [form,setForm]=useState(null);
  const [aberto,setAberto]=useState(null);
  // o que cada parceiro indicou: clientes cadastrados com indicação dele + consultas/indicações lançadas com ele
  const indicadosDe=p=>{
    const nm=(p.nome||"").trim().toLowerCase();
    const clientes=clientesExtra.filter(cli=>{
      if(cli.origem!=="Indicação de advogado")return false;
      if(cli.indicadorParceiroId)return cli.indicadorParceiroId===p.id;
      const ind=(cli.indicadoPor||"").trim().toLowerCase();
      return !!ind&&!!nm&&(ind===nm||ind.includes(nm));
    });
    // lançamentos ligados ao parceiro: divisão com ele OU cliente que ele indicou (mesmo sem divisão)
    const nomesIndicados=new Set(clientes.map(c=>(c.nome||"").trim().toLowerCase()));
    const receitas=manual.filter(m=>(m.parceiroId?m.parceiroId===p.id:(!!nm&&(m.coAdvogado||"").trim().toLowerCase()===nm))||nomesIndicados.has((m.cliente||"").trim().toLowerCase()))
      .sort((a,b)=>String(b.dataPgto||`${b.ano}-${String(b.mes).padStart(2,"0")}`).localeCompare(String(a.dataPgto||`${a.ano}-${String(a.mes).padStart(2,"0")}`)));
    const cobradas=receitas.filter(r=>r.tipoReceita!=="Indicação"&&fmtN(r.valor)>0);
    const julia=cobradas.reduce((acc,r)=>{const v=fmtN(r.valor),pct=r.temParceria?pctNum(r.percCoAdv):0;return acc+v*(100-pct)/100;},0);
    const bruto=cobradas.reduce((acc,r)=>acc+fmtN(r.valor),0);
    return{clientes,receitas,cobradas:cobradas.length,indicacoes:receitas.length-cobradas.length,julia,bruto};
  };
  const usos=id=>contracts.filter(c=>c.parceiroId===id).length;
  const resumoParc=p=>{
    const do_=contracts.filter(c=>c.parceiroId===p.id);
    const por=do_.filter(c=>direcaoParceria(c,p,clientesExtra)==="por");
    const para=do_.filter(c=>direcaoParceria(c,p,clientesExtra)==="para");
    const julia=por.reduce((acc,c)=>{const julPct=100-pctNum(c.parceiroPct);return acc+(c.schedule||[]).filter(x=>x.pago).reduce((s2,x)=>s2+numBR(x.valor)*julPct/100,0);},0);
    return{por:por.length,para:para.length,julia};
  };
  function salvar(){
    if(!form.nome.trim()){notify("Informe o nome.");return;}
    setParceiros(p=>p.some(x=>x.id===form.id)?p.map(x=>x.id===form.id?form:x):[...p,form]);setForm(null);
  }
  async function remover(p){
    const n=usos(p.id);
    if(!await askConfirm(n?`${p.nome} está em ${n} contrato(s). Remover mesmo assim? (os contratos ficam sem parceiro)`:`Remover ${p.nome}?`))return;
    setParceiros(l=>l.filter(x=>x.id!==p.id));
  }
  const u=k=>v=>setForm(f=>({...f,[k]:v}));
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginBottom:6}}>
        <div><div style={{fontFamily:"var(--font-display)",fontSize:24,fontWeight:700,color:T.accent}}>Parcerias</div>
          <div style={{fontSize:12,color:T.muted}}>Advogados parceiros. Ao gerar contrato ou procuração de parceria, os dados do parceiro escolhido entram no documento.</div></div>
        <Btn T={T} onClick={()=>setForm(EMPTY_PARCEIRO())}><Plus size={15}/> Novo parceiro</Btn>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:12,marginTop:14}}>
        {parceiros.length===0&&<div style={{color:T.muted,fontSize:13,padding:20}}>Nenhum parceiro cadastrado.</div>}
        {parceiros.map(p=>(
          <div key={p.id} className="card-lift" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"14px 16px",opacity:p.ativo===false?.6:1,boxShadow:"var(--shadow-sm)"}}>
            <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"flex-start"}}>
              <div><div style={{fontWeight:700,fontSize:15,color:T.text}}>{p.nome}</div>
                <div style={{fontSize:12,color:T.muted,marginTop:2}}>OAB/PR {p.oab||"—"} · {p.sexo==="F"?"advogada":"advogado"}</div></div>
              <span style={{fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:20,background:p.ativo===false?T.card2:T.successBg,color:p.ativo===false?T.muted:T.successText}}>{p.ativo===false?"INATIVO":"ATIVO"}</span>
            </div>
            <div style={{fontSize:12,color:T.muted,marginTop:8,lineHeight:1.5}}>
              {p.telefone&&<div><Phone size={12} style={{verticalAlign:-1}}/> {fmtTel(p.telefone)}</div>}
              {p.email&&<div><Mail size={12} style={{verticalAlign:-1}}/> {p.email}</div>}
              {p.observacoes&&<div style={{marginTop:4}}>{p.observacoes}</div>}
              <div style={{marginTop:4,color:T.infoText}}>{usos(p.id)} contrato(s) vinculado(s)</div>
              {(()=>{const r=resumoParc(p);return <div style={{marginTop:4,color:T.text,lineHeight:1.6}}>
                <div>Enviados por ele: <b>{r.por}</b> contrato(s) · Juliana recebeu <b>{fmt(r.julia)}</b></div>
                <div>Enviados para ele: <b>{r.para}</b> contrato(s)</div>
              </div>;})()}
              {(()=>{const d=indicadosDe(p);return <div style={{marginTop:6,color:T.text,lineHeight:1.6}}>
                <div>Indicou: <b>{d.clientes.length}</b> cliente(s) cadastrado(s) · <b>{d.cobradas}</b> lançamento(s) cobrado(s) · <b>{d.indicacoes}</b> indicação(ões) sem cobrança</div>
                <div>Valor cobrado: {fmt(d.bruto)} no total · Juliana: <b>{fmt(d.julia)}</b></div>
                <button className="bhov" onClick={()=>setAberto(aberto===p.id?null:p.id)} style={{marginTop:6,background:T.card2,border:"none",borderRadius:5,padding:"4px 10px",fontSize:12,color:T.infoText}}>{aberto===p.id?"Ocultar indicações":"Ver o que ele indicou"}</button>
                {aberto===p.id&&<div style={{marginTop:8,borderTop:`1px solid ${T.border}`,paddingTop:8}}>
                  {d.receitas.length===0&&<div style={{color:T.muted,fontSize:12}}>Nenhuma consulta ou indicação lançada com este parceiro.</div>}
                  {d.receitas.map(r=><div key={r.id} style={{fontSize:12,padding:"4px 0",borderBottom:`1px dashed ${T.border}`}}>
                    <b>{r.cliente||"—"}</b> · {r.tipoReceita==="Indicação"?"indicação (sem cobrança)":(r.tipoReceita?"consulta cobrada":"honorário/pagamento")} · {(r.dataPgto?r.dataPgto.split("-").reverse().join("/"):MFS[r.mes-1]+"/"+r.ano)} · {r.tipoReceita==="Indicação"?"—":fmt(fmtN(r.valor))}
                    {r.tipoReceita!=="Indicação"&&<span style={{color:T.muted}}> · Juliana {fmt(fmtN(r.valor)*(100-(r.temParceria?pctNum(r.percCoAdv):0))/100)}</span>}
                  </div>)}
                  {d.clientes.length>0&&<div style={{fontSize:12,marginTop:8,color:T.muted}}>Clientes cadastrados com indicação dele: {d.clientes.map(c=>c.nome).join(", ")}</div>}
                </div>}
              </div>;})()}
            </div>
            <div style={{display:"flex",gap:6,marginTop:10}}>
              <button className="bhov" onClick={()=>setForm({...p})} style={{background:T.infoBg,border:"none",borderRadius:5,padding:"5px 10px",fontSize:12,color:T.infoText}}>Editar</button>
              <button className="bhov" onClick={()=>setParceiros(l=>l.map(x=>x.id===p.id?{...x,ativo:x.ativo===false}:x))} style={{background:T.card2,border:"none",borderRadius:5,padding:"5px 10px",fontSize:12,color:T.muted}}>{p.ativo===false?"Reativar":"Desativar"}</button>
              <button className="bhov" onClick={()=>remover(p)} style={{background:T.dangerBg,border:"none",borderRadius:5,padding:"5px 9px"}}><Trash2 size={13}/></button>
            </div>
          </div>))}
      </div>
      {form&&<Modal T={T} title={parceiros.some(x=>x.id===form.id)?"Editar parceiro":"Novo parceiro"} onClose={()=>setForm(null)} width={560}
        footer={<><Btn T={T} variant="ghost" onClick={()=>setForm(null)}>Cancelar</Btn><Btn T={T} onClick={salvar}>Salvar</Btn></>}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12}}>
          <div style={{gridColumn:"1/-1"}}><Fld T={T} label="Nome completo" value={form.nome} onChange={u("nome")}/></div>
          <Fld T={T} label="Sexo (flexiona o texto)" value={form.sexo} onChange={u("sexo")} options={[{v:"F",l:"Feminino"},{v:"M",l:"Masculino"}]}/>
          <Fld T={T} label="Estado civil" value={form.estadoCivil} onChange={u("estadoCivil")} options={CIVIS.map(c=>({v:c,l:c||"—"}))}/>
          <Fld T={T} label="Nº OAB/PR" value={form.oab} onChange={u("oab")} ph="63.702"/>
          <Fld T={T} label="Telefone" value={form.telefone} onChange={v=>u("telefone")(fmtTel(v))}/>
          <div style={{gridColumn:"1/-1"}}><Fld T={T} label="E-mail" value={form.email} onChange={u("email")}/></div>
          <div style={{gridColumn:"1/-1"}}><Fld T={T} type="textarea" label="Observações" value={form.observacoes} onChange={u("observacoes")}/></div>
        </div>
      </Modal>}
    </div>);
}

/* ── Gerador de documentos Word (contratos, procurações, declaração de hipossuficiência) ── */
const CIVIS=["","solteiro","casado","divorciado","viúvo","separado","em união estável"];
/* modelo inicial: contrato/procuração com advogado parceiro começa no modelo de parceria */
function modeloPreSelecionado(modo,contrato){
  if(modo==="hipo")return {id:"declaracao-hipossuficiencia",nome:"Declaração de hipossuficiência"};
  if(!contrato?.parceiroId)return null;
  if(modo==="contrato"){const h=contrato.tipoHonor==="exito"?"percentual":contrato.tipoHonor==="misto"?"misto":"fixo";return MODELOS_CONTRATO.find(m=>m.id===`contrato-parceria-${h}`)||null;}
  if(modo==="procuracao")return MODELOS_PROCURACAO.find(m=>m.id==="procuracao-parceria")||null;
  return null;
}
function GeradorDoc({T,modo,contrato,clientesExtra,setClientesExtra,parceiros=[],onParceiro,onClose}){
  const nomeIni=contrato?.cliente||"";
  const ex=(clientesExtra||[]).find(c=>c.nome.trim().toLowerCase()===nomeIni.trim().toLowerCase())||{};
  const hoje=new Date().toISOString().slice(0,10);
  const [modelo,setModelo]=useState(()=>modeloPreSelecionado(modo,contrato));
  const [busy,setBusy]=useState(false);
  const [salvar,setSalvar]=useState(true);
  const ativos=parceiros.filter(p=>p.ativo!==false);
  const [parcId,setParcId]=useState(contrato?.parceiroId||ativos[0]?.id||"");
  const [f,setF]=useState({
    nome:nomeIni,tipoPessoa:ex.tipoPessoa||"pf",cnpj:ex.cnpj||"",repNome:ex.repNome||"",numero:ex.numero||"",sexo:ex.sexo||"",nacionalidade:ex.nacionalidade||"",estadoCivil:ex.estadoCivil||"",profissao:ex.profissao||"",
    rg:ex.rg||"",cpf:ex.cpf||"",endereco:ex.endereco||"",cep:ex.cep||"",cidade:ex.cidade||"Cascavel",uf:"PR",
    telefone:ex.telefone||contrato?.telefone||"",email:ex.email||"",data:hoje,
    objeto:contrato?.objeto||"",perc:contrato?.percExito||"",valorTotal:contrato?.valorTotal||"",entrada:contrato?.entradaValor||"",entradaData:contrato?.entradaData||"",nParcelas:contrato?.totalParcelas||1,valorParcela:contrato?.valorParcela||"",primeiraData:(contrato?.tipoPgto==="avista"?contrato?.dataAvista:contrato?.primeiraData)||"",pix:"45991141317",fixoExtraj:""});
  const u=k=>v=>setF(p=>({...p,[k]:v}));
  const tit=modo==="contrato"?"Gerar contrato (Word)":modo==="procuracao"?"Gerar procuração (Word)":"Declaração de hipossuficiência (Word)";
  const honor=modelo?.honor;
  const temCad=!!ex.nome;
  const pjEx=ex.tipoPessoa==="pj";
  const faltas=[!ex.sexo&&(pjEx?"sexo do representante":"sexo"),!ex.estadoCivil&&(pjEx?"estado civil do representante":"estado civil"),!ex.profissao&&(pjEx?"profissão do representante":"profissão"),!ex.rg&&(pjEx?"RG do representante (ou marcar “inexistente”)":"RG (ou marcar “inexistente”)"),!ex.cpf&&(pjEx?"CPF do representante":"CPF"),pjEx&&!ex.cnpj&&"CNPJ",pjEx&&!ex.repNome&&"nome do representante legal",!ex.endereco&&"endereço",!ex.cep&&"CEP",!ex.cidade&&"cidade"].filter(Boolean);
  const escolhas=modo==="contrato"?MODELOS_CONTRATO:modo==="procuracao"?MODELOS_PROCURACAO:[];
  async function gerar(){
    if(!f.nome.trim()){notify("Informe o nome do cliente.");return;}
    setBusy(true);
    try{
      const {baixarModelo}=await import("./docModelos");
      await baixarModelo(modelo,{...f,parceiro:parceiros.find(p=>p.id===parcId)||null});
      if(modelo.grupo==="Parceria"&&parcId&&onParceiro)onParceiro(parcId);
      if(salvar){
        const dados={nome:f.nome.trim(),tipoPessoa:f.tipoPessoa,cnpj:f.cnpj,repNome:f.repNome,sexo:f.sexo,nacionalidade:f.nacionalidade,estadoCivil:f.estadoCivil,profissao:f.profissao,rg:f.rg,cpf:f.cpf,endereco:f.endereco,numero:f.numero,cep:f.cep,cidade:f.cidade,telefone:f.telefone,email:f.email};
        setClientesExtra(p=>{
          const i=p.findIndex(c=>c.nome.trim().toLowerCase()===dados.nome.toLowerCase());
          const limpo=Object.fromEntries(Object.entries(dados).filter(([,v])=>v!==""&&v!=null));
          if(i>=0)return p.map((c,j)=>j===i?{...c,...limpo}:c);
          return [...p,{...EMPTY_CLIENTE(),...limpo}];
        });
      }
      notify(f.sexo?"Documento gerado (veja a pasta Downloads).":"Documento gerado no masculino porque o cliente não tem sexo cadastrado. Revise o texto ou cadastre o sexo em Clientes.");onClose();
    }catch(e){notify("Não foi possível gerar o Word: "+(e.message||e));}finally{setBusy(false);}
  }
  const grid={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12};
  const sec=t=><div style={{fontSize:11,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:T.accent,margin:"16px 0 8px"}}>{t}</div>;
  if(!modelo)return(
    <Modal T={T} title={tit} sub="Escolha o modelo" onClose={onClose} width={560}>
      <div style={{display:"grid",gap:10}}>
        {escolhas.map(m=><button key={m.id} className="bhov" onClick={()=>setModelo(m)} style={{textAlign:"left",background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:"13px 16px",color:T.text,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",fontFamily:"var(--font-ui)",fontSize:14}}>
          <span><b>{m.nome}</b></span><span style={{fontSize:11,color:T.muted}}>{m.grupo==="Parceria"?"Juliana + Talita":"Juliana"}</span></button>)}
      </div>
    </Modal>);
  return(
    <Modal T={T} title={tit} sub={modelo.nome} onClose={onClose} width={780}
      footer={<>{escolhas.length>0&&<Btn T={T} variant="ghost" onClick={()=>setModelo(null)}>Voltar</Btn>}<Btn T={T} onClick={gerar} disabled={busy}><FileText size={15}/> {busy?"Gerando...":"Gerar Word"}</Btn></>}>
      {modelo.grupo==="Parceria"&&<>
        {sec("Advogado(a) parceiro(a)")}
        <div style={grid}><Fld T={T} label="Parceiro(a) deste documento" value={parcId} onChange={setParcId} options={[{v:"",l:"— em branco —"},...parceiros.filter(p=>p.ativo!==false||p.id===parcId).map(p=>({v:p.id,l:p.nome}))]}/></div>
        {parceiros.find(p=>p.id===parcId)?.sexo==="M"&&<div style={{fontSize:11,color:T.warnText||T.muted,marginTop:6}}>Atenção: o modelo está no feminino plural (“CONTRATADAS”, “ambas”). Ajuste no Word se o parceiro for homem.</div>}
        {parceiros.length===0&&<div style={{fontSize:11,color:T.muted,marginTop:6}}>Nenhum parceiro cadastrado. Cadastre na aba Parcerias.</div>}
      </>}
      {sec("Cliente")}
      {temCad?<>
        <div style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:"12px 14px",fontSize:12,color:T.text,lineHeight:1.7}}>
          <b>{f.nome}</b> · {f.sexo==="F"?"feminino":"masculino"}{f.estadoCivil?` · ${f.estadoCivil}`:""}{f.profissao?` · ${f.profissao}`:""}<br/>
          CPF {f.cpf||"—"} · RG {f.rg==="inexistente"?"inexistente":(f.rg||"—")}<br/>
          {[f.endereco&&(f.numero?`${f.endereco}, nº ${f.numero}`:f.endereco),f.cep&&`CEP ${f.cep}`,f.cidade,f.uf].filter(Boolean).join(" · ")||"Endereço não cadastrado"}<br/>
          {f.telefone||"sem telefone"} · {f.email||"sem e-mail"}
        </div>
        {faltas.length>0&&<div style={{fontSize:11,color:T.warnText||T.muted,marginTop:8}}>Cadastro incompleto: faltam {faltas.join(", ")}. Complete em Clientes para o documento sair correto.</div>}
      </>:<>
        <div style={{fontSize:11,color:T.warnText||T.muted,marginBottom:8}}>Cliente sem cadastro. Preencha abaixo (ou cadastre em Clientes antes).</div>
        <div style={grid}>
          <Fld T={T} label={f.tipoPessoa==="pj"?"Razão social":"Nome completo"} value={f.nome} onChange={u("nome")}/>
          {f.tipoPessoa==="pj"&&<Fld T={T} label="CNPJ" value={f.cnpj} onChange={v=>u("cnpj")(fmtCNPJ(v))} ph="00.000.000/0000-00"/>}
          {f.tipoPessoa==="pj"&&<Fld T={T} label="Nome do representante legal" value={f.repNome} onChange={u("repNome")}/>}
          <Fld T={T} label="Sexo (flexiona o texto)" value={f.sexo} onChange={u("sexo")} options={[{v:"",l:"— escolher —"},{v:"M",l:"Masculino"},{v:"F",l:"Feminino"}]}/>
          <Fld T={T} label="Estado civil" value={f.estadoCivil} onChange={u("estadoCivil")} options={CIVIS.map(c=>({v:c,l:c||"—"}))}/>
          <Fld T={T} label="Profissão" value={f.profissao} onChange={u("profissao")}/>
          <Fld T={T} label="RG (com órgão, ou “inexistente”)" value={f.rg} onChange={u("rg")} ph="9.999.999-9 SESP/PR"/>
          <Fld T={T} label={f.tipoPessoa==="pj"?"CPF do representante":"CPF"} value={f.cpf} onChange={u("cpf")}/>
          <Fld T={T} label="Endereço (rua e bairro)" value={f.endereco} onChange={u("endereco")} ph="Rua Exemplo, Bairro Centro"/>
          <Fld T={T} label="Número" value={f.numero} onChange={u("numero")} ph="10"/>
          <Fld T={T} label="CEP" value={f.cep} onChange={u("cep")}/>
          <Fld T={T} label="Cidade" value={f.cidade} onChange={u("cidade")}/>
          <Fld T={T} label="UF" value={f.uf} onChange={u("uf")}/>
          <Fld T={T} label="Telefone" value={f.telefone} onChange={v=>u("telefone")(fmtTel(v))}/>
          <Fld T={T} label="E-mail" value={f.email} onChange={u("email")}/>
        </div>
      </>}
      {modo==="contrato"&&<>
        {sec("Objeto")}
        <Fld T={T} type="textarea" label="Objetivando... (complete a frase)" value={f.objeto} onChange={u("objeto")} ph="a propositura de ação de indenização por danos morais em face de ..."/>
        {sec("Honorários")}
        <div style={grid}>
          {(honor==="perc"||honor==="misto")&&<Fld T={T} label="Percentual (%)" value={f.perc} onChange={u("perc")} ph={honor==="perc"?"30":"10"}/>}
          {(honor==="fixo"||honor==="misto")&&<>
            <Fld T={T} label="Valor fixo total (R$)" value={f.valorTotal} onChange={u("valorTotal")} ph="2000,00"/>
            <Fld T={T} label="Entrada (R$) — opcional" value={f.entrada} onChange={u("entrada")}/>
            {num(f.entrada)>0&&<Fld T={T} type="date" label="Vencimento da entrada" value={f.entradaData} onChange={u("entradaData")}/>}
            <Fld T={T} type="number" label="Nº de parcelas" value={f.nParcelas} onChange={u("nParcelas")}/>
            <Fld T={T} label="Valor da parcela (vazio = calcula)" value={f.valorParcela} onChange={u("valorParcela")}/>
            <Fld T={T} type="date" label="1ª parcela (define o dia)" value={f.primeiraData} onChange={u("primeiraData")}/>
            <Fld T={T} label="Chave PIX" value={f.pix} onChange={u("pix")}/>
          </>}
          {honor==="misto"&&<Fld T={T} label="Valor fixo se acordo extrajudicial (R$)" value={f.fixoExtraj} onChange={u("fixoExtraj")} ph="1000,00"/>}
        </div>
        <div style={{fontSize:11,color:T.muted,marginTop:8}}>Campos deixados em branco saem como ________ no Word, para preencher à mão.</div>
      </>}
      {sec("Documento")}
      <div style={grid}><Fld T={T} type="date" label="Data do documento" value={f.data} onChange={u("data")}/></div>
      {!temCad&&      <label style={{display:"flex",gap:8,alignItems:"center",fontSize:12,color:T.muted,marginTop:14,cursor:"pointer"}}><input type="checkbox" checked={salvar} onChange={e=>setSalvar(e.target.checked)}/> Salvar estes dados no cadastro do cliente (para a próxima vez)</label>}
    </Modal>);
}

/* total de um contrato: fixo (não existe no êxito puro) + êxito lançado */
const totalContrato=c=>(c.tipoHonor==="exito"?0:fmtN(c.valorTotal))+fmtN(c.valorExito);

/* próxima parcela vincenda: a não paga com vencimento no mês atual ou depois (a mais próxima) */
function proximaVincenda(c){
  const hoje=new Date(); const idxHoje=hoje.getFullYear()*12+hoje.getMonth();
  const abertas=(c.schedule||[]).filter(x=>!x.pago&&x.mes&&x.ano&&(x.ano*12+(x.mes-1))>=idxHoje);
  abertas.sort((a,b)=>(a.ano*12+a.mes)-(b.ano*12+b.mes));
  return abertas[0]||null;
}

function TabContratos({T,contracts,setContracts,clientesExtra,setClientesExtra,parceiros}){
  const clientesCad=(()=>{const m=new Map();(clientesExtra||[]).forEach(c=>{const k=(c.nome||"").trim().toLowerCase();if(k)m.set(k,{nome:c.nome,telefone:c.telefone||"",cpf:c.cpf||"",email:c.email||""});});(contracts||[]).forEach(c=>{const k=(c.cliente||"").trim().toLowerCase();if(k&&!m.has(k))m.set(k,{nome:c.cliente,telefone:c.telefone||"",cpf:c.cpf||"",email:c.email||""});});return [...m.values()].sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR"));})();
  const [gerador,setGerador]=useState(null); // {modo,contrato}
  const [loading,setLoading]=useState(false);const [loadMsg,setLoadMsg]=useState("");const [error,setError]=useState("");
  const [drag,setDrag]=useState(false);const [modal,setModal]=useState(null);const [editMode,setEditMode]=useState(false);const [cobr,setCobr]=useState(null);
  const [editData,setEditData]=useState({});const [nA,sA]=useState({nome:"",pct:""});const [sent,setSent]=useState({causa:"",data:""});const [ordC,setOrdC]=useState({k:"cliente",dir:1});
  const [nS,sS]=useState({mes:new Date().getMonth()+1,ano:new Date().getFullYear(),valor:"",descricao:"",pago:false});
  const [showNew,setShowNew]=useState(false);const [nd,setNd]=useState(newC());
  const [nA2,sA2]=useState({nome:"",pct:""});const [nS2,sS2]=useState({mes:new Date().getMonth()+1,ano:new Date().getFullYear(),valor:"",descricao:"",pago:false});
  const fileRef=useRef();
  const [fl,setFl]=useState({q:"",area:"",status:"",adv:"",de:"",ate:""});
  const setF=(k,v)=>setFl(f=>({...f,[k]:v}));
  const isoUpload=c=>{const m=(c.dataUpload||"").match(/(\d{2})\/(\d{2})\/(\d{4})/);return m?`${m[3]}-${m[2]}-${m[1]}`:"";};
  const advs=[...new Set(contracts.map(c=>c.advogado).filter(Boolean))].sort();
  const visiveis=contracts.filter(c=>{
    if(fl.q&&!semAcento(`${c.cliente} ${c.numeroProcesso}`).includes(semAcento(fl.q.trim())))return false;
    if(fl.area&&c.areaAtuacao!==fl.area)return false;
    if(fl.status&&c.status!==fl.status)return false;
    if(fl.adv&&c.advogado!==fl.adv)return false;
    if(fl.de||fl.ate){const d=isoUpload(c);if(!d)return false;if(fl.de&&d<fl.de)return false;if(fl.ate&&d>fl.ate)return false;}
    return true;
  }).sort((a,b)=>{
    const chave={cliente:c=>(c.cliente||"").trim(),status:c=>STATUS_CFG[c.status]?.label||c.status||"",data:c=>isoUpload(c)};
    let r=String(chave[ordC.k](a)).localeCompare(String(chave[ordC.k](b)),"pt-BR",{numeric:true});
    if(r===0)r=(a.cliente||"").localeCompare(b.cliente||"","pt-BR");
    return r*ordC.dir;
  });
  const filtrando=Object.values(fl).some(Boolean);

  async function processFile(file){
    setError("");setLoading(true);setLoadMsg("Lendo arquivo...");
    try{
      const isPdf=file.type==="application/pdf",isDocx=file.name.toLowerCase().endsWith(".docx");
      if(!isPdf&&!isDocx)throw new Error("Use PDF ou .docx");
      let messages;
      if(isPdf){setLoadMsg("Enviando para IA...");const b64=await new Promise((r,j)=>{const x=new FileReader();x.onload=()=>r(x.result.split(",")[1]);x.onerror=j;x.readAsDataURL(file);});messages=[{role:"user",content:[{type:"document",source:{type:"base64",media_type:"application/pdf",data:b64}},{type:"text",text:AI_PROMPT}]}];}
      else{setLoadMsg("Extraindo Word...");const text=await new Promise((r,j)=>{const x=new FileReader();x.onload=async e=>{try{r((await mammoth.extractRawText({arrayBuffer:e.target.result})).value);}catch(err){j(err);}};x.onerror=j;x.readAsArrayBuffer(file);});messages=[{role:"user",content:`${AI_PROMPT}\n\n---\n${text}`}];}
      if(!getAntKey())throw new Error("Chave da IA não configurada (veja Config. → Chave da IA).");setLoadMsg("IA analisando...");
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":getAntKey(),"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:800,messages})});
      const data=await res.json();const txt=data.content?.find(b=>b.type==="text")?.text??"{}";
      const p=JSON.parse(txt.replace(/```json|```/g,"").trim());
      setContracts(prev=>[{...newC(),id:genId(),nomeArquivo:file.name,advogado:p.advogado||ADV_PRINCIPAL,cliente:p.cliente||"",telefone:p.telefone||"",numeroProcesso:p.numeroProcesso||"",areaAtuacao:p.areaAtuacao||"Cível",valorTotal:p.valorTotal||"",formaPagamento:p.formaPagamento||"",totalParcelas:parseInt(p.totalParcelas)||1,valorParcela:p.valorParcela||"",prazos:p.prazos||"",observacoes:p.observacoes||""},...prev]);
    }catch(e){setError(e.message||"Erro.");}finally{setLoading(false);setLoadMsg("");}
  }
  function saveNew(){if(!nd.cliente||!nd.cliente.trim()){notify("Informe o nome do cliente para salvar o contrato.");return;}const novo={...nd,id:genId(),dataUpload:new Date().toLocaleDateString("pt-BR")};setContracts(p=>[novo,...p]);setShowNew(false);setNd(newC());sA2({nome:"",pct:""});notify("Contrato cadastrado. Use os botões de documento na linha para gerar contrato, procuração ou declaração.");}
  function openM(c){setModal(c);setSent({causa:"",data:""});setEditData({...c});setEditMode(false);sA({nome:"",pct:""});sS({mes:new Date().getMonth()+1,ano:new Date().getFullYear(),valor:"",descricao:"",pago:false});}
  function saveEdit(){setContracts(p=>p.map(c=>c.id===editData.id?{...editData}:c));setModal({...editData});setEditMode(false);}
  async function lancarExito(){
    const perc=pctNum(modal.percExito), causa=valorNum(sent.causa);
    if(!(perc>0)){notify("Informe a % de êxito no cadastro do contrato (Editar).");return;}
    if(!(causa>0)||!sent.data){notify("Informe o valor da causa e a data da sentença.");return;}
    const DESC="Honorários de êxito (sentença)";
    if((modal.schedule||[]).some(x=>x.descricao===DESC)&&!await askConfirm("Já existe honorário de êxito lançado. Substituir pelo novo valor?"))return;
    const [y,m,d]=sent.data.split("-").map(Number);
    const valorE=Math.round(causa*perc)/100; // causa em reais × % → reais com centavos
    const linha={id:genId(),ano:y,mes:m,dia:d,valor:valorE,descricao:DESC,pago:false};
    const upd={...modal,valorCausa:String(causa),dataSentenca:sent.data,valorExito:String(valorE),
      schedule:[...(modal.schedule||[]).filter(x=>x.descricao!==DESC),linha]};
    setContracts(p=>p.map(c=>c.id===upd.id?upd:c));setModal(upd);setSent({causa:"",data:""});
    notify("Honorário de êxito lançado: "+fmt(valorE));
  }
  function cobrar(){const m=mensagemCobranca(modal);if(!m){notify("Nenhuma parcela em atraso neste contrato.");return;}setCobr(m);}
  function abrirWhatsCobranca(){
    if(!cobr.telefone){notify("Este contrato não tem telefone. Cadastre o telefone do cliente antes.");return;}
    window.open(waLink(cobr.telefone)+"?text="+encodeURIComponent(cobr.texto),"_blank","noopener");
  }
  function updSt(id,status){setContracts(p=>p.map(c=>c.id===id?{...c,status}:c));if(modal?.id===id)setModal(s=>({...s,status}));}
  async function del(id){if(!await askConfirm("Remover este contrato?"))return;setContracts(p=>p.filter(c=>c.id!==id));setModal(null);}
  const tot=contracts.reduce((s,c)=>s+totalContrato(c),0);

  return(
    <div>
      <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap"}}>
        <StatCard T={T} label="Contratos" value={contracts.length}/>
        <StatCard T={T} label="Pendentes" value={contracts.filter(c=>c.status==="pendente").length} color="#f59e0b"/>
        <StatCard T={T} label="Em Pagamento" value={contracts.filter(c=>c.status==="em_pagamento").length} color="#3b82f6"/>
        <StatCard T={T} label="Quitados" value={contracts.filter(c=>c.status==="pago"||c.status==="pago_pendente").length} color="#10b981"/>
        <StatCard T={T} label="Carteira" sub={fmt(tot)} value=""/>
      </div>
      <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap",alignItems:"stretch"}}>
        <div onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);const f=e.dataTransfer.files?.[0];if(f)processFile(f);}} onClick={()=>!loading&&fileRef.current?.click()}
          style={{border:`2px dashed ${drag?T.accent:T.border2}`,background:drag?T.accentDim:T.card2,borderRadius:10,padding:"12px 20px",cursor:loading?"wait":"pointer",transition:"all .2s",display:"flex",alignItems:"center",gap:10,flex:"1 1 250px"}}>
          <input ref={fileRef} type="file" accept=".pdf,.docx" style={{display:"none"}} onChange={e=>{const f=e.target.files?.[0];if(f)processFile(f);e.target.value="";}}/>
          {loading?<><div className="spin" style={{width:20,height:20,border:`3px solid ${T.border2}`,borderTopColor:T.accent,borderRadius:"50%",flexShrink:0}}/><span style={{color:T.muted,fontSize:12}}>{loadMsg}</span></>:<><FileText size={22} color={T.accent}/><div><div style={{color:T.text,fontWeight:500,fontSize:13}}>Enviar Contrato (PDF / Word)</div><div style={{color:T.muted,fontSize:11}}>IA extrai dados automaticamente</div></div></>}
        </div>
        <Btn T={T} onClick={()=>setShowNew(true)} style={{whiteSpace:"nowrap",alignSelf:"center"}}>+ Cadastrar Manualmente</Btn>
      </div>
      {error&&<div style={{background:T.dangerBg,border:`1px solid ${T.dangerBorder}`,color:T.dangerText,borderRadius:8,padding:"9px 14px",marginBottom:12,fontSize:12}}>{error}</div>}
      {gerador&&<GeradorDoc T={T} modo={gerador.modo} contrato={gerador.contrato} clientesExtra={clientesExtra} setClientesExtra={setClientesExtra} parceiros={parceiros} onParceiro={id=>gerador.contrato?.id&&setContracts(p=>p.map(c=>c.id===gerador.contrato.id?{...c,parceiroId:id}:c))} onClose={()=>setGerador(null)}/>}
      {showNew&&(
        <div style={{background:T.card,border:`1px solid ${T.border2}`,borderRadius:12,padding:18,marginBottom:16}}>
          <div style={{fontSize:13,color:T.accent,fontWeight:600,marginBottom:14}}>+ Novo Contrato / Processo</div>
          <CForm T={T} data={nd} set={setNd} nA={nA2} sA={sA2} nS={nS2} sS={sS2} parceiros={parceiros} clientesCad={clientesCad}/>
          <div style={{display:"flex",gap:8,marginTop:14}}><Btn T={T} variant="secondary" onClick={()=>setShowNew(false)}>Cancelar</Btn><Btn T={T} onClick={saveNew}>Salvar</Btn></div>
        </div>
      )}
      {contracts.length>0&&(
        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"12px 14px",marginBottom:12,display:"flex",gap:10,flexWrap:"wrap",alignItems:"flex-end"}}>
          <div style={{display:"flex",alignItems:"center",gap:6,color:T.muted,fontSize:12,fontWeight:600,alignSelf:"center"}}><Filter size={15}/></div>
          <div style={{flex:"1 1 150px",minWidth:130}}><Fld T={T} label="Cliente / processo" value={fl.q} onChange={v=>setF("q",v)} ph="Buscar..."/></div>
          <div style={{flex:"1 1 130px",minWidth:120}}><Fld T={T} label="Área" value={fl.area} onChange={v=>setF("area",v)} options={[{v:"",l:"Todas"},...AREAS]}/></div>
          <div style={{flex:"1 1 150px",minWidth:140}}><Fld T={T} label="Status do pagamento" value={fl.status} onChange={v=>setF("status",v)} options={[{v:"",l:"Todos"},...Object.entries(STATUS_CFG).map(([v,c])=>({v,l:c.label}))]}/></div>
          <div style={{flex:"1 1 120px",minWidth:110}}><Fld T={T} label="Advogado" value={fl.adv} onChange={v=>setF("adv",v)} options={[{v:"",l:"Todos"},...advs]}/></div>
          <div style={{flex:"0 0 140px"}}><Fld T={T} label="Cadastro de" type="date" value={fl.de} onChange={v=>setF("de",v)}/></div>
          <div style={{flex:"0 0 140px"}}><Fld T={T} label="até" type="date" value={fl.ate} onChange={v=>setF("ate",v)}/></div>
          {filtrando&&<Btn T={T} variant="ghost" onClick={()=>setFl({q:"",area:"",status:"",adv:"",de:"",ate:""})}><FilterX size={14}/> Limpar</Btn>}
          <div style={{flexBasis:"100%",fontSize:12,color:T.muted}}>{visiveis.length} de {contracts.length} contrato{contracts.length===1?"":"s"}{filtrando&&visiveis.length>0&&<> · total filtrado <b style={{color:T.accent}}>{fmt(visiveis.reduce((a,c)=>a+fmtN(c.valorTotal),0))}</b></>}</div>
        </div>)}
      {contracts.length===0
        ?<div style={{textAlign:"center",color:T.muted,padding:"60px 0",fontSize:13}}>Nenhum contrato. Envie ou cadastre manualmente.</div>
        :visiveis.length===0
        ?<div style={{textAlign:"center",color:T.muted,padding:"40px 0",fontSize:13}}>Nenhum contrato com esses filtros.</div>
        :<div className="tbl-wrap" style={{borderRadius:10,border:`1px solid ${T.border}`}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{background:T.card2}}>{[["Área",null],["Cliente / Contato","cliente"],["Processo",null],["Valor",null],["Status","status"],["Data","data"],["",null]].map(([h,k])=><th key={h||"acoes"} onClick={k?()=>setOrdC(o=>({k,dir:o.k===k?-o.dir:1})):undefined} title={k?"Clique para ordenar":undefined} style={{padding:"9px 12px",textAlign:"left",fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",borderBottom:`1px solid ${T.border}`,fontWeight:500,whiteSpace:"nowrap",cursor:k?"pointer":"default",userSelect:"none"}}>{h}{k&&ordC.k===k&&<span style={{marginLeft:4,color:T.accent}}>{ordC.dir>0?"▲":"▼"}</span>}</th>)}</tr></thead>
            <tbody>
              {visiveis.map((c,i)=>{const st=STATUS_CFG[c.status]||STATUS_CFG.pendente;return(
                <tr key={c.id} className="row-hover" style={{background:i%2===0?T.card:T.stripe,borderBottom:`1px solid ${T.border}`}}>
                  <td style={{padding:"10px 12px"}}><ABadge area={c.areaAtuacao}/>{c.objeto&&<div style={{fontSize:11,color:T.muted,marginTop:4,maxWidth:260}}>{c.objeto}</div>}</td>
                  <td style={{padding:"10px 12px"}}><div style={{fontWeight:500,color:T.strong,fontSize:13}}><ClienteLink nome={c.cliente}/></div>{c.telefone&&<div style={{marginTop:2}}><PhoneLink phone={c.telefone}/></div>}</td>
                  <td style={{padding:"10px 12px",fontSize:11,color:T.muted,maxWidth:130,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title={c.numeroProcesso}>{c.numeroProcesso||"—"}</td>
                  <td style={{padding:"10px 12px",color:T.accent,fontWeight:700}}>
                    {c.tipoHonor==="exito"&&!c.valorExito?<span style={{color:T.muted,fontWeight:500}}>a apurar</span>:fmt(totalContrato(c))}
                    {(()=>{const pv=proximaVincenda(c);return pv&&<div style={{fontSize:11,fontWeight:500,color:T.warnText||T.muted,marginTop:2,whiteSpace:"nowrap"}}>Próx. parcela: {fmt(pv.valor)} · {MFS[pv.mes-1]}/{pv.ano}</div>;})()}
                    {c.pagamentoFuturo&&<div style={{fontSize:11,color:T.muted,marginTop:3}}>pagamento futuro</div>}
                    {valorAtrasado(c)>0&&<div style={{marginTop:4}}>
                      <div style={{fontSize:11,color:"#dc2626",fontWeight:700,whiteSpace:"nowrap"}}>Em atraso: {fmt(valorAtrasado(c))}</div>
                      <button type="button" className="bhov" title="Cobrar pelo WhatsApp" onClick={()=>setCobr(mensagemCobranca(c))} style={{marginTop:3,background:"#25d36622",color:"#25d366",border:"1px solid #25d36655",borderRadius:6,padding:"2px 7px",fontSize:10,cursor:"pointer",fontWeight:600,whiteSpace:"nowrap"}}><MessageCircle size={11} style={{verticalAlign:"-1px"}}/> cobrar no WhatsApp</button>
                    </div>}
                  </td>
                  <td style={{padding:"10px 12px",whiteSpace:"nowrap"}}><StatusIcon status={c.status} size={15}/> <select value={c.status} onChange={e=>updSt(c.id,e.target.value)} style={{background:T.card2,color:st.color,border:`1px solid ${st.color}55`,borderRadius:6,padding:"3px 8px",fontSize:11,fontFamily:"var(--font-ui)",cursor:"pointer",appearance:"none"}}>{Object.entries(STATUS_CFG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select></td>
                  <td style={{padding:"10px 12px",color:T.muted,fontSize:11,whiteSpace:"nowrap"}}>{c.dataUpload}</td>
                  <td style={{padding:"10px 12px"}}><div style={{display:"flex",gap:5}}>
                    <button className="bhov" title="Gerar contrato (Word)" onClick={()=>setGerador({modo:"contrato",contrato:c})} style={{background:T.successBg||T.infoBg,border:"none",borderRadius:5,padding:"5px 9px",fontSize:13}}><FileText size={14}/></button>
                    <button className="bhov" title="Gerar procuração (Word)" onClick={()=>setGerador({modo:"procuracao",contrato:c})} style={{background:T.infoBg,border:"none",borderRadius:5,padding:"5px 9px",fontSize:13}}><FileSignature size={14}/></button>
                    <button className="bhov" title="Declaração de hipossuficiência (Word)" onClick={()=>setGerador({modo:"hipo",contrato:c})} style={{background:T.infoBg,border:"none",borderRadius:5,padding:"5px 9px",fontSize:13}}><FileCheck size={14}/></button>
                    <button className="bhov" onClick={()=>openM(c)} style={{background:T.infoBg,border:"none",borderRadius:5,padding:"5px 9px",fontSize:13}}><Search size={14}/></button>
                    <button className="bhov" onClick={()=>del(c.id)} style={{background:T.dangerBg,border:"none",borderRadius:5,padding:"5px 9px",fontSize:13}}><Trash2 size={14}/></button>
                  </div></td>
                </tr>);
              })}
            </tbody>
          </table>
        </div>}
      {modal&&(
        <Modal T={T} title={modal.cliente||"Contrato"} sub={`${modal.areaAtuacao||""}${modal.numeroProcesso?" · "+modal.numeroProcesso:""}`} onClose={()=>setModal(null)}
          footer={editMode?<><Btn T={T} variant="secondary" onClick={()=>{setEditMode(false);setEditData({...modal});}}>Cancelar</Btn><Btn T={T} onClick={saveEdit}>Salvar</Btn></>:<><Btn T={T} variant="danger" onClick={()=>del(modal.id)}>Remover</Btn><Btn T={T} onClick={()=>setEditMode(true)}>Editar</Btn></>}>
          {editMode?<CForm T={T} data={editData} set={setEditData} nA={nA} sA={sA} nS={nS} sS={sS} parceiros={parceiros} clientesCad={clientesCad}/>
          :<div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
              {[["Área",<ABadge area={modal.areaAtuacao}/>],["Objeto",modal.objeto||"—"],["Tipo do processo",modal.tipoProcesso||"—"],["Advogado",modal.advogado],["Cliente",modal.cliente],["CPF",modal.cpf||"—"],["E-mail",modal.email||"—"],["Telefone",<PhoneLink phone={modal.telefone}/>],["Nº Processo",modal.numeroProcesso||"—"],["Parceiro",modal.parceiroId?`${(parceiros||[]).find(x=>x.id===modal.parceiroId)?.nome||"—"} · ${pctNum(modal.parceiroPct)}%`:"—"],["Modo de pagamento",modal.tipoPgto==="parcelado"?"Parcelado":modal.tipoPgto==="avista"?"À vista":"—"],[modal.tipoHonor==="exito"?"Honorário":"Valor Total",modal.tipoHonor==="exito"?(modal.valorExito?fmt(totalContrato(modal))+" (êxito)":"a apurar na sentença"):(modal.tipoHonor==="misto"?fmt(fmtN(modal.valorTotal))+" fixo + "+(modal.valorExito?fmt(fmtN(modal.valorExito))+" êxito":"êxito a apurar"):fmt(modal.valorTotal))],["Forma de Pgto",modal.formaPagamento||"—"],["Parcelas",modal.totalParcelas>1?`${modal.totalParcelas}× ${fmt(modal.valorParcela)}`:"À vista"],["Status",<span style={{display:"inline-flex",alignItems:"center",gap:6}}><StatusIcon status={modal.status}/>{STATUS_CFG[modal.status]?.label}</span>],["Cadastrado",modal.dataUpload]].map(([l,v])=>(
                <div key={l} style={{background:T.card2,borderRadius:8,padding:"10px 13px",border:`1px solid ${T.border}`}}><div style={{fontSize:10,color:T.muted,textTransform:"uppercase",marginBottom:3}}>{l}</div><div style={{color:T.strong,fontSize:13}}>{v||"—"}</div></div>
              ))}
              {modal.observacoes&&<div style={{gridColumn:"1/-1",background:T.card2,borderRadius:8,padding:"10px 13px",border:`1px solid ${T.border}`}}><div style={{fontSize:10,color:T.muted,textTransform:"uppercase",marginBottom:3}}>Observações</div><div style={{color:T.text,fontSize:12,whiteSpace:"pre-wrap"}}>{modal.observacoes}</div></div>}
            </div>
            {(modal.tipoHonor==="exito"||modal.tipoHonor==="misto")&&!editMode&&<div style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:"12px 14px"}}>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:8}}>Honorário de êxito · {pctNum(modal.percExito)}% sobre o valor da causa</div>
              {modal.valorExito&&<div style={{fontSize:12,color:T.text,marginBottom:8}}>Lançado: causa {fmt(fmtN(modal.valorCausa))} em {fmtDt(modal.dataSentenca)} → honorário {fmt(fmtN(modal.valorExito))}</div>}
              <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
                <input placeholder="Valor da causa (R$)" value={sent.causa} onChange={e=>setSent(x=>({...x,causa:e.target.value}))} style={{width:170,background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"6px 10px",color:T.text,fontSize:12}}/>
                <input type="date" value={sent.data} onChange={e=>setSent(x=>({...x,data:e.target.value}))} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"6px 10px",color:T.text,fontSize:12}}/>
                <Btn T={T} variant="ghost" onClick={lancarExito}>{modal.valorExito?"Atualizar na sentença":"Lançar na sentença"}</Btn>
              </div>
            </div>}
            {(modal.schedule||[]).length>0&&<div><div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:8}}>Parcelas do honorário</div><TabelaHonorarios T={T} data={modal} onCobrar={modal.pagamentoFuturo?null:()=>cobrar()} onToggle={sid=>{const next=(modal.schedule||[]).map(x=>x.id===sid?alternaPago(x):x);setContracts(p=>p.map(c=>c.id===modal.id?{...c,schedule:next}:c));setModal(m=>({...m,schedule:next}));}}/></div>}
          </div>}
        </Modal>
      )}
      {cobr&&<Modal T={T} title="Cobrança pelo WhatsApp" sub={`${cobr.nome}${cobr.telefone?" · "+cobr.telefone:" · sem telefone"}`} onClose={()=>setCobr(null)} width={760}
        footer={<><Btn T={T} variant="ghost" onClick={()=>setCobr(null)}>Fechar</Btn><Btn T={T} onClick={abrirWhatsCobranca}><MessageCircle size={14}/> Abrir no WhatsApp</Btn></>}>
        <div>
          <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Mensagem (pode editar antes de enviar)</div>
          <textarea value={cobr.texto} onChange={e=>setCobr(x=>({...x,texto:e.target.value}))} rows={20} style={{width:"100%",minHeight:420,background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"12px 14px",color:T.text,fontFamily:"var(--font-ui)",fontSize:13,lineHeight:1.55,resize:"vertical",boxSizing:"border-box"}}/>
        </div>
      </Modal>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB PAGAMENTOS — redesigned
═══════════════════════════════════════════════════════ */
const fmtDt=iso=>iso?iso.split("-").reverse().join("/"):"";
const toISO0=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};
function PlanilhaPag({T,contracts,setContracts,manual,setManual,parceiros,mes,setMes,ano,setAno,onLista}){
  const now=new Date();const cur=now.getFullYear()*12+now.getMonth()+1;
  const [soDebito,setSoDebito]=useState(false);
  const nomeParc=c=>{const p=(parceiros||[]).find(x=>x.id===c.parceiroId);const n=[];if(p?.nome)n.push(p.nome);return n.join(", ");};
  const percC=c=>(c.parceiroId?pctNum(c.parceiroPct):0);
  const rows=[
    ...contracts.flatMap(c=>(c.schedule||[]).map(s=>({k:"s"+s.id,t:"s",cid:c.id,id:s.id,mes:s.mes,ano:s.ano,dia:s.dia,av:s.avisoEm,cliente:c.cliente,tel:c.telefone,parc:nomeParc(c),valor:fmtN(s.valor),perc:percC(c),pago:!!s.pago,dp:s.dataPgto,desc:s.descricao}))),
    ...manual.map(p=>({k:"m"+p.id,t:"m",id:p.id,mes:p.mes,ano:p.ano,dia:p.dia,av:p.avisoEm,cliente:p.cliente,tel:p.telefone,parc:p.temParceria?(p.coAdvogado||""):"",valor:fmtN(p.valor),perc:p.temParceria?pctNum(p.percCoAdv):0,pago:!!p.pago,dp:p.dataPgto,desc:p.descricao}))
  ];
  const ym=r=>r.ano*12+r.mes;
  const ord=(a,b)=>ym(a)-ym(b)||(a.dia||99)-(b.dia||99)||a.cliente.localeCompare(b.cliente);
  const doMes=rows.filter(r=>r.mes===mes&&r.ano===ano).sort(ord);
  const vis=soDebito?doMes.filter(r=>!r.pago):doMes;
  const atras=rows.filter(r=>!r.pago&&ym(r)<cur).sort(ord);
  const sum=l=>l.reduce((s,r)=>s+r.valor,0);
  const juli=r=>r.valor*(100-r.perc)/100;
  const hoje0=new Date();hoje0.setHours(0,0,0,0);
  const diasPara=r=>r.dia?Math.round((new Date(r.ano,r.mes-1,r.dia)-hoje0)/864e5):null;
  function avisar(r){
    const d=diasPara(r);const nome=(r.cliente||"").trim().split(/\s+/)[0];
    const dt=r.dia?`${String(r.dia).padStart(2,"0")}/${String(r.mes).padStart(2,"0")}/${r.ano}`:`${MFL[r.mes-1]}/${r.ano}`;
    const ref=r.desc?` referente a ${r.desc}`:" de honorários";
    const msg=d!==null&&d<0||(!r.dia&&r.ano*12+r.mes<cur)
      ?`Olá, ${nome}! Aqui é do escritório Juliana Savi Advocacia. Consta em aberto o valor de ${fmt(r.valor)}${ref}, com vencimento em ${dt}. Poderia nos informar a previsão de pagamento? Qualquer dúvida, estamos à disposição.`
      :`Olá, ${nome}! Aqui é do escritório Juliana Savi Advocacia. Lembramos que o valor de ${fmt(r.valor)}${ref} vence em ${dt}. Qualquer dúvida, estamos à disposição.`;
    const dg=String(r.tel||"").replace(/\D/g,"");if(!dg){notify("Cliente sem telefone cadastrado.");return;}
    window.open(`https://wa.me/${dg.length<=11?"55"+dg:dg}?text=${encodeURIComponent(msg)}`,"_blank");
    upd(r,x=>({...x,avisoEm:toISO0()}));
  }
  function upd(r,f){
    if(r.t==="s")setContracts(p=>p.map(c=>c.id===r.cid?{...c,schedule:c.schedule.map(s=>s.id===r.id?f(s):s)}:c));
    else setManual(p=>p.map(x=>x.id===r.id?f(x):x));
  }
  const [parcial,setParcial]=useState(null);
  function salvarParcial(r){
    const v=fmtN(parcial.v);
    if(!(v>0)||v>=r.valor){notify("Informe um valor menor que o da parcela. Para o valor inteiro, use \"Dar baixa\".");return;}
    const resto=Math.round((r.valor-v)*100)/100;const base=(r.desc||"Parcela").replace(/ \((parcial|saldo)\)$/,"");
    const pg=x=>({...x,valor:v,pago:true,dataPgto:toISO0(),descricao:base+" (parcial)"});
    const sd=x=>({...x,id:genId(),valor:resto,pago:false,dataPgto:"",descricao:base+" (saldo)"});
    if(r.t==="s")setContracts(p=>p.map(c=>c.id===r.cid?{...c,schedule:c.schedule.flatMap(s=>s.id===r.id?[pg(s),sd(s)]:[s])}:c));
    else setManual(p=>p.flatMap(x=>x.id===r.id?[pg(x),sd(x)]:[x]));
    setParcial(null);
  }
  function tog(r){
    const f=alternaPago;
    if(r.t==="s")setContracts(p=>p.map(c=>c.id===r.cid?{...c,schedule:c.schedule.map(s=>s.id===r.id?f(s):s)}:c));
    else setManual(p=>p.map(x=>x.id===r.id?f(x):x));
  }
  function setDia(r,v){
    const d=Math.max(0,Math.min(31,parseInt(v)||0))||undefined;
    if(r.t==="s")setContracts(p=>p.map(c=>c.id===r.cid?{...c,schedule:c.schedule.map(s=>s.id===r.id?{...s,dia:d}:s)}:c));
    else setManual(p=>p.map(x=>x.id===r.id?{...x,dia:d}:x));
  }
  function setDp(r,v){
    if(r.t==="s")setContracts(p=>p.map(c=>c.id===r.cid?{...c,schedule:c.schedule.map(s=>s.id===r.id?{...s,dataPgto:v}:s)}:c));
    else setManual(p=>p.map(x=>x.id===r.id?{...x,dataPgto:v}:x));
  }
  const mm=Array.from({length:12},(_,i)=>{const l=rows.filter(r=>r.ano===ano&&r.mes===i+1);return{e:sum(l),r:sum(l.filter(x=>x.pago))};});
  const maxM=Math.max(1,...mm.map(x=>x.e));
  const nav=(d)=>{let m=mes+d,a=ano;if(m<1){m=12;a--;}if(m>12){m=1;a++;}setMes(m);setAno(a);};
  const nb={background:T.card2,border:"none",fontSize:20,cursor:"pointer",color:T.accent,padding:"2px 10px",lineHeight:1,borderRadius:6,fontWeight:700};
  const th={textAlign:"left",fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.07em",padding:"8px 10px",borderBottom:`1px solid ${T.border2}`,whiteSpace:"nowrap"};
  const td={padding:"8px 10px",fontSize:13,color:T.text,borderBottom:`1px solid ${T.border}`,verticalAlign:"middle"};
  const Tabela=({list,atraso})=>(
    <div className="tbl-wrap" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12}}>
      <table style={{width:"100%",borderCollapse:"collapse",minWidth:640}}>
        <thead><tr><th style={th}>Vencimento</th><th style={th}>Cliente</th><th style={th}>Parceria</th><th style={{...th,textAlign:"right"}}>Valor da parcela</th><th style={{...th,textAlign:"right"}}>Juliana</th><th style={th}>Data do pagamento</th><th style={th}></th></tr></thead>
        <tbody>
          {list.length===0&&<tr><td colSpan={7} style={{...td,textAlign:"center",color:T.muted,padding:24}}>{atraso?"Nenhuma parcela em atraso.":"Nenhum lançamento neste mês."}</td></tr>}
          {list.map(r=>(
            <tr key={r.k} style={{background:r.pago?T.successBg+"55":"transparent"}}>
              <td style={{...td,whiteSpace:"nowrap"}}>
                <input type="text" inputMode="numeric" maxLength={2} value={r.dia||""} placeholder="dd" onChange={e=>setDia(r,e.target.value)} style={{width:38,background:T.inp,border:`1px solid ${T.border2}`,borderRadius:5,padding:"3px 4px",color:T.text,fontSize:12,textAlign:"center"}}/>
                <span style={{color:T.muted}}>/{String(r.mes).padStart(2,"0")}/{r.ano}</span>
                {!r.pago&&(()=>{const d=diasPara(r);return d!==null&&d>=0&&d<=7?<span title={d===0?"Vence hoje":`Vence em ${d} dia${d>1?"s":""}`} style={{marginLeft:6,color:T.warnText,display:"inline-flex",verticalAlign:"middle",alignItems:"center",gap:2,fontSize:11,fontWeight:700}}><BellRing size={14}/>{d===0?"hoje":d+"d"}</span>:null;})()}
              </td>
              <td style={td}>{r.cliente}{r.desc&&<div style={{fontSize:11,color:T.muted}}>{r.desc}</div>}</td>
              <td style={{...td,color:T.infoText}}>{r.parc||<span style={{color:T.muted}}>—</span>}</td>
              <td style={{...td,textAlign:"right",fontWeight:600}}>{fmt(r.valor)}</td>
              <td style={{...td,textAlign:"right",color:T.successText,fontWeight:600}}>{fmt(juli(r))}</td>
              <td style={td}>{parcial?.k===r.k?<span style={{display:"inline-flex",gap:4,alignItems:"center"}}><input autoFocus placeholder="Valor recebido" value={parcial.v} onChange={e=>setParcial({k:r.k,v:e.target.value})} onKeyDown={e=>{if(e.key==="Enter")salvarParcial(r);if(e.key==="Escape")setParcial(null);}} style={{width:110,background:T.inp,border:`1px solid ${T.accent}`,borderRadius:5,padding:"3px 6px",color:T.text,fontSize:12}}/><button className="bhov" onClick={()=>salvarParcial(r)} style={{background:T.successBg,color:T.successText,border:`1px solid ${T.border2}`,borderRadius:5,padding:"3px 8px",fontSize:11,cursor:"pointer"}}>OK</button><button className="bhov" onClick={()=>setParcial(null)} style={{background:"none",border:"none",color:T.muted,cursor:"pointer",fontSize:12}}>✕</button></span>:r.pago?<input type="date" value={r.dp||""} onChange={e=>setDp(r,e.target.value)} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:5,padding:"3px 6px",color:T.text,fontSize:12}}/>:<span style={{color:atraso?T.warnText:T.muted,fontSize:12}}>{atraso?"em atraso":"pendente"}{r.av&&<span style={{display:"block",fontSize:10,color:"#16a34a"}}>avisado em {fmtDt(r.av).slice(0,5)}</span>}</span>}</td>
              <td style={{...td,whiteSpace:"nowrap"}}>{!r.pago&&<button className="bhov" title="Avisar o cliente pelo WhatsApp" onClick={()=>avisar(r)} style={{background:"#22c55e22",border:"1px solid #22c55e44",borderRadius:6,padding:"4px 8px",color:"#16a34a",cursor:"pointer",marginRight:6,verticalAlign:"middle"}}><MessageCircle size={14}/></button>}{!r.pago&&<button className="bhov" title="Registrar pagamento de parte do valor" onClick={()=>setParcial({k:r.k,v:""})} style={{background:T.card2,color:T.muted,border:`1px solid ${T.border2}`,borderRadius:6,padding:"4px 8px",fontSize:11,cursor:"pointer",marginRight:6}}>Parcial</button>}<button className="bhov" onClick={()=>tog(r)} style={{background:r.pago?T.successBg:T.card2,color:r.pago?T.successText:T.accent,border:`1px solid ${T.border2}`,borderRadius:6,padding:"4px 10px",fontSize:11,cursor:"pointer",whiteSpace:"nowrap"}}>{r.pago?"✓ Pago":"Dar baixa"}</button></td>
            </tr>
          ))}
        </tbody>
        {list.length>0&&<tfoot><tr><td colSpan={3} style={{...td,fontWeight:700}}>Total</td><td style={{...td,textAlign:"right",fontWeight:700}}>{fmt(sum(list))}</td><td style={{...td,textAlign:"right",fontWeight:700,color:T.successText}}>{fmt(list.reduce((s,r)=>s+juli(r),0))}</td><td colSpan={2} style={td}></td></tr></tfoot>}
      </table>
    </div>
  );
  const rec=sum(doMes.filter(r=>r.pago)),pend=sum(doMes)-rec;
  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{display:"flex",alignItems:"center",gap:6,background:T.card,border:`1px solid ${T.border2}`,borderRadius:10,padding:"4px 8px"}}>
          <button className="bhov" onClick={()=>nav(-1)} style={nb}>‹</button>
          <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:18,fontWeight:600,color:T.strong,minWidth:130,textAlign:"center"}}>{MFL[mes-1]} {ano}</span>
          <button className="bhov" onClick={()=>nav(1)} style={nb}>›</button>
        </div>
        <Btn T={T} variant="secondary" onClick={()=>{setMes(now.getMonth()+1);setAno(now.getFullYear());}}>Hoje</Btn>
        <label style={{display:"flex",gap:6,alignItems:"center",fontSize:12,color:T.text,cursor:"pointer"}}><input type="checkbox" checked={soDebito} onChange={e=>setSoDebito(e.target.checked)} style={{accentColor:T.accent}}/>Só em débito</label>
        <div style={{flex:1}}/>
        <Btn T={T} variant="secondary" onClick={onLista}>Ver lista / novo pagamento</Btn>
      </div>
      <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:16}}>
        {[["A receber no mês",sum(doMes),T.accent],["Recebido",rec,T.successText],["Em débito no mês",pend,T.warnText],["Atrasados (meses anteriores)",sum(atras),"#dc2626"]].map(([l,v,c])=>(
          <div key={l} style={{flex:"1 1 150px",background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"12px 16px"}}>
            <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.07em"}}>{l}</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:24,fontWeight:700,color:c}}>{fmt(v)}</div>
          </div>))}
      </div>
      {Tabela({list:vis})}
      <div style={{margin:"22px 0 8px",background:T.card2,borderRadius:8,padding:"8px 14px",fontSize:12,fontWeight:700,letterSpacing:"0.1em",color:T.muted,textAlign:"center"}}>ATRASADOS</div>
      {Tabela({list:atras,atraso:true})}
      <div style={{margin:"22px 0 8px",fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em"}}>Fluxo de entrada · {ano} (clique no mês)</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(72px,1fr))",gap:8}}>
        {mm.map((x,i)=>(
          <button key={i} className="bhov" onClick={()=>setMes(i+1)} style={{background:i+1===mes?T.accent+"22":T.card,border:`1px solid ${i+1===mes?T.accent:T.border}`,borderRadius:10,padding:"8px 6px",cursor:"pointer",textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"space-between"}}>
            <div style={{fontSize:11,color:T.muted}}>{MFS[i]}</div>
            <div style={{height:44,display:"flex",alignItems:"flex-end",justifyContent:"center",margin:"6px 0"}}>
              <div style={{width:22,height:`${Math.round(x.e/maxM*100)}%`,minHeight:x.e?3:0,background:T.border2,borderRadius:3,position:"relative",overflow:"hidden"}}><div style={{position:"absolute",bottom:0,left:0,right:0,height:`${x.e?x.r/x.e*100:0}%`,background:T.accent}}/></div>
            </div>
            <div style={{fontSize:11,color:T.strong,fontWeight:600}}>{fmt(x.e)}</div>
          </button>))}
      </div>
    </div>
  );
}
function TabPagamentos({T,contracts,setContracts,manual,setManual,parceiros}){
  const now=new Date();
  const [mes,setMes]=useState(now.getMonth()+1);const [ano,setAno]=useState(now.getFullYear());
  const [showForm,setShowForm]=useState(false);const [form,setForm]=useState(newP());const [editId,setEditId]=useState(null);
  const [view,setView]=useState("planilha");
  const years=Array.from({length:6},(_,i)=>now.getFullYear()-2+i);

  const schedE=contracts.flatMap(c=>(c.schedule||[]).filter(s=>s.mes===mes&&s.ano===ano).map(s=>({...s,_t:"s",contrato:c})));
  const manE=manual.filter(p=>p.mes===mes&&p.ano===ano).map(p=>({...p,_t:"m"}));
  const all=[...schedE,...manE];
  const totE=all.reduce((s,e)=>s+fmtN(e.valor),0);
  const totR=all.filter(e=>e.pago).reduce((s,e)=>s+fmtN(e.valor),0);
  const pct=totE>0?Math.round(totR/totE*100):0;
  const noSch=contracts.filter(c=>c.status==="em_pagamento"&&!(c.schedule||[]).some(s=>s.mes===mes&&s.ano===ano));

  function togS(cid,sid){setContracts(p=>p.map(c=>c.id===cid?{...c,schedule:c.schedule.map(s=>s.id===sid?alternaPago(s):s)}:c));}
  function togM(id){setManual(p=>p.map(x=>x.id===id?alternaPago(x):x));}
  function saveForm(){
    if(!form.cliente||!form.valor)return;
    if(form.pago&&!form.dataPgto&&form.tipoReceita!=="Indicação"){notify("Informe a data do pagamento. Sem ela, o recebimento não aparece no Contador.");return;}
    const base={...form,valor:fmtN(form.valor)};
    // em receitas, a data do pagamento define o mês de competência
    const f=base.tipoReceita&&base.dataPgto?{...base,mes:Number(base.dataPgto.slice(5,7)),ano:Number(base.dataPgto.slice(0,4))}:base;
    if(editId){setManual(p=>p.map(x=>x.id===editId?{...f,id:editId}:x));}
    else setManual(p=>[...p,{...f,id:genId(),dataLancamento:new Date().toLocaleDateString("pt-BR")}]);
    setForm(newP());setEditId(null);setShowForm(false);
  }
  function editE(e){setForm({...e,valor:valorCampo(e.valor)});setEditId(e.id);setShowForm(true);}
  async function delM(id){if(!await askConfirm("Remover este pagamento?"))return;setManual(p=>p.filter(x=>x.id!==id));}

  // Group by area for summary
  const byArea={};all.forEach(e=>{const a=e._t==="s"?e.contrato.areaAtuacao:e.areaAtuacao;if(!byArea[a])byArea[a]={total:0,recebido:0};byArea[a].total+=fmtN(e.valor);if(e.pago)byArea[a].recebido+=fmtN(e.valor);});

  if(view==="planilha")return <PlanilhaPag T={T} contracts={contracts} setContracts={setContracts} manual={manual} setManual={setManual} parceiros={parceiros} mes={mes} setMes={setMes} ano={ano} setAno={setAno} onLista={()=>setView("lista")}/>;
  return(
    <div>
      {/* header */}
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{display:"flex",alignItems:"center",gap:4,background:T.card,border:`1px solid ${T.border2}`,borderRadius:10,padding:"4px 8px"}}>
          <button className="bhov nav-arrow" onClick={()=>{let m=mes-1,a=ano;if(m<1){m=12;a--;}setMes(m);setAno(a);}} style={{background:T.card2,border:"none",fontSize:20,cursor:"pointer",color:T.accent,padding:"2px 8px",lineHeight:1,borderRadius:6,fontWeight:700}}>‹</button>
          <select value={mes} onChange={e=>setMes(Number(e.target.value))} style={{background:"transparent",border:"none",color:T.strong,fontFamily:"'Cormorant Garamond',serif",fontSize:18,fontWeight:600,cursor:"pointer",outline:"none"}}>{MFL.map((m,i)=><option key={i} value={i+1}>{m}</option>)}</select>
          <button className="bhov nav-arrow" onClick={()=>{let m=mes+1,a=ano;if(m>12){m=1;a++;}setMes(m);setAno(a);}} style={{background:T.card2,border:"none",fontSize:20,cursor:"pointer",color:T.accent,padding:"2px 8px",lineHeight:1,borderRadius:6,fontWeight:700}}>›</button>
          <span style={{color:T.border2,margin:"0 4px",fontSize:16}}>|</span>
          <button className="bhov nav-arrow" onClick={()=>setAno(a=>a-1)} style={{background:T.card2,border:"none",fontSize:16,cursor:"pointer",color:T.accent,padding:"2px 8px",lineHeight:1,borderRadius:6,fontWeight:700}}>‹</button>
          <span style={{color:T.strong,fontFamily:"'Cormorant Garamond',serif",fontSize:18,fontWeight:600,minWidth:44,textAlign:"center"}}>{ano}</span>
          <button className="bhov nav-arrow" onClick={()=>setAno(a=>a+1)} style={{background:T.card2,border:"none",fontSize:16,cursor:"pointer",color:T.accent,padding:"2px 8px",lineHeight:1,borderRadius:6,fontWeight:700}}>›</button>
        </div>
        <div style={{flex:1}}/>
        <Btn T={T} variant="secondary" onClick={()=>setView("planilha")}>Ver planilha</Btn>
        <Btn T={T} onClick={()=>{setEditId(null);setForm({...newP(),mes,ano});setShowForm(true);}}>+ Novo Pagamento</Btn>
      </div>

      {/* hero summary */}
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:"20px 24px",marginBottom:16,display:"flex",gap:24,flexWrap:"wrap",alignItems:"center"}}>
        <div style={{flex:"0 0 auto"}}>
          <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Total Esperado</div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:38,fontWeight:700,color:T.accent,lineHeight:1}}>{fmt(totE)}</div>
          <div style={{fontSize:12,color:T.muted,marginTop:4}}>{all.length} lançamento{all.length!==1?"s":""} · {MFL[mes-1]} {ano}</div>
        </div>
        <div style={{flex:1,minWidth:180}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
            <span style={{fontSize:12,color:T.successText,fontWeight:600}}>Recebido: {fmt(totR)}</span>
            <span style={{fontSize:12,color:T.warnText,fontWeight:600}}>Pendente: {fmt(totE-totR)}</span>
          </div>
          <div style={{height:12,background:T.border,borderRadius:6,overflow:"hidden",position:"relative"}}>
            <div style={{width:`${pct}%`,height:"100%",background:pct===100?"#10b981":T.accent,borderRadius:6,transition:"width .5s"}}/>
          </div>
          <div style={{textAlign:"center",marginTop:6,fontSize:13,color:T.muted,fontWeight:600}}>{pct}% recebido</div>
        </div>
      </div>

      {/* by area pills */}
      {Object.keys(byArea).length>0&&(
        <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
          {Object.entries(byArea).map(([area,v])=>{const c=AREA_COLORS[area]||"#94a3b8";return(
            <div key={area} style={{background:c+"18",border:`1px solid ${c}44`,borderRadius:10,padding:"8px 14px",display:"flex",flexDirection:"column",gap:3,flex:"1 1 140px"}}>
              <div style={{fontSize:10,color:c,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em"}}>{area}</div>
              <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:18,fontWeight:700,color:c}}>{fmt(v.total)}</div>
              <div style={{height:3,background:c+"33",borderRadius:2,overflow:"hidden"}}><div style={{width:`${v.total>0?Math.round(v.recebido/v.total*100):0}%`,height:"100%",background:c}}/></div>
              <div style={{fontSize:10,color:c,opacity:.8}}>{fmt(v.recebido)} recebido</div>
            </div>
          );})}
        </div>
      )}

      {/* form */}
      {showForm&&(
        <div style={{background:T.card,border:`1px solid ${T.border2}`,borderRadius:12,padding:18,marginBottom:16}}>
          <div style={{fontSize:13,color:T.accent,fontWeight:600,marginBottom:14}}>{editId?"Editar":(form.tipoReceita?"+ Novo lançamento de receita":"+ Novo Pagamento Manual")}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
            <div style={{gridColumn:"1/-1"}}><Fld T={T} label="Tipo de lançamento" value={form.tipoReceita||""} onChange={v=>setForm(d=>({...d,tipoReceita:v,valor:v==="Indicação"?"0":d.valor}))} options={[{v:"",l:"Pagamento de honorário (contrato/parcela)"},{v:"Consulta avulsa",l:"Consulta avulsa cobrada"},{v:"Indicação",l:"Indicação (sem cobrança)"},{v:"Outra entrada",l:"Outra entrada"}]}/></div>
            <Fld T={T} label="Data do pagamento" type="date" value={form.dataPgto||""} onChange={v=>setForm(d=>({...d,dataPgto:v}))}/>
            <div style={{display:"flex",flexDirection:"column",gap:5}}><label style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em"}}>Advogado parceiro (quem enviou)</label><select value={form.parceiroId||""} onChange={e=>{const p=parceiros.find(x=>x.id===e.target.value);setForm(d=>({...d,parceiroId:p?p.id:"",coAdvogado:p?p.nome:"",temParceria:!!p,percCoAdv:p?d.percCoAdv:""}));}} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"7px 10px",color:T.text,fontFamily:"var(--font-ui)",fontSize:13}}><option value="">— nenhum (cliente direto)</option>{parceiros.filter(p=>p.ativo!==false||p.id===form.parceiroId).map(p=><option key={p.id} value={p.id}>{p.nome}</option>)}</select></div>
            <Fld T={T} label="Cliente" value={form.cliente} onChange={v=>setForm(d=>({...d,cliente:v}))}/>
            <Fld T={T} label="Advogado" value={form.advogado} onChange={v=>setForm(d=>({...d,advogado:v}))}/>
            <Fld T={T} label="Telefone / WhatsApp" value={form.telefone} onChange={v=>setForm(d=>({...d,telefone:fmtTel(v)}))} ph="(00) 00000-0000"/>
            <Fld T={T} label="Nº do Processo" value={form.numeroProcesso} onChange={v=>setForm(d=>({...d,numeroProcesso:v}))}/>
            <div style={{gridColumn:"1/-1"}}><Fld T={T} label="Área de Atuação" value={form.areaAtuacao} onChange={v=>setForm(d=>({...d,areaAtuacao:v}))} options={AREAS}/></div>
            <Fld T={T} label="Descrição / Referência" value={form.descricao} onChange={v=>setForm(d=>({...d,descricao:v}))} ph="ex: Honorários, Parcela 2/3…"/>
            <Fld T={T} label="Valor (R$)" value={form.valor} onChange={v=>setForm(d=>({...d,valor:v}))}/>
            <div style={{display:"flex",flexDirection:"column",gap:5}}><label style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em"}}>Mês</label><select value={form.mes} onChange={e=>setForm(d=>({...d,mes:Number(e.target.value)}))} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"7px 10px",color:T.text,fontFamily:"var(--font-ui)",fontSize:12}}>{MFL.map((m,i)=><option key={i} value={i+1}>{m}</option>)}</select></div>
            <Fld T={T} label="Ano" value={form.ano} onChange={v=>setForm(d=>({...d,ano:Number(v)}))} type="number"/>
            <Fld T={T} label="Forma de Pagamento" value={form.formaPagamento} onChange={v=>setForm(d=>({...d,formaPagamento:v}))} options={FORMAS}/>
            <div style={{display:"flex",alignItems:"center",gap:8,paddingTop:22}}><input type="checkbox" checked={form.pago} onChange={e=>{const on=e.target.checked,h=toISO0();setForm(d=>({...d,pago:on,dataPgto:on&&!d.dataPgto&&Number(d.mes)===Number(h.slice(5,7))&&Number(d.ano)===Number(h.slice(0,4))?h:(d.dataPgto||"")}));}} style={{accentColor:T.accent,width:16,height:16,cursor:"pointer"}}/><label style={{fontSize:12,color:T.text,cursor:"pointer"}}>Já recebido</label></div>
            {/* checkbox para ativar parceria */}
            <div style={{gridColumn:"1/-1"}}>
              <label style={{display:"flex",gap:10,alignItems:"center",cursor:"pointer",padding:"10px 14px",background:T.card2,borderRadius:8,border:`1px solid ${T.border}`}}>
                <input type="checkbox" checked={!!form.temParceria} onChange={e=>setForm(d=>({...d,temParceria:e.target.checked,coAdvogado:"",percCoAdv:""}))} style={{accentColor:T.accent,width:16,height:16,cursor:"pointer"}}/>
                <span style={{fontSize:12,color:T.text,fontWeight:500}}>Este pagamento tem parceria com outro advogado</span>
              </label>
            </div>
            {/* campos de parceria — só aparece se checkbox marcado */}
            {form.temParceria&&(
              <div style={{gridColumn:"1/-1",background:T.infoBg,borderRadius:8,border:`1px solid ${T.infoText}44`,padding:"14px 16px"}}>
                <div style={{fontSize:11,color:T.infoText,fontWeight:600,marginBottom:10,textTransform:"uppercase",letterSpacing:"0.07em"}}>Divisão de Honorários</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 120px",gap:10,marginBottom:10}}>
                  <div style={{display:"flex",flexDirection:"column",gap:5}}><label style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em"}}>Co-advogado (parceiro)</label>
                    <select value={form.parceiroId||(form.coAdvogado?"__livre":"")} onChange={e=>{const v=e.target.value;const p=parceiros.find(x=>x.id===v);setForm(d=>({...d,parceiroId:p?p.id:"",coAdvogado:p?p.nome:(v==="__livre"?d.coAdvogado:"")}));}} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"7px 10px",color:T.text,fontFamily:"var(--font-ui)",fontSize:13}}>
                      <option value="">— escolher parceiro —</option>
                      {form.coAdvogado&&!form.parceiroId&&<option value="__livre">{form.coAdvogado} (não cadastrado)</option>}
                      {parceiros.filter(p=>p.ativo!==false||p.id===form.parceiroId).map(p=><option key={p.id} value={p.id}>{p.nome}</option>)}
                    </select></div>
                  <Fld T={T} label="% do co-advogado" value={form.percCoAdv||""} onChange={v=>setForm(d=>({...d,percCoAdv:v}))} type="number" ph="ex: 40"/>
                </div>
                {form.coAdvogado&&form.percCoAdv&&fmtN(form.valor)>0&&(
                  <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                    <span style={{background:T.successBg,color:T.successText,borderRadius:6,padding:"5px 12px",fontSize:12,fontWeight:700}}>
                      {ADV_PRINCIPAL}: {100-pctNum(form.percCoAdv)}% = {fmt(fmtN(form.valor)*(100-pctNum(form.percCoAdv))/100)}
                    </span>
                    <span style={{background:T.card,color:T.infoText,borderRadius:6,padding:"5px 12px",fontSize:12,fontWeight:700,border:`1px solid ${T.infoText}44`}}>
                      {form.coAdvogado}: {form.percCoAdv}% = {fmt(fmtN(form.valor)*pctNum(form.percCoAdv)/100)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
          <div style={{display:"flex",gap:8}}><Btn T={T} variant="secondary" onClick={()=>{setShowForm(false);setEditId(null);}}>Cancelar</Btn><Btn T={T} onClick={saveForm}>Salvar</Btn></div>
        </div>
      )}

      {/* entries */}
      {all.length===0&&noSch.length===0
        ?<div style={{textAlign:"center",color:T.muted,padding:"60px 0"}}><Inbox size={38} strokeWidth={1.4} style={{margin:"0 auto 12px",display:"block"}}/>Nenhum lançamento em {MFL[mes-1]} de {ano}.</div>
        :<div style={{display:"flex",flexDirection:"column",gap:10}}>
          {all.map(e=>{
            const isSch=e._t==="s",c=isSch?e.contrato:null;
            const area=isSch?c.areaAtuacao:e.areaAtuacao;
            const aColor=AREA_COLORS[area]||"#94a3b8";
            return(
              <div key={e.id} style={{background:T.card,border:`2px solid ${e.pago?T.successText+"66":T.border}`,borderRadius:16,overflow:"hidden",transition:"border .2s",boxShadow:`0 2px 8px ${aColor}18`}}>
                {/* left accent bar */}
                <div style={{display:"flex"}}>
                  <div style={{width:5,background:e.pago?"#10b981":aColor,flexShrink:0}}/>
                  <div style={{flex:1}}>
                    {/* top: client hero */}
                    <div style={{display:"flex",alignItems:"flex-start",gap:14,padding:"16px 18px 12px"}}>
                      <input type="checkbox" checked={e.pago} onChange={()=>isSch?togS(c.id,e.id):togM(e.id)} style={{width:22,height:22,cursor:"pointer",accentColor:e.pago?"#10b981":aColor,flexShrink:0,marginTop:4}}/>
                      {/* avatar inicial */}
                      <div style={{width:46,height:46,borderRadius:12,background:aColor+"28",border:`2px solid ${aColor}44`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:700,color:aColor}}>{(isSch?c.cliente:e.cliente)?.[0]?.toUpperCase()||"?"}</span>
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        {/* nome + badges */}
                        <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginBottom:6}}>
                          <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,color:T.strong,fontWeight:700,lineHeight:1}}><ClienteLink nome={isSch?c.cliente:e.cliente}/></span>
                          <ABadge area={area}/>
                          {!isSch&&<span style={{fontSize:10,background:T.warnBg,color:T.warnText,borderRadius:4,padding:"2px 7px",fontWeight:600}}>{e.tipoReceita?(e.tipoReceita==="Indicação"?"Indicação · sem cobrança":"Receita"):"Manual"}</span>}
                        </div>
                        {/* info row */}
                        <div style={{display:"flex",gap:0,flexWrap:"wrap"}}>
                          {/* advogado */}
                          <div style={{display:"flex",alignItems:"center",gap:5,marginRight:16,marginBottom:4}}>
                            <Scale size={12} color={T.muted}/>
                            <span style={{fontSize:12,color:T.accent,fontWeight:600}}>{isSch?c.advogado:e.advogado}</span>
                          </div>
                          {/* telefone */}
                          {(isSch?c.telefone:e.telefone)&&<div style={{display:"flex",alignItems:"center",gap:4,marginRight:16,marginBottom:4}}><PhoneLink phone={isSch?c.telefone:e.telefone}/></div>}
                          {/* processo */}
                          {(isSch?c.numeroProcesso:e.numeroProcesso)&&<div style={{display:"flex",alignItems:"center",gap:4,marginRight:16,marginBottom:4}}>
                            <ClipboardList size={12} color={T.muted}/>
                            <span style={{fontSize:11,color:T.muted,fontFamily:"var(--font-ui)"}}>{isSch?c.numeroProcesso:e.numeroProcesso}</span>
                          </div>}
                          {/* descrição */}
                          {e.descricao&&<div style={{display:"flex",alignItems:"center",gap:4,marginBottom:4}}>
                            <MessageSquare size={12} color={T.muted}/>
                            <span style={{fontSize:11,color:T.muted,fontStyle:"italic"}}>{e.descricao}</span>
                          </div>}
                        </div>
                        {/* forma pagamento */}
                        {(isSch?c.formaPagamento:e.formaPagamento)&&<span style={{fontSize:10,background:T.card2,border:`1px solid ${T.border}`,borderRadius:4,padding:"2px 7px",color:T.muted}}>{isSch?c.formaPagamento:e.formaPagamento}</span>}
                      </div>
                      {/* valor + status */}
                      <div style={{textAlign:"right",flexShrink:0,display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
                        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:32,fontWeight:700,color:e.pago?"#10b981":T.accent,lineHeight:1}}>{fmt(e.valor)}</div>
                        <div style={{display:"inline-flex",alignItems:"center",gap:6,background:e.pago?"#10b98122":aColor+"18",color:e.pago?"#10b981":aColor,border:`1px solid ${e.pago?"#10b98155":aColor+"44"}`,borderRadius:8,padding:"5px 12px",fontSize:12,fontWeight:700}}>
                          {e.pago?"Recebido":"Aguardando"}
                        </div>
                        {!isSch&&<div style={{display:"flex",gap:4}}>
                          <button className="bhov" onClick={()=>editE(e)} style={{background:T.infoBg,border:"none",borderRadius:5,padding:"5px 8px",fontSize:12}}><Pencil size={14}/></button>
                          <button className="bhov" onClick={()=>delM(e.id)} style={{background:T.dangerBg,border:"none",borderRadius:5,padding:"5px 8px",fontSize:12}}><Trash2 size={14}/></button>
                        </div>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {noSch.length>0&&<div style={{background:T.warnBg,border:`1px solid ${T.warnText}44`,borderRadius:12,padding:"13px 18px"}}><div style={{fontSize:11,color:T.warnText,fontWeight:600,marginBottom:8}}>Contratos Em Pagamento sem parcela neste mês</div>{noSch.map(c=><div key={c.id} style={{fontSize:12,color:T.muted,marginBottom:4}}>· {c.cliente} — {fmt(c.valorTotal)}</div>)}</div>}
        </div>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB CUSTOS — com compensação de receita
═══════════════════════════════════════════════════════ */
function TabCustos({T,contracts,setContracts,manual,mes:curMes,ano:curAno}){
  const now=new Date();
  const [mes,setMes]=useState(now.getMonth()+1);const [ano,setAno]=useState(now.getFullYear());
  const [costs,_setCosts]=useState([]);
  const [showForm,setShowForm]=useState(false);
  const [form,setForm]=useState({descricao:"",categoria:"Condomínio",valor:"",recorrente:false,mes:now.getMonth()+1,ano:now.getFullYear(),pago:false});
  const [editId,setEditId]=useState(null);
  const [costsData,setCostsData]=useState([]);
  // costsData is passed from parent via prop; we need a different approach
  // Actually this tab receives costs and setCosts as props
  return null; // placeholder — see actual implementation below
}

// Real implementation as a named export
function CostsTab({T,contracts,manual,costs,setCosts}){
  const now=new Date();
  const [mes,setMes]=useState(now.getMonth()+1);const [ano,setAno]=useState(now.getFullYear());
  const [showForm,setShowForm]=useState(false);
  const [form,setForm]=useState({descricao:"",categoria:"Condomínio",valor:"",recorrente:false,mes:now.getMonth()+1,ano:now.getFullYear(),pago:false,dataPagamento:""});
  const [editId,setEditId]=useState(null);
  const monthly=costs.filter(c=>c.mes===mes&&c.ano===ano);
  const years=Array.from({length:6},(_,i)=>now.getFullYear()-2+i);

  // receita do mês: cronogramas pagos + pagamentos manuais pagos
  const schedRec=contracts.flatMap(c=>(c.schedule||[]).filter(s=>s.mes===mes&&s.ano===ano&&s.pago)).reduce((s,e)=>s+fmtN(e.valor),0);
  const manRec=manual.filter(p=>p.mes===mes&&p.ano===ano&&p.pago).reduce((s,p)=>s+fmtN(p.valor),0);
  const totalRec=schedRec+manRec;

  const totM=monthly.reduce((s,c)=>s+fmtN(c.valor),0);
  const totPago=monthly.filter(c=>c.pago).reduce((s,c)=>s+fmtN(c.valor),0);
  const saldo=totalRec-totM;
  const byCat=COST_CATS.map(cat=>({cat,tot:monthly.filter(c=>c.categoria===cat).reduce((s,c)=>s+fmtN(c.valor),0)})).filter(g=>g.tot>0);

  function save(){
    if(!form.descricao||!form.valor)return;
    if(editId){setCosts(p=>p.map(c=>c.id===editId?{...form,id:editId,valor:fmtN(form.valor)}:c));setEditId(null);}
    else{const base={...form,id:genId(),valor:fmtN(form.valor)};
      if(form.recorrente){const all=Array.from({length:12},(_,i)=>{let m=form.mes+i,a=form.ano;while(m>12){m-=12;a++;}return{...base,id:i===0?base.id:genId(),mes:m,ano:a};});setCosts(p=>[...p,...all]);}
      else setCosts(p=>[...p,base]);}
    setForm({descricao:"",categoria:"Condomínio",valor:"",recorrente:false,mes,ano,pago:false,dataPagamento:""});setShowForm(false);
  }
  async function delCost(id){if(!await askConfirm("Confirmar exclusão deste custo?"))return;setCosts(p=>p.filter(x=>x.id!==id));}

  const isNegativo=saldo<0;

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{display:"flex",alignItems:"center",gap:4,background:T.card,border:`1px solid ${T.border2}`,borderRadius:10,padding:"4px 8px"}}>
          <button className="bhov nav-arrow" onClick={()=>{let m=mes-1,a=ano;if(m<1){m=12;a--;}setMes(m);setAno(a);}} style={{background:T.card2,border:"none",fontSize:20,cursor:"pointer",color:T.accent,padding:"2px 8px",lineHeight:1,borderRadius:6,fontWeight:700}}>‹</button>
          <select value={mes} onChange={e=>setMes(Number(e.target.value))} style={{background:"transparent",border:"none",color:T.strong,fontFamily:"'Cormorant Garamond',serif",fontSize:18,fontWeight:600,cursor:"pointer",outline:"none"}}>{MFL.map((m,i)=><option key={i} value={i+1}>{m}</option>)}</select>
          <button className="bhov nav-arrow" onClick={()=>{let m=mes+1,a=ano;if(m>12){m=1;a++;}setMes(m);setAno(a);}} style={{background:T.card2,border:"none",fontSize:20,cursor:"pointer",color:T.accent,padding:"2px 8px",lineHeight:1,borderRadius:6,fontWeight:700}}>›</button>
          <span style={{color:T.border2,margin:"0 4px",fontSize:16}}>|</span>
          <button className="bhov nav-arrow" onClick={()=>setAno(a=>a-1)} style={{background:T.card2,border:"none",fontSize:16,cursor:"pointer",color:T.accent,padding:"2px 8px",lineHeight:1,borderRadius:6,fontWeight:700}}>‹</button>
          <span style={{color:T.strong,fontFamily:"'Cormorant Garamond',serif",fontSize:18,fontWeight:600,minWidth:44,textAlign:"center"}}>{ano}</span>
          <button className="bhov nav-arrow" onClick={()=>setAno(a=>a+1)} style={{background:T.card2,border:"none",fontSize:16,cursor:"pointer",color:T.accent,padding:"2px 8px",lineHeight:1,borderRadius:6,fontWeight:700}}>›</button>
        </div>
        <div style={{flex:1}}/>
        <Btn T={T} onClick={()=>{setEditId(null);setForm({descricao:"",categoria:"Condomínio",valor:"",recorrente:false,mes,ano,pago:false,dataPagamento:""});setShowForm(true);}}>+ Novo Custo</Btn>
      </div>

      {/* COMPENSAÇÃO — receita vs custos */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr) 1.2fr",gap:10,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{background:T.successBg,border:`1px solid ${T.successText}44`,borderRadius:12,padding:"16px 18px",textAlign:"center"}}>
          <div style={{fontSize:10,color:T.successText,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>↗ Receita Recebida</div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:700,color:T.successText}}>{fmt(totalRec)}</div>
          <div style={{fontSize:10,color:T.successText,opacity:.7,marginTop:3}}>Pagamentos confirmados</div>
        </div>
        <div style={{background:T.dangerBg,border:`1px solid ${T.dangerText}44`,borderRadius:12,padding:"16px 18px",textAlign:"center"}}>
          <div style={{fontSize:10,color:T.dangerText,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>↘ Custos do Mês</div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:700,color:T.dangerText}}>{fmt(totM)}</div>
          <div style={{fontSize:10,color:T.dangerText,opacity:.7,marginTop:3}}>Total lançado</div>
        </div>
        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"16px 18px",textAlign:"center"}}>
          <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Custos Pagos</div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:700,color:T.accent}}>{fmt(totPago)}</div>
          <div style={{fontSize:10,color:T.muted,opacity:.7,marginTop:3}}>de {fmt(totM)} total</div>
        </div>
        <div style={{background:isNegativo?T.dangerBg:T.successBg,border:`2px solid ${isNegativo?T.dangerText:T.successText}66`,borderRadius:12,padding:"16px 18px",textAlign:"center",gridRow:"1"}}>
          <div style={{fontSize:10,color:isNegativo?T.dangerText:T.successText,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>
            {isNegativo?"No Vermelho":"Resultado"}
          </div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:32,fontWeight:700,color:isNegativo?T.dangerText:T.successText}}>{fmt(saldo)}</div>
          <div style={{height:4,background:(isNegativo?T.dangerText:T.successText)+"33",borderRadius:2,margin:"8px 0 4px",overflow:"hidden"}}>
            <div style={{width:totM>0?`${Math.min(100,totalRec/totM*100)}%`:"0%",height:"100%",background:isNegativo?T.dangerText:T.successText,borderRadius:2}}/>
          </div>
          <div style={{fontSize:10,color:isNegativo?T.dangerText:T.successText,opacity:.8}}>Receita cobre {totM>0?Math.round(totalRec/totM*100):0}% dos custos</div>
        </div>
      </div>

      {byCat.length>0&&<div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>{byCat.map(g=><div key={g.cat} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 12px",flex:"1 1 100px",textAlign:"center"}}><div style={{marginBottom:3,display:"flex",justifyContent:"center",color:T.accent}}><CostIcon cat={g.cat} size={18}/></div><div style={{fontSize:12,color:T.accent,fontWeight:700}}>{fmt(g.tot)}</div><div style={{fontSize:10,color:T.muted,marginTop:1}}>{g.cat}</div></div>)}</div>}

      {showForm&&(
        <div style={{background:T.card,border:`1px solid ${T.border2}`,borderRadius:12,padding:18,marginBottom:16}}>
          <div style={{fontSize:13,color:T.accent,fontWeight:600,marginBottom:14}}>{editId?"Editar":"+ Novo Custo"}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:12}}>
            <div style={{gridColumn:"1/-1"}}><Fld T={T} label="Descrição" value={form.descricao} onChange={v=>setForm(d=>({...d,descricao:v}))}/></div>
            <Fld T={T} label="Categoria" value={form.categoria} onChange={v=>setForm(d=>({...d,categoria:v}))} options={COST_CATS}/>
            <Fld T={T} label="Valor R$" value={form.valor} onChange={v=>setForm(d=>({...d,valor:v}))}/>
            <div style={{display:"flex",flexDirection:"column",gap:5}}><label style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em"}}>Mês</label><select value={form.mes} onChange={e=>setForm(d=>({...d,mes:Number(e.target.value)}))} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"7px 10px",color:T.text,fontFamily:"var(--font-ui)",fontSize:12}}>{MFL.map((m,i)=><option key={i} value={i+1}>{m}</option>)}</select></div>
            <Fld T={T} label="Ano de referência" value={form.ano} onChange={v=>setForm(d=>({...d,ano:Number(v)}))} type="number"/>
          </div>
          <div style={{display:"flex",gap:16,alignItems:"center",marginBottom:14}}>
            <label style={{display:"flex",gap:8,alignItems:"center",cursor:"pointer",fontSize:12,color:T.text}}><input type="checkbox" checked={form.pago} onChange={e=>setForm(d=>({...d,pago:e.target.checked,dataPagamento:e.target.checked?(d.dataPagamento||hojeISO()):""}))} style={{accentColor:T.accent}}/> Já pago</label>
            {form.pago&&<Fld T={T} label="Data do pagamento" type="date" value={dataParaISO(form.dataPagamento)} onChange={v=>setForm(d=>({...d,dataPagamento:v}))}/>}
            {!editId&&<label style={{display:"flex",gap:8,alignItems:"center",cursor:"pointer",fontSize:12,color:T.text}}><input type="checkbox" checked={form.recorrente} onChange={e=>setForm(d=>({...d,recorrente:e.target.checked}))} style={{accentColor:T.accent}}/> Recorrente (12 meses)</label>}
          </div>
          <div style={{display:"flex",gap:8}}><Btn T={T} variant="secondary" onClick={()=>setShowForm(false)}>Cancelar</Btn><Btn T={T} onClick={save}>Salvar</Btn></div>
        </div>
      )}

      {monthly.length===0
        ?<div style={{textAlign:"center",color:T.muted,padding:"60px 0"}}><Building2 size={38} strokeWidth={1.4} style={{margin:"0 auto 12px",display:"block"}}/>Nenhum custo em {MFL[mes-1]} de {ano}.</div>
        :<div className="tbl-wrap" style={{borderRadius:10,border:`1px solid ${T.border}`}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{background:T.card2}}>{["","Descrição","Categoria","Valor","Pagamento","Status",""].map(h=><th key={h} style={{padding:"9px 12px",textAlign:"left",fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",borderBottom:`1px solid ${T.border}`,fontWeight:500}}>{h}</th>)}</tr></thead>
            <tbody>
              {monthly.map((c,i)=>(
                <tr key={c.id} className="row-hover" style={{background:i%2===0?T.card:T.stripe,borderBottom:`1px solid ${T.border}`}}>
                  <td style={{padding:"9px 12px"}}><input type="checkbox" checked={c.pago} onChange={()=>setCosts(p=>p.map(x=>x.id===c.id?{...x,pago:!x.pago,dataPagamento:!x.pago?hojeISO():""}:x))} style={{cursor:"pointer",accentColor:T.accent}}/></td>
                  <td style={{padding:"9px 12px",color:T.strong}}>{c.descricao}</td>
                  <td style={{padding:"9px 12px"}}><span style={{background:T.card2,border:`1px solid ${T.border2}`,borderRadius:4,padding:"2px 8px",fontSize:11,color:T.muted}}><span style={{display:"inline-flex",alignItems:"center",gap:5}}><CostIcon cat={c.categoria} size={13}/>{c.categoria}</span></span></td>
                  <td style={{padding:"9px 12px",color:T.accent,fontWeight:700}}>{fmt(c.valor)}</td>
                  <td style={{padding:"9px 12px",color:T.muted,fontSize:11}}>{c.pago?(dataParaISO(c.dataPagamento)?fmtBR(dataParaISO(c.dataPagamento)):`${MFS[c.mes-1]}/${c.ano}`):`vence ${MFS[c.mes-1]}/${c.ano}`}</td>
                  <td style={{padding:"9px 12px"}}><span style={{fontSize:11,color:c.pago?T.successText:T.dangerText,fontWeight:600}}>{c.pago?"Pago":"Pendente"}</span></td>
                  <td style={{padding:"9px 12px"}}><div style={{display:"flex",gap:5}}>
                    <button className="bhov" onClick={()=>{setForm({...c,valor:valorCampo(c.valor),dataPagamento:c.pago?(dataParaISO(c.dataPagamento)||hojeISO()):""});setEditId(c.id);setShowForm(true);}} style={{background:T.infoBg,border:"none",borderRadius:5,padding:"4px 8px",fontSize:12}}><Pencil size={14}/></button>
                    <button className="bhov" onClick={()=>delCost(c.id)} style={{background:T.dangerBg,border:"none",borderRadius:5,padding:"4px 8px",fontSize:12}}><Trash2 size={14}/></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr style={{background:T.card2,borderTop:`2px solid ${T.border2}`}}><td colSpan={3} style={{padding:"10px 12px",fontSize:11,color:T.muted,textTransform:"uppercase"}}>Total</td><td style={{padding:"10px 12px",color:T.accent,fontWeight:700,fontSize:14}}>{fmt(totM)}</td><td colSpan={3} style={{padding:"10px 12px",fontSize:11,color:T.muted}}>Pago: {fmt(totPago)} · A pagar: {fmt(totM-totPago)}</td></tr></tfoot>
          </table>
        </div>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB RELATÓRIO — gráfico de linha entrada vs saída
═══════════════════════════════════════════════════════ */
// ─── Dativos: honorários de advogado dativo (pagos pelo Estado) ───
const valorBR=valorNum;
const procNorm=s=>String(s??"").replace(/\D/g,"");
const PAGADOR_PADRAO={nome:"Estado do Paraná",cnpj:"76.416.940/0001-28"};
const DATIVA_VAZIA=()=>({id:genId(),v2:true,tipo:"Administrativo",processos:[],juizo:"",dataRecebimento:"",rraMeses:"",pagadorNome:PAGADOR_PADRAO.nome,pagadorCnpj:PAGADOR_PADRAO.cnpj,valorBruto:"",irrf:"",irpfPago:false,irpfValor:"",observacoes:""});
// Monta o registro a partir do formulário (texto → números, lista de processos limpa).
function montarDativa(f){
  const processos=(f.processos||[]).map(p=>String(p).trim()).filter(Boolean);
  return {...f,v2:true,tipo:f.tipo||"Administrativo",processos,processo:processos[0]||"",
    juizo:f.tipo==="Judicial"?String(f.juizo||"").trim():"",
    pagadorNome:String(f.pagadorNome||"").trim(),pagadorCnpj:String(f.pagadorCnpj||"").trim(),
    rraMeses:Math.max(0,Math.floor(valorBR(f.rraMeses))),
    valorBruto:valorBR(f.valorBruto),irrf:valorBR(f.irrf),
    irpfPago:!!f.irpfPago,irpfValor:f.irpfPago?valorBR(f.irpfValor):0,
    observacoes:String(f.observacoes||"").trim()};
}
// Procura o número em contratos, pagamentos manuais e outras dativas (só para aviso).
function acharProcessoEmUso(num,{contracts,manual,dativas,ignorarId}){
  const n=procNorm(num);if(!n)return null;
  const hits=[];
  contracts.forEach(c=>{if(procNorm(c.numeroProcesso)===n)hits.push(`contrato de ${c.cliente||"—"}`);});
  manual.forEach(m=>{if(procNorm(m.numeroProcesso)===n)hits.push(`pagamento de ${m.cliente||"—"}`);});
  dativas.filter(d=>d.id!==ignorarId).forEach(d=>{
    if(processosDe(d).some(p=>procNorm(p)===n))hits.push(`dativo recebido em ${d.dataRecebimento?d.dataRecebimento.split("-").reverse().join("/"):"data não informada"}`);
  });
  return hits.length?hits:null;
}
function TabDativas({T,dativas,setDativas,contracts=[],manual=[]}){
  const [form,setForm]=useState(null);
  const [editId,setEditId]=useState(null);
  const [procInput,setProcInput]=useState("");
  const anoAtual=new Date().getFullYear();
  const [anoFiltro,setAnoFiltro]=useState(anoAtual);
  const calc=form?calcDativa(montarDativa(form)):null;
  const avisos=form?(form.processos||[]).map(p=>{const h=acharProcessoEmUso(p,{contracts,manual,dativas,ignorarId:editId});return h?{p,h}:null;}).filter(Boolean):[];
  const doAno=dativas.filter(d=>anoDeData(d.dataRecebimento)===anoFiltro);
  const anosOpc=[...new Set([anoAtual,anoAtual-1,anoAtual-2,anoAtual-3,...dativas.map(d=>anoDeData(d.dataRecebimento)).filter(Boolean)])].sort((a,b)=>b-a);
  const lista=[...doAno].sort((a,b)=>String(b.dataRecebimento||"").localeCompare(String(a.dataRecebimento||"")));
  const tot=doAno.reduce((acc,d)=>{const c=calcDativa(d);acc.bruto+=c.bruto;acc.rra+=c.rra;acc.atual+=c.anoAtual;acc.irrf+=Number(d.irrf)||0;acc.irpf+=d.irpfPago?Number(d.irpfValor)||0:0;return acc;},{bruto:0,rra:0,atual:0,irrf:0,irpf:0});
  function abrirNovo(){setEditId(null);setProcInput("");setForm(DATIVA_VAZIA());}
  function abrirEdicao(d){
    setEditId(d.id);setProcInput("");
    setForm({...d,v2:true,tipo:d.tipo||"Administrativo",processos:processosDe(d),juizo:d.juizo||"",
      rraMeses:String(d.v2?(d.rraMeses||""):calcDativa(d).rraMeses),
      pagadorNome:d.pagadorNome??PAGADOR_PADRAO.nome,pagadorCnpj:d.pagadorCnpj??PAGADOR_PADRAO.cnpj,
      valorBruto:valorCampo(d.valorBruto),irrf:valorCampo(d.irrf),irpfPago:!!d.irpfPago,irpfValor:valorCampo(d.irpfValor),observacoes:d.observacoes||""});
  }
  function addProc(){
    const v=procInput.trim();if(!v)return;
    setForm(f=>({...f,processos:[...(f.processos||[]),v]}));setProcInput("");
  }
  function salvar(){
    if(!form)return;
    const reg=montarDativa(form);
    if(!calcDativa(reg).valido)return;
    if(editId)setDativas(p=>p.map(d=>d.id===editId?reg:d));
    else setDativas(p=>[...p,reg]);
    setForm(null);setEditId(null);setProcInput("");
  }
  function exportarCSV(){
    const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
    const br=v=>Number(v||0).toFixed(2).replace(".",",");
    const linhas=[["Pagador","CNPJ do pagador","Data do recebimento","Mês do recebimento","Processos","Tipo","Rendimentos (bruto)","Meses a que se refere","Total RRA","IRRF retido","IRPF pago","Observações"].map(q).join(";")];
    lista.forEach(d=>{const c=calcDativa(d);const dt=d.dataRecebimento||"";const mes=dt?MFL[Number(dt.slice(5,7))-1]:"";
      linhas.push([d.pagadorNome??PAGADOR_PADRAO.nome,d.pagadorCnpj??PAGADOR_PADRAO.cnpj,dt.split("-").reverse().join("/"),mes,processosDe(d).join(", "),d.tipo||"",br(c.bruto),c.rraMeses,br(c.rra),br(d.irrf),d.irpfPago?br(d.irpfValor):"",d.observacoes||""].map(q).join(";"));});
    const blob=new Blob(["\uFEFF"+linhas.join("\r\n")],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`dativos-rra-${anoFiltro}.csv`;document.body.appendChild(a);a.click();a.remove();
  }
  async function remover(id){if(!await askConfirm("Excluir este recebimento de dativo?"))return;setDativas(p=>p.filter(d=>d.id!==id));}
  const card=(label,val,cor)=>(
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"14px 16px",textAlign:"center"}}>
      <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>{label}</div>
      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:24,fontWeight:700,color:cor||T.accent}}>{fmt(val)}</div>
    </div>);
  const campo=(label,el)=><div style={{display:"flex",flexDirection:"column",gap:5}}><label style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em"}}>{label}</label>{el}</div>;
  const sel={background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"8px 10px",color:T.text,fontSize:13};
  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,fontWeight:600,color:T.strong}}>Dativos</div>
        <div style={{flex:1}}/>
        <select value={anoFiltro} onChange={e=>setAnoFiltro(Number(e.target.value))} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"7px 10px",color:T.text,fontSize:13}}>{anosOpc.map(a=><option key={a} value={a}>{a}</option>)}</select>
        <Btn T={T} variant="secondary" onClick={exportarCSV}>Exportar CSV (RRA)</Btn>
        <Btn T={T} onClick={abrirNovo}>+ Novo recebimento</Btn>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:10,marginBottom:16}}>
        {card("Total recebido",tot.bruto)}
        {card("Total RRA",tot.rra,"#b45309")}
        {card("Ano do recebimento",tot.atual)}
        {card("IRRF retido",tot.irrf,T.muted)}
        {card("IRPF pago",tot.irpf,"#047857")}
      </div>
      <div style={{fontSize:11,color:T.muted,marginBottom:12,lineHeight:1.5}}>
        Todo recebimento de dativo entra como RRA (rendimentos recebidos acumuladamente). Informe a quantos meses ele se refere. O IRRF e o imposto final são conferidos pelo contador.
      </div>

      {form&&(
        <div style={{background:T.card,border:`1px solid ${T.border2}`,borderRadius:12,padding:18,marginBottom:16}}>
          <div style={{fontSize:13,color:T.accent,fontWeight:600,marginBottom:14}}>{editId?"Editar recebimento":"+ Novo recebimento de dativo"}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:12}}>
            {campo("Tipo de recebimento",<select value={form.tipo} onChange={e=>setForm(d=>({...d,tipo:e.target.value}))} style={sel}>{["Administrativo","Judicial"].map(t=><option key={t} value={t}>{t}</option>)}</select>)}
            {campo("Data do recebimento (crédito)",<input type="date" value={form.dataRecebimento||""} onChange={e=>setForm(d=>({...d,dataRecebimento:e.target.value}))} style={sel}/>)}
            {campo("Meses a que se refere",<input type="number" min="1" step="1" value={form.rraMeses} onChange={e=>setForm(d=>({...d,rraMeses:e.target.value}))} style={sel}/>)}
            <Fld T={T} label="Pagador (fonte pagadora)" value={form.pagadorNome} onChange={v=>setForm(d=>({...d,pagadorNome:v}))}/>
            <Fld T={T} label="CNPJ do pagador" value={form.pagadorCnpj} onChange={v=>setForm(d=>({...d,pagadorCnpj:v}))}/>
            <div style={{gridColumn:"1/-1"}}>
              {campo(`Processos a que se refere${form.tipo==="Judicial"?" (obrigatório)":""} — digite e tecle Enter`,
                <div style={{display:"flex",flexWrap:"wrap",gap:6,alignItems:"center",background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"6px 8px"}}>
                  {(form.processos||[]).map((p,i)=><span key={i} style={{background:T.card2,border:`1px solid ${T.border2}`,borderRadius:6,padding:"3px 8px",fontSize:12,color:T.text,display:"inline-flex",gap:6,alignItems:"center"}}>{p}<button type="button" onClick={()=>setForm(f=>({...f,processos:f.processos.filter((_,j)=>j!==i)}))} style={{background:"none",border:"none",cursor:"pointer",color:T.muted,fontSize:13,lineHeight:1}}>×</button></span>)}
                  <input value={procInput} onChange={e=>setProcInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();addProc();}}} onBlur={addProc} placeholder="nº do processo" style={{flex:1,minWidth:180,background:"transparent",border:"none",outline:"none",color:T.text,fontSize:13,padding:"4px"}}/>
                </div>)}
            </div>
            {form.tipo==="Judicial"&&<Fld T={T} label="Vara / juízo" value={form.juizo} onChange={v=>setForm(d=>({...d,juizo:v}))}/>}
            <Fld T={T} label="Valor bruto R$" value={form.valorBruto} onChange={v=>setForm(d=>({...d,valorBruto:v}))}/>
            <Fld T={T} label="IRRF retido R$" value={form.irrf} onChange={v=>setForm(d=>({...d,irrf:v}))}/>
            <div style={{gridColumn:"1/-1",display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
              <label style={{display:"flex",gap:8,alignItems:"center",cursor:"pointer",padding:"8px 12px",background:T.card2,borderRadius:8,border:`1px solid ${T.border}`}}>
                <input type="checkbox" checked={!!form.irpfPago} onChange={e=>setForm(d=>({...d,irpfPago:e.target.checked,irpfValor:e.target.checked?d.irpfValor:""}))} style={{accentColor:T.accent,width:16,height:16,cursor:"pointer"}}/>
                <span style={{fontSize:12,color:T.text,fontWeight:500}}>IRPF deste valor já foi pago</span>
              </label>
              {form.irpfPago&&<div style={{width:200}}><Fld T={T} label="Valor do IRPF pago R$" value={form.irpfValor} onChange={v=>setForm(d=>({...d,irpfValor:v}))}/></div>}
            </div>
            <div style={{gridColumn:"1/-1"}}><Fld T={T} label="Observações" value={form.observacoes} onChange={v=>setForm(d=>({...d,observacoes:v}))}/></div>
          </div>
          {avisos.length>0&&(
            <div style={{fontSize:12,color:T.warnText,background:T.warnBg,borderRadius:8,padding:"10px 12px",marginBottom:12,lineHeight:1.6}}>
              {avisos.map(a=><div key={a.p}>Processo {a.p} já aparece em: {a.h.join("; ")}. Você pode salvar mesmo assim.</div>)}
            </div>
          )}
          {calc&&(calc.valido
            ?<div style={{fontSize:12,color:T.text,background:T.card2,borderRadius:8,padding:"10px 12px",marginBottom:12,lineHeight:1.6}}>
               RRA de {fmt(calc.rra)} referente a {calc.rraMeses} {calc.rraMeses===1?"mês":"meses"}
             </div>
            :<div style={{fontSize:12,color:T.dangerText,marginBottom:12}}>{calc.erro}</div>)}
          <div style={{display:"flex",gap:8}}><Btn T={T} variant="secondary" onClick={()=>{setForm(null);setEditId(null);setProcInput("");}}>Cancelar</Btn><Btn T={T} onClick={salvar}>Salvar</Btn></div>
        </div>
      )}

      {lista.length===0
        ?<div style={{textAlign:"center",color:T.muted,padding:"60px 0"}}><Scale size={38} strokeWidth={1.4} style={{margin:"0 auto 12px",display:"block"}}/>Nenhum recebimento de dativo lançado.</div>
        :<div className="tbl-wrap" style={{borderRadius:10,border:`1px solid ${T.border}`}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr>{["Pagador","Processos","Recebido em","Rendimento bruto","Meses a que se refere","Total RRA","IRRF retido","IRPF pago","Observações",""].map(h=><th key={h} style={{padding:"8px 10px",fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",textAlign:"left",background:T.card2,borderBottom:`1px solid ${T.border}`}}>{h}</th>)}</tr></thead>
            <tbody>{lista.map(d=>{const c=calcDativa(d);const procs=processosDe(d);return(
              <tr key={d.id} style={{borderBottom:`1px solid ${T.border}`}}>
                <td style={{padding:"9px 10px",fontSize:12,color:T.text}}><div>{d.pagadorNome??PAGADOR_PADRAO.nome}</div><div style={{fontSize:11,color:T.muted}}>{d.pagadorCnpj??PAGADOR_PADRAO.cnpj}</div></td>
                <td style={{padding:"9px 10px",fontSize:12,color:T.text}}><div>{procs.length?procs.join(", "):<span style={{color:T.muted}}>sem nº</span>}</div>{d.tipo==="Judicial"&&<div style={{fontSize:11,color:T.muted}}>Judicial{d.juizo?` · ${d.juizo}`:""}</div>}</td>
                <td style={{padding:"9px 10px",fontSize:12,color:T.text}}>{d.dataRecebimento?d.dataRecebimento.split("-").reverse().join("/"):"—"}</td>
                <td style={{padding:"9px 10px",fontSize:12,color:T.text,textAlign:"right"}}>{fmt(c.bruto)}</td>
                <td style={{padding:"9px 10px",fontSize:12,color:T.text,textAlign:"right"}}>{c.rraMeses>0?`${c.rraMeses} ${c.rraMeses===1?"mês":"meses"}`:"—"}</td>
                <td style={{padding:"9px 10px",fontSize:12,color:"#b45309",textAlign:"right"}}>{fmt(c.rra)}</td>
                <td style={{padding:"9px 10px",fontSize:12,color:T.muted,textAlign:"right"}}>{fmt(Number(d.irrf)||0)}</td>
                <td style={{padding:"9px 10px",fontSize:12,textAlign:"right",color:d.irpfPago?"#047857":T.warnText}}>{d.irpfPago?fmt(Number(d.irpfValor)||0):"não pago"}</td>
                <td style={{padding:"9px 10px",fontSize:11,color:T.muted}}>{d.observacoes||"—"}</td>
                <td style={{padding:"9px 10px",whiteSpace:"nowrap"}}><button onClick={()=>abrirEdicao(d)} style={{background:"none",border:"none",cursor:"pointer",color:T.accent,fontSize:12,marginRight:8}}>Editar</button><button onClick={()=>remover(d.id)} style={{background:"none",border:"none",cursor:"pointer",color:T.dangerText,fontSize:12}}>Excluir</button></td>
              </tr>);})}</tbody>
          </table>
        </div>}
    </div>
  );
}

// ─── Contador: entradas e saídas do ano-calendário, com documento e pendências, exportável em CSV ───
const numBR=valorNum;
const anoISO=v=>{const m=String(v??"").match(/^(\d{4})-\d{2}-\d{2}$/);return m?Number(m[1]):null;};
const DOC_OPCOES=[["","— não informado"],["recibo","Recibo"],["nfse","NFS-e (nota fiscal)"],["comprovante","Comprovante do Estado / ordem"],["nenhum","Sem documento"]];
// Pago sem data não entra no relatório do contador: pede a data aqui
function LinhaSemData({T,item}){
  const [d,setD]=useState(item.sugestao||"");
  return(
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"7px 0",borderTop:`1px solid ${T.border}`,fontSize:12,flexWrap:"wrap"}}>
      <span style={{flex:"1 1 220px",color:T.strong}}>{item.nome} <span style={{color:T.muted}}>· {item.desc} · {MFS[item.mes-1]}/{item.ano}</span></span>
      <b style={{color:T.strong}}>{fmt(item.valor)}</b>
      <input type="date" aria-label={`Data do pagamento de ${item.nome}`} value={d} onChange={e=>setD(e.target.value)} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"4px 6px",color:T.text,fontSize:12}}/>
      <Btn T={T} variant="secondary" disabled={!(anoISO(d)>=2000)} onClick={()=>item.salvar(d)}>Salvar data</Btn>
    </div>);
}
function TabContador({T,contracts,setContracts,manual,setManual,dativas,setDativas,costs,setCosts}){
  const anoAtual=new Date().getFullYear();
  const [ano,setAno]=useState(anoAtual);
  const anos=Array.from({length:6},(_,i)=>anoAtual-3+i);

  // entradas particulares (parcelas pagas) + manuais pagos + dativas recebidas
  const entradas=[
    ...contracts.flatMap(c=>(c.schedule||[]).filter(s=>s.pago&&anoISO(s.dataPgto)===ano).map(s=>({
      k:"s:"+c.id+":"+s.id,origem:"Particular",data:s.dataPgto,cliente:c.cliente||"",doc:c.cpf||"",
      descricao:s.descricao||"Parcela",valor:numBR(s.valor),irrf:0,docTipo:s.docTipo||"",docNumero:s.docNumero||"",
      parceiro:c.parceiroId?numBR(s.valor)*pctNum(c.parceiroPct)/100:0,rra:0,
      salvar:(tipo,num)=>setContracts(p=>p.map(x=>x.id===c.id?{...x,schedule:x.schedule.map(y=>y.id===s.id?{...y,docTipo:tipo,docNumero:num}:y)}:x))}))),
    ...manual.filter(m=>m.pago&&anoISO(m.dataPgto)===ano).map(m=>({
      k:"m:"+m.id,origem:"Particular (manual)",data:m.dataPgto,cliente:m.cliente||"",doc:"",
      descricao:m.descricao||"Pagamento manual",valor:numBR(m.valor),irrf:0,docTipo:m.docTipo||"",docNumero:m.docNumero||"",
      parceiro:m.temParceria?numBR(m.valor)*pctNum(m.percCoAdv)/100:0,rra:0,salvar:(tipo,num)=>setManual(p=>p.map(x=>x.id===m.id?{...x,docTipo:tipo,docNumero:num}:x))})),
    ...dativas.filter(d=>anoISO(d.dataRecebimento)===ano).map(d=>({
      k:"d:"+d.id,origem:"Dativa",data:d.dataRecebimento,cliente:d.cliente||"",doc:processosDe(d).join(", "),
      descricao:"Honorários dativos"+(processosDe(d).length?" · "+processosDe(d).join(", "):""),valor:numBR(d.valorBruto),irrf:numBR(d.irrf),rra:calcDativa(d).rra,
      docTipo:d.docTipo||(d.comprovante?"comprovante":""),docNumero:d.comprovante||d.docNumero||"",parceiro:0,
      salvar:(tipo,num)=>setDativas(p=>p.map(x=>x.id===d.id?{...x,docTipo:tipo,docNumero:num,comprovante:num}:x))})),
  ].sort((a,b)=>String(a.data).localeCompare(String(b.data)));

  const saidas=costs.filter(c=>c.pago&&anoISO(c.dataPagamento)===ano).map(c=>({
    k:"c:"+c.id,data:c.dataPagamento,descricao:c.descricao||"",categoria:c.categoria||"",valor:numBR(c.valor),
    docTipo:c.docTipo||"",docNumero:c.docNumero||"",
    salvar:(tipo,num)=>setCosts(p=>p.map(x=>x.id===c.id?{...x,docTipo:tipo,docNumero:num}:x))})).sort((a,b)=>String(a.data).localeCompare(String(b.data)));

  const semData=[
    ...contracts.flatMap(c=>(c.schedule||[]).filter(s=>s.pago&&!anoISO(s.dataPgto)&&Number(s.ano)===ano).map(s=>({k:"s:"+c.id+":"+s.id,nome:c.cliente||"—",desc:s.descricao||"Parcela",mes:s.mes,ano:s.ano,valor:numBR(s.valor),
      salvar:d=>setContracts(p=>p.map(x=>x.id===c.id?{...x,schedule:x.schedule.map(y=>y.id===s.id?{...y,dataPgto:d}:y)}:x))}))),
    ...manual.filter(m=>m.pago&&!anoISO(m.dataPgto)&&Number(m.ano)===ano&&numBR(m.valor)>0).map(m=>({k:"m:"+m.id,nome:m.cliente||"—",desc:m.descricao||"Pagamento manual",mes:m.mes,ano:m.ano,valor:numBR(m.valor),
      salvar:d=>setManual(p=>p.map(x=>x.id===m.id?{...x,dataPgto:d}:x))})),
    ...costs.filter(c=>c.pago&&!anoISO(c.dataPagamento)&&Number(c.ano)===ano).map(c=>({k:"c:"+c.id,nome:c.descricao||"—",desc:"custo",mes:c.mes,ano:c.ano,valor:numBR(c.valor),sugestao:dataParaISO(c.dataPagamento),
      salvar:d=>setCosts(p=>p.map(x=>x.id===c.id?{...x,dataPagamento:d}:x))})),
  ];
  const totEnt=entradas.reduce((s,e)=>s+e.valor,0);
  const totIrrf=entradas.reduce((s,e)=>s+e.irrf,0);
  const totSai=saidas.reduce((s,e)=>s+e.valor,0);
  const pendEnt=entradas.filter(e=>!e.docTipo||e.docTipo==="nenhum");
  const pendSai=saidas.filter(e=>!e.docTipo||e.docTipo==="nenhum");
  const rotuloDoc=v=>DOC_OPCOES.find(o=>o[0]===v)?.[1]||"—";

  function exportar(){
    const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
    const br=v=>Number(v||0).toFixed(2).replace(".",",");
    const linhas=[["Tipo","Data","Origem/Categoria","Descrição","Cliente/Processo","CPF/Processo","Valor","IRRF retido","Parte parceiro","Parte RRA (anos anteriores)","Documento","Número do documento"].map(q).join(";")];
    entradas.forEach(e=>linhas.push(["Entrada",e.data,e.origem,e.descricao,e.cliente,e.doc,br(e.valor),br(e.irrf),br(e.parceiro),br(e.rra),rotuloDoc(e.docTipo),e.docNumero].map(q).join(";")));
    saidas.forEach(e=>linhas.push(["Saída",e.data,e.categoria,e.descricao,"","",br(e.valor),"","","",rotuloDoc(e.docTipo),e.docNumero].map(q).join(";")));
    const blob=new Blob(["﻿"+linhas.join("\r\n")],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`contador-${ano}.csv`;document.body.appendChild(a);a.click();a.remove();
  }

  const card=(label,val,cor)=>(
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"14px 16px",textAlign:"center"}}>
      <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>{label}</div>
      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:24,fontWeight:700,color:cor||T.accent}}>{typeof val==="number"?fmt(val):val}</div>
    </div>);
  const th={padding:"8px 10px",fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",textAlign:"left",background:T.card2,borderBottom:`1px solid ${T.border}`};
  const td={padding:"8px 10px",fontSize:12,color:T.text,borderBottom:`1px solid ${T.border}`};
  const selDoc=(valor,onChange)=><select value={valor} onChange={e=>onChange(e.target.value)} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"4px 6px",color:T.text,fontSize:12}}>{DOC_OPCOES.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>;
  const numDoc=(valor,onChange)=><input value={valor} onChange={e=>onChange(e.target.value)} placeholder="nº" style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:6,padding:"4px 6px",color:T.text,fontSize:12,width:110}}/>;

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,fontWeight:600,color:T.strong}}>Contador — ano-calendário</div>
        <select value={ano} onChange={e=>setAno(Number(e.target.value))} style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"6px 10px",color:T.text,fontSize:13}}>{anos.map(a=><option key={a} value={a}>{a}</option>)}</select>
        <div style={{flex:1}}/>
        <Btn T={T} onClick={exportar}>Exportar CSV</Btn>
      </div>
      {semData.length>0&&<div style={{background:T.warnBg,border:`1px solid ${T.warnText}55`,borderRadius:12,padding:"12px 16px",marginBottom:16}}>
        <div style={{fontSize:13,color:T.warnText,fontWeight:600,marginBottom:6}}>{semData.length} lançamento{semData.length>1?"s pagos":" pago"} sem data de pagamento · fora dos totais e do CSV até você informar a data</div>
        {semData.map(i=><LinhaSemData key={i.k} T={T} item={i}/>)}
      </div>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:10,marginBottom:16}}>
        {card("Entradas",totEnt,T.successText)}
        {card("IRRF retido (entradas)",totIrrf,T.muted)}
        {card("Saídas",totSai,T.dangerText)}
        {card("Resultado",totEnt-totSai,totEnt-totSai<0?T.dangerText:T.successText)}
      </div>

      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"12px 14px",marginBottom:16}}>
        <div style={{fontSize:12,fontWeight:700,color:T.accent,marginBottom:8}}>Pendências para conferir com o contador</div>
        <div style={{fontSize:12,color:T.text,lineHeight:1.7}}>
          {pendEnt.length===0&&pendSai.length===0?"Nenhuma pendência de documento neste ano.":<>
            <div>{pendEnt.length} entrada(s) sem recibo ou nota fiscal{pendEnt.length?": "+pendEnt.slice(0,6).map(e=>`${e.cliente||e.descricao} (${fmt(e.valor)})`).join(", "):""}{pendEnt.length>6?" …":""}</div>
            <div>{pendSai.length} saída(s) sem comprovante{pendSai.length?": "+pendSai.slice(0,6).map(e=>`${e.descricao} (${fmt(e.valor)})`).join(", "):""}{pendSai.length>6?" …":""}</div>
          </>}
        </div>
      </div>

      <div style={{fontSize:12,fontWeight:700,color:T.accent,marginBottom:6}}>Entradas</div>
      {entradas.length===0?<div style={{color:T.muted,fontSize:12,padding:"12px 0 20px"}}>Nenhuma entrada em {ano}.</div>:
        <div className="tbl-wrap" style={{borderRadius:10,border:`1px solid ${T.border}`,marginBottom:20}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr>{["Data","Origem","Cliente / processo","Descrição","Valor","IRRF","Parte parceiro","RRA","Documento","Nº"].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>{entradas.map(e=>(
              <tr key={e.k}>
                <td style={td}>{e.data?e.data.split("-").reverse().join("/"):"—"}</td>
                <td style={td}>{e.origem}</td>
                <td style={td}>{e.cliente||"—"}{e.doc?<div style={{fontSize:10,color:T.muted}}>{e.doc}</div>:null}</td>
                <td style={td}>{e.descricao}</td>
                <td style={{...td,textAlign:"right"}}>{fmt(e.valor)}</td>
                <td style={{...td,textAlign:"right",color:T.muted}}>{e.irrf?fmt(e.irrf):"—"}</td>
                <td style={{...td,textAlign:"right",color:T.muted}}>{e.parceiro?fmt(e.parceiro):"—"}</td>
                <td style={{...td,textAlign:"right",color:"#b45309"}}>{e.rra?fmt(e.rra):"—"}</td>
                <td style={td}>{selDoc(e.docTipo,v=>e.salvar(v,e.docNumero))}</td>
                <td style={td}>{numDoc(e.docNumero,v=>e.salvar(e.docTipo,v))}</td>
              </tr>))}</tbody>
          </table>
        </div>}

      <div style={{fontSize:12,fontWeight:700,color:T.accent,marginBottom:6}}>Saídas</div>
      {saidas.length===0?<div style={{color:T.muted,fontSize:12,padding:"12px 0 20px"}}>Nenhuma saída paga em {ano}.</div>:
        <div className="tbl-wrap" style={{borderRadius:10,border:`1px solid ${T.border}`}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr>{["Data","Categoria","Descrição","Valor","Documento","Nº"].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>{saidas.map(e=>(
              <tr key={e.k}>
                <td style={td}>{e.data?e.data.split("-").reverse().join("/"):"—"}</td>
                <td style={td}>{e.categoria}</td>
                <td style={td}>{e.descricao}</td>
                <td style={{...td,textAlign:"right"}}>{fmt(e.valor)}</td>
                <td style={td}>{selDoc(e.docTipo,v=>e.salvar(v,e.docNumero))}</td>
                <td style={td}>{numDoc(e.docNumero,v=>e.salvar(e.docTipo,v))}</td>
              </tr>))}</tbody>
          </table>
        </div>}
      <div style={{fontSize:11,color:T.muted,marginTop:12,lineHeight:1.5}}>Entradas por data de pagamento ou recebimento; saídas por data de pagamento. Confirme com o contador antes de usar os totais na declaração.</div>
    </div>
  );
}

function TabRelatorio({T,contracts,manual,costs}){
  const now=new Date();
  const [anoSel,setAnoSel]=useState(now.getFullYear());
  const [meses,setMeses]=useState([now.getMonth()]); // apenas mês atual por padrão
  const chartRef=useRef(null);
  const chartInst=useRef(null);
  const years=Array.from({length:5},(_,i)=>now.getFullYear()-2+i);

  function togMes(i){setMeses(m=>m.includes(i)?m.filter(x=>x!==i):[...m,i].sort((a,b)=>a-b));}
  function selAll(){setMeses([0,1,2,3,4,5,6,7,8,9,10,11]);}
  function selNone(){setMeses([]);}

  // compute data per month
  const labels=meses.map(m=>MFS[m]);
  const entradas=meses.map(m=>{
    const s=contracts.flatMap(c=>(c.schedule||[]).filter(x=>x.mes===m+1&&x.ano===anoSel&&x.pago)).reduce((a,e)=>a+fmtN(e.valor),0);
    const man=manual.filter(p=>p.mes===m+1&&p.ano===anoSel&&p.pago).reduce((a,p)=>a+fmtN(p.valor),0);
    return s+man;
  });
  const saidas=meses.map(m=>costs.filter(c=>c.mes===m+1&&c.ano===anoSel).reduce((a,c)=>a+fmtN(c.valor),0));
  const saldos=entradas.map((e,i)=>e-saidas[i]);

  const totEnt=entradas.reduce((s,v)=>s+v,0);
  const totSai=saidas.reduce((s,v)=>s+v,0);
  const totSal=totEnt-totSai;
  // média mensal do saldo: ano anterior = 12 meses; ano atual = meses até o mês anterior ao atual; ano futuro = sem média
  const _now=new Date();
  const mesesDoAno=anoSel<_now.getFullYear()?12:anoSel===_now.getFullYear()?_now.getMonth():0;
  const mediaSaldo=mesesDoAno>0?totSal/mesesDoAno:null;

  useEffect(()=>{
    if(!chartRef.current||meses.length===0)return;
    if(chartInst.current)chartInst.current.destroy();
    const isDark=T.id==="dark";
    chartInst.current=new Chart(chartRef.current,{
      type:"line",
      data:{
        labels,
        datasets:[
          {label:"Entradas",data:entradas,borderColor:"#10b981",backgroundColor:"#10b98122",fill:true,tension:.35,pointRadius:5,pointBackgroundColor:"#10b981",borderWidth:2.5},
          {label:"Saídas",data:saidas,borderColor:"#ef4444",backgroundColor:"#ef444422",fill:true,tension:.35,pointRadius:5,pointBackgroundColor:"#ef4444",borderWidth:2.5},
          {label:"Saldo",data:saldos,borderColor:T.accent,backgroundColor:"transparent",fill:false,tension:.35,pointRadius:4,pointBackgroundColor:T.accent,borderWidth:2,borderDash:[6,3]},
        ],
      },
      options:{
        responsive:true,maintainAspectRatio:false,
        interaction:{mode:"index",intersect:false},
        plugins:{
          legend:{labels:{color:T.chartText,font:{family:"var(--font-ui)",size:12},boxWidth:12,padding:20}},
          tooltip:{backgroundColor:T.card,borderColor:T.border,borderWidth:1,titleColor:T.strong,bodyColor:T.muted,padding:12,callbacks:{label:ctx=>" "+ctx.dataset.label+": "+fmt(ctx.raw)}},
        },
        scales:{
          x:{grid:{color:T.chartGrid},ticks:{color:T.chartText,font:{family:"var(--font-ui)",size:11}}},
          y:{grid:{color:T.chartGrid},ticks:{color:T.chartText,font:{family:"var(--font-ui)",size:11},callback:v=>v>=1000?(v/1000).toFixed(0)+"k":v},beginAtZero:true},
        },
      },
    });
    return()=>{if(chartInst.current)chartInst.current.destroy();};
  },[meses,anoSel,contracts,manual,costs,T]);

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16,flexWrap:"wrap"}}>
        <select value={anoSel} onChange={e=>setAnoSel(Number(e.target.value))} style={{background:T.card,border:`1px solid ${T.border2}`,borderRadius:8,padding:"7px 13px",color:T.strong,fontFamily:"'Cormorant Garamond',serif",fontSize:18,fontWeight:600,cursor:"pointer"}}>{years.map(y=><option key={y} value={y}>{y}</option>)}</select>
        <div style={{flex:1}}/>
        <Btn T={T} variant="ghost" onClick={()=>window.print()} style={{padding:"5px 10px"}}><Printer size={14}/> Imprimir</Btn>
        <Btn T={T} variant="ghost" onClick={selAll} style={{padding:"5px 10px"}}>Todos</Btn>
        <Btn T={T} variant="ghost" onClick={selNone} style={{padding:"5px 10px"}}>Limpar</Btn>
      </div>

      {/* month selector */}
      <div style={{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap"}}>
        {MFS.map((m,i)=>(
          <button key={i} onClick={()=>togMes(i)} className="bhov"
            style={{background:meses.includes(i)?T.accent:T.card2,color:meses.includes(i)?T.accentText:T.muted,border:`1px solid ${meses.includes(i)?T.accent:T.border}`,borderRadius:7,padding:"6px 12px",fontSize:12,fontFamily:"var(--font-ui)",fontWeight:meses.includes(i)?600:400,cursor:"pointer",transition:"all .15s"}}>
            {m}
          </button>
        ))}
      </div>

      {/* summary cards */}
      <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{background:T.successBg,border:`1px solid ${T.successText}44`,borderRadius:12,padding:"14px 18px",flex:"1 1 140px",textAlign:"center"}}>
          <div style={{fontSize:10,color:T.successText,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Total Entradas</div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:700,color:T.successText}}>{fmt(totEnt)}</div>
        </div>
        <div style={{background:T.dangerBg,border:`1px solid ${T.dangerText}44`,borderRadius:12,padding:"14px 18px",flex:"1 1 140px",textAlign:"center"}}>
          <div style={{fontSize:10,color:T.dangerText,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Total Saídas</div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:700,color:T.dangerText}}>{fmt(totSai)}</div>
        </div>
        <div style={{background:totSal>=0?T.successBg:T.dangerBg,border:`1px solid ${totSal>=0?T.successText:T.dangerText}55`,borderRadius:12,padding:"14px 18px",flex:"1 1 140px",textAlign:"center"}}>
          <div style={{fontSize:10,color:totSal>=0?T.successText:T.dangerText,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Saldo Período</div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:700,color:totSal>=0?T.successText:T.dangerText}}>{fmt(totSal)}{mediaSaldo!==null&&<span style={{fontSize:14,fontWeight:500,marginLeft:8,opacity:.8}}>({fmt(mediaSaldo)}/mês)</span>}</div>
        </div>
        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"14px 18px",flex:"1 1 140px",textAlign:"center"}}>
          <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Meses Selecionados</div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:700,color:T.accent}}>{meses.length}</div>
        </div>
      </div>

      {/* chart */}
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:"20px 20px 16px"}}>
        <div style={{fontSize:12,color:T.muted,marginBottom:12,fontWeight:500}}>Entradas × Saídas × Saldo — {anoSel}</div>
        {meses.length===0
          ?<div style={{textAlign:"center",color:T.muted,padding:"60px 0",fontSize:13}}>Selecione ao menos um mês acima para exibir o gráfico.</div>
          :<div style={{height:340,position:"relative"}}><canvas ref={chartRef}/></div>}
      </div>

      {/* monthly breakdown table */}
      {meses.length>0&&(
        <div className="tbl-wrap" style={{borderRadius:10,border:`1px solid ${T.border}`,marginTop:16}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{background:T.card2}}>{["Mês","Entradas","Saídas","Saldo"].map(h=><th key={h} style={{padding:"9px 14px",textAlign:"left",fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",borderBottom:`1px solid ${T.border}`,fontWeight:500}}>{h}</th>)}</tr></thead>
            <tbody>
              {meses.map((m,i)=>{const sal=saldos[i];return(
                <tr key={m} className="row-hover" style={{background:i%2===0?T.card:T.stripe,borderBottom:`1px solid ${T.border}`}}>
                  <td style={{padding:"10px 14px",color:T.strong,fontWeight:500}}>{MFL[m]} {anoSel}</td>
                  <td style={{padding:"10px 14px",color:"#10b981",fontWeight:600}}>{fmt(entradas[i])}</td>
                  <td style={{padding:"10px 14px",color:"#ef4444",fontWeight:600}}>{fmt(saidas[i])}</td>
                  <td style={{padding:"10px 14px",fontWeight:700,color:sal>=0?"#10b981":"#ef4444"}}>{sal>=0?"▲":"▼"} {fmt(Math.abs(sal))}</td>
                </tr>);})}
            </tbody>
            <tfoot><tr style={{background:T.card2,borderTop:`2px solid ${T.border2}`}}>
              <td style={{padding:"10px 14px",fontSize:11,color:T.muted,textTransform:"uppercase"}}>Total</td>
              <td style={{padding:"10px 14px",color:"#10b981",fontWeight:700}}>{fmt(totEnt)}</td>
              <td style={{padding:"10px 14px",color:"#ef4444",fontWeight:700}}>{fmt(totSai)}</td>
              <td style={{padding:"10px 14px",fontWeight:700,color:totSal>=0?"#10b981":"#ef4444"}}>{fmt(totSal)}{mediaSaldo!==null&&<span style={{fontWeight:500,marginLeft:8,opacity:.8}}>({fmt(mediaSaldo)}/mês)</span>}</td>
            </tr></tfoot>
          </table>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB CLIENTES — lista com edição e exclusão
═══════════════════════════════════════════════════════ */
const ORIGENS=["Indicação de advogado","Indicação de cliente","Indicação de amigo/familiar","Instagram","Facebook","WhatsApp","Google / Site","Anúncio pago","Parceria / convênio","OAB / Assistência judiciária","Cliente antigo (retorno)","Outro"];
const EMPTY_CLIENTE = ()=>({id:genId(),nome:"",cpf:"",telefone:"",email:"",cep:"",endereco:"",numero:"",cidade:"",origem:"",indicadoPor:"",indicadorParceiroId:"",observacoes:"",sexo:"",estadoCivil:"",profissao:"",nacionalidade:"",rg:"",tipoPessoa:"pf",cnpj:"",repNome:""});

const fmtCEP=v=>{const d=String(v||"").replace(/\D/g,"").slice(0,8);return d.length>5?d.slice(0,5)+"-"+d.slice(5):d;};
const enderecoLinha=x=>[x?.endereco,x?.numero].filter(v=>v&&String(v).trim()).join(", ");
async function buscarCEP(cep){
  const d=String(cep||"").replace(/\D/g,"");
  if(d.length!==8)return null;
  const r=await fetch(`https://viacep.com.br/ws/${d}/json/`);
  if(!r.ok)throw new Error("falha");
  const j=await r.json();
  if(j.erro)return false;
  return{endereco:[j.logradouro,j.bairro].filter(Boolean).join(", "),cidade:`${j.localidade||""}${j.uf?" / "+j.uf:""}`};
}
function fmtCNPJ(v){
  const d=String(v||"").replace(/\D/g,"").slice(0,14);
  return d.replace(/^(\d{2})(\d)/,"$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/,"$1.$2.$3").replace(/\.(\d{3})(\d)/,".$1/$2").replace(/(\d{4})(\d)/,"$1-$2");
}
function fmtCPF(v){
  const d=v.replace(/\D/g,"").slice(0,11);
  if(d.length<=3)return d;
  if(d.length<=6)return d.replace(/(\d{3})(\d)/,"$1.$2");
  if(d.length<=9)return d.replace(/(\d{3})(\d{3})(\d)/,"$1.$2.$3");
  return d.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/,"$1.$2.$3-$4");
}

function TabClientes({T,pedidoEditCliente,onPedidoEditFeito,contracts,manual,costs,audiencias,clientesExtra,setClientesExtra,setContracts,setManual,setAudiencias,setContatos,contatos,marcarContato,parceiros=[]}){
  const [busca,setBusca]=useState("");
  const [modalCliente,setModalCliente]=useState(null);
  const [showForm,setShowForm]=useState(false);
  const [formCl,setFormCl]=useState(EMPTY_CLIENTE());
  const [cepStatus,setCepStatus]=useState("");
  const [editId,setEditId]=useState(null);

  // ── Atualização WhatsApp ──────────────────────────────
  const [modalAtualizar,setModalAtualizar]=useState(null); // cliente sendo atualizado
  const [msgAtualizar,setMsgAtualizar]=useState("");
  const [gerandoIA,setGerandoIA]=useState(false);
  const [erroIA,setErroIA]=useState("");
  // Fila: array de clientes selecionados para envio em sequência
  const [fila,setFila]=useState([]);
  const [modoFila,setModoFila]=useState(false);
  const [filaIdx,setFilaIdx]=useState(0);

  // Mapa de clientes vindos de contratos/pagamentos
  const clientMap={};
  contracts.forEach(c=>{
    if(!c.cliente)return;
    const k=c.cliente.trim().toLowerCase();
    if(!clientMap[k])clientMap[k]={nome:c.cliente,telefone:c.telefone||"",processos:[],valorTotal:0,valorRecebido:0,areas:new Set(),status:{}};
    const cl=clientMap[k];
    if(c.telefone&&!cl.telefone)cl.telefone=c.telefone;
    cl.processos.push({numeroProcesso:c.numeroProcesso||"",area:c.areaAtuacao,status:c.status,valorTotal:fmtN(c.valorTotal),dataUpload:c.dataUpload});
    cl.valorTotal+=fmtN(c.valorTotal);
    cl.areas.add(c.areaAtuacao);
    cl.status[c.status]=(cl.status[c.status]||0)+1;
    (c.schedule||[]).filter(s=>s.pago).forEach(s=>cl.valorRecebido+=fmtN(s.valor));
  });
  manual.forEach(p=>{
    if(!p.cliente)return;
    const k=p.cliente.trim().toLowerCase();
    if(!clientMap[k])clientMap[k]={nome:p.cliente,telefone:p.telefone||"",processos:[],valorTotal:0,valorRecebido:0,areas:new Set(),status:{}};
    const cl=clientMap[k];
    if(p.telefone&&!cl.telefone)cl.telefone=p.telefone;
    cl.valorTotal+=fmtN(p.valor);
    cl.areas.add(p.areaAtuacao);
    if(p.pago)cl.valorRecebido+=fmtN(p.valor);
  });

  // Mescla clientes cadastrados manualmente com os derivados
  const allKeys=new Set([...Object.keys(clientMap),...(clientesExtra||[]).map(c=>c.nome.trim().toLowerCase())]);
  const clientes=[...allKeys].map(k=>{
    const fromData=clientMap[k]||{nome:(clientesExtra||[]).find(c=>c.nome.trim().toLowerCase()===k)?.nome||k,processos:[],valorTotal:0,valorRecebido:0,areas:new Set(),status:{}};
    const extra=(clientesExtra||[]).find(c=>c.nome.trim().toLowerCase()===k)||{};
    return{...fromData,telefone:extra.telefone||fromData.telefone||"",cpf:extra.cpf||"",email:extra.email||"",cep:extra.cep||"",numero:extra.numero||"",endereco:extra.endereco||"",cidade:extra.cidade||"",origem:extra.origem||"",indicadoPor:extra.indicadoPor||"",observacoes:extra.observacoes||"",tipoPessoa:extra.tipoPessoa||"pf",cnpj:extra.cnpj||"",repNome:extra.repNome||"",indicadorParceiroId:extra.indicadorParceiroId||"",idExtra:extra.id||null};
  }).filter(c=>!busca||c.nome.toLowerCase().includes(busca.toLowerCase()))
    .sort((a,b)=>a.nome.localeCompare(b.nome));

  const totalClientes=clientes.length;
  const totalCarteira=clientes.reduce((s,c)=>s+c.valorTotal,0);
  const totalRecebido=clientes.reduce((s,c)=>s+c.valorRecebido,0);

  function openNew(){setEditId(null);setFormCl(EMPTY_CLIENTE());setShowForm(true);}
  // vindo da ficha do cliente ("Editar cadastro"): abre o formulário desse cliente
  useEffect(()=>{
    if(!pedidoEditCliente)return;
    const cl=clientes.find(c=>(c.nome||"").trim().toLowerCase()===pedidoEditCliente.trim().toLowerCase());
    if(cl)openEdit(cl);else notify("Cadastro de cliente não encontrado.");
    onPedidoEditFeito&&onPedidoEditFeito();
  },[pedidoEditCliente]);
  function openEdit(cl){
    const raw=(clientesExtra||[]).find(c=>c.id===cl.idExtra)||{};
    setEditId(cl.idExtra||cl.nome);
    setFormCl({id:cl.idExtra||genId(),tipoPessoa:raw.tipoPessoa||"pf",cnpj:raw.cnpj||"",repNome:raw.repNome||"",nome:cl.nome,cpf:cl.cpf||"",telefone:cl.telefone||"",email:cl.email||"",cep:cl.cep||"",numero:cl.numero||"",endereco:cl.endereco||"",cidade:cl.cidade||"",origem:cl.origem||"",indicadoPor:cl.indicadoPor||"",indicadorParceiroId:raw.indicadorParceiroId||"",indicadorEhParceiro:!!raw.indicadorParceiroId,observacoes:cl.observacoes||"",sexo:raw.sexo||"",estadoCivil:raw.estadoCivil||"",profissao:raw.profissao||"",nacionalidade:raw.nacionalidade||"",rg:raw.rg||""});
    setShowForm(true);
  }
  function saveForm(){
    if(!formCl.nome||!formCl.nome.trim()){notify("Informe o nome do cliente para salvar.");return;}
    if(editId){
      setClientesExtra(p=>p.some(c=>c.id===formCl.id)?p.map(c=>c.id===formCl.id?formCl:c):[...p,formCl]);
    } else {
      setClientesExtra(p=>[...p,{...formCl,id:genId()}]);
    }
    setShowForm(false);
  }
  async function delCliente(cl){
    const key=(cl.nome||"").trim().toLowerCase();
    const igual=x=>(x||"").trim().toLowerCase()===key;
    const cts=contracts.filter(c=>igual(c.cliente));
    const pgs=manual.filter(p=>igual(p.cliente));
    const auds=(audiencias||[]).filter(a=>igual(a.cliente));
    const cst=key.length>=3?(costs||[]).filter(c=>(c.descricao||"").toLowerCase().includes(key)):[];
    const lista=(arr,f)=>arr.slice(0,8).map(f).join("\n")+(arr.length>8?`\n… e mais ${arr.length-8}`:"");
    let msg=`Excluir "${cl.nome}" e todos os dados dele?\n`;
    msg+=`\nContratos que serão apagados (${cts.length}):\n${cts.length?lista(cts,c=>`• ${c.areaAtuacao||"—"} · processo ${c.numeroProcesso||"—"} · ${c.status||""}`):"• nenhum"}`;
    msg+=`\n\nPagamentos lançados manualmente que serão apagados (${pgs.length}):\n${pgs.length?lista(pgs,p=>`• ${p.descricao||"Pagamento"} · R$ ${p.valor||0} · ${String(p.mes).padStart(2,"0")}/${p.ano}`):"• nenhum"}`;
    msg+=`\n\nAudiências que serão apagadas (${auds.length}).`;
    msg+=`\n\nCustos que mencionam o nome (${cst.length}) — NÃO serão apagados, verifique:\n${cst.length?lista(cst,c=>`• ${c.descricao} · R$ ${c.valor||0}`):"• nenhum"}`;
    msg+=`\n\nEsta ação não pode ser desfeita.`;
    if(!await askConfirm(msg))return;
    const sameCl=x=>igual(x.cliente);
    setContracts(p=>p.filter(c=>!sameCl(c)));
    setManual(p=>p.filter(x=>!sameCl(x)));
    setAudiencias(p=>p.filter(a=>!sameCl(a)));
    setClientesExtra(p=>p.filter(c=>(c.nome||"").trim().toLowerCase()!==key));
    setContatos(p=>{const n={...p};delete n[key];return n;});
    setModalCliente(null);
    notify(`"${cl.nome}" foi excluído.`);
  }

  // ── Funções de atualização WhatsApp ──────────────────
  function msgPadrao(cl){
    const procs=cl.processos||[];
    const p=procs[0];
    const hoje=new Date().toLocaleDateString("pt-BR");
    return `Prezado(a) ${cl.nome},\n\nPassando para informar sobre o andamento do seu processo${p&&p.numeroProcesso?" nº "+p.numeroProcesso:""}${p&&p.area?" ("+p.area+")":""}.\n\n[Descreva aqui o andamento mais recente...]\n\nQualquer dúvida estou à disposição.\n\nAtenciosamente,\nJuliana Savi – Advogada\n${hoje}`;
  }

  function abrirAtualizar(cl){
    setModalAtualizar(cl);
    setMsgAtualizar(msgPadrao(cl));
    setErroIA("");
  }

  async function gerarComIA(cl){
    if(!getAntKey()){setErroIA("Chave Anthropic não configurada.");return;}
    setGerandoIA(true);setErroIA("");
    const procs=cl.processos||[];
    const ctx=procs.map((p,i)=>`Processo ${i+1}: ${p.area||""} | Nº ${p.numeroProcesso||"não informado"} | Status: ${STATUS_CFG[p.status]?.label||p.status}`).join("\n");
    const prompt=`Você é assistente da advogada Juliana Savi. Escreva uma mensagem de WhatsApp profissional e cordial para o cliente "${cl.nome}" informando sobre o andamento dos processos. Seja breve, claro e tranquilizador. Inclua uma frase genérica de andamento positivo pois o advogado irá revisar antes de enviar. Finalize com os dados da advogada.

Dados do cliente:
${ctx||"Sem processos cadastrados"}

Escreva APENAS o texto da mensagem, sem explicações adicionais.`;
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":getAntKey(),"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:500,messages:[{role:"user",content:prompt}]})});
      const data=await res.json();
      setMsgAtualizar(data.content?.[0]?.text||"");
    }catch(e){setErroIA("Erro ao gerar: "+e.message);}
    finally{setGerandoIA(false);}
  }

  function enviarWhatsApp(cl,msg){
    if(!cl.telefone){notify("Este cliente não tem telefone cadastrado.");return;}
    const num=cl.telefone.replace(/\D/g,"");
    const numFull=num.length===11||num.length===10?"55"+num:num;
    const url=`https://wa.me/${numFull}?text=${encodeURIComponent(msg)}`;
    window.open(url,"_blank");
    marcarContato&&marcarContato(cl.nome);
  }

  // ── Fila de atualizações ──────────────────────────────
  function iniciarFila(lista){
    setFila(lista);setFilaIdx(0);setModoFila(true);
    setModalAtualizar(lista[0]);
    setMsgAtualizar(msgPadrao(lista[0]));
    setErroIA("");
  }
  function sairFila(){setModoFila(false);setModalAtualizar(null);setFila([]);setFilaIdx(0);}
  function proximoFila(){
    const next=filaIdx+1;
    if(next>=fila.length){setModoFila(false);setModalAtualizar(null);setFila([]);notify("Todos os clientes da fila foram enviados!");return;}
    setFilaIdx(next);setModalAtualizar(fila[next]);setMsgAtualizar(msgPadrao(fila[next]));setErroIA("");
  }

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{flex:1}}/>
        <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar..." style={{background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"8px 14px",color:T.text,fontFamily:"var(--font-ui)",fontSize:12,width:180}}/>
        {clientes.filter(c=>c.telefone).length>0&&(
          <Btn T={T} variant="ghost" onClick={()=>iniciarFila(clientes.filter(c=>c.telefone))} style={{borderColor:"#25d366",color:"#25d366"}}>
            Fila Semanal ({clientes.filter(c=>c.telefone).length})
          </Btn>
        )}
        {(()=>{const pend=clientes.filter(c=>c.telefone&&(!(contatos||{})[c.nome.trim().toLowerCase()]||Date.now()-new Date(contatos[c.nome.trim().toLowerCase()]).getTime()>15*864e5));
          return pend.length>0&&<Btn T={T} variant="ghost" onClick={()=>iniciarFila(pend)} style={{borderColor:"#dc2626",color:"#dc2626"}}><Clock3 size={14}/> Atrasados ({pend.length})</Btn>;})()}
        <Btn T={T} onClick={openNew}>+ Novo Cliente</Btn>
      </div>

      {/* form cadastro/edição */}
      {showForm&&(
        <Modal T={T} title={editId?"Editar cliente":"Novo cliente"} sub="Cadastro do cliente" onClose={()=>setShowForm(false)} width={860}
          footer={<><Btn T={T} variant="secondary" onClick={()=>setShowForm(false)}>Cancelar</Btn><Btn T={T} onClick={saveForm}>Salvar</Btn></>}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div style={{gridColumn:"1/-1",display:"flex",gap:6}}>
              {[["pf","Pessoa física"],["pj","Pessoa jurídica"]].map(([v,l])=>(
                <button key={v} type="button" onClick={()=>setFormCl(d=>({...d,tipoPessoa:v}))} style={{flex:1,padding:"8px 10px",borderRadius:8,cursor:"pointer",fontFamily:"var(--font-ui)",fontSize:12,border:`1px solid ${(formCl.tipoPessoa||"pf")===v?T.accent:T.border2}`,background:(formCl.tipoPessoa||"pf")===v?T.accent+"22":T.inp,color:(formCl.tipoPessoa||"pf")===v?T.accent:T.muted}}>{l}</button>
              ))}
            </div>
            <Fld T={T} label={formCl.tipoPessoa==="pj"?"Razão social *":"Nome completo *"} value={formCl.nome} onChange={v=>setFormCl(d=>({...d,nome:v}))}/>
            {formCl.tipoPessoa==="pj"
              ?<Fld T={T} label="CNPJ" value={formCl.cnpj||""} onChange={v=>setFormCl(d=>({...d,cnpj:fmtCNPJ(v)}))} ph="00.000.000/0000-00"/>
              :<Fld T={T} label="CPF" value={formCl.cpf} onChange={v=>setFormCl(d=>({...d,cpf:fmtCPF(v)}))} ph="000.000.000-00"/>}
            <Fld T={T} label="Telefone / WhatsApp" value={formCl.telefone} onChange={v=>setFormCl(d=>({...d,telefone:fmtTel(v)}))} ph="(00) 00000-0000"/>
            <Fld T={T} label="E-mail" value={formCl.email} onChange={v=>setFormCl(d=>({...d,email:v}))} ph="email@exemplo.com"/>
            {formCl.tipoPessoa==="pj"&&<div style={{gridColumn:"1/-1",fontSize:11,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:T.accent,marginTop:6}}>Representante legal (quem assina pela empresa)</div>}
            {formCl.tipoPessoa==="pj"&&<Fld T={T} label="Nome completo do representante *" value={formCl.repNome||""} onChange={v=>setFormCl(d=>({...d,repNome:v}))}/>}
            {formCl.tipoPessoa==="pj"&&<Fld T={T} label="CPF do representante" value={formCl.cpf||""} onChange={v=>setFormCl(d=>({...d,cpf:fmtCPF(v)}))} ph="000.000.000-00"/>}
            <div>
              <div style={{fontSize:11,color:T.muted,marginBottom:6}}>Sexo <span style={{fontSize:10}}>(define a flexão nos documentos)</span></div>
              <div style={{display:"flex",gap:6}}>
                {[["M","Masculino"],["F","Feminino"]].map(([v,l])=>(
                  <button key={v} type="button" onClick={()=>setFormCl(d=>({...d,sexo:v}))} style={{flex:1,padding:"8px 10px",borderRadius:8,cursor:"pointer",fontFamily:"var(--font-ui)",fontSize:12,border:`1px solid ${formCl.sexo===v?T.accent:T.border2}`,background:formCl.sexo===v?T.accent+"22":T.inp,color:formCl.sexo===v?T.accent:T.text}}>{l}</button>
                ))}
              </div>
            </div>
            <Fld T={T} label="Estado civil" value={formCl.estadoCivil||""} onChange={v=>setFormCl(d=>({...d,estadoCivil:v}))} options={CIVIS.map(c=>({v:c,l:c||"Não informado"}))}/>
            <Fld T={T} label="Profissão" value={formCl.profissao||""} onChange={v=>setFormCl(d=>({...d,profissao:v}))} ph="Ex.: professora"/>
            <Fld T={T} label="Nacionalidade" value={formCl.nacionalidade||""} onChange={v=>setFormCl(d=>({...d,nacionalidade:v}))} ph="Vazio = brasileiro(a)"/>
            <div>
              <Fld T={T} label="RG" value={formCl.rg==="inexistente"?"":(formCl.rg||"")} onChange={v=>setFormCl(d=>({...d,rg:v}))} ph="Nº do RG"/>
              <label style={{display:"flex",alignItems:"center",gap:6,fontSize:11,color:T.muted,marginTop:4,cursor:"pointer"}}>
                <input type="checkbox" checked={formCl.rg==="inexistente"} onChange={e=>setFormCl(d=>({...d,rg:e.target.checked?"inexistente":""}))}/>
                RG inexistente (omitir da procuração)
              </label>
            </div>
            <div>
              <Fld T={T} label="CEP" value={formCl.cep||""} onChange={v=>{const c=fmtCEP(v);setFormCl(d=>({...d,cep:c}));if(c.replace(/\D/g,"").length===8){setCepStatus("buscando");buscarCEP(c).then(r=>{if(r===null)return;if(r===false){setCepStatus("nao");return;}setFormCl(d=>fmtCEP(d.cep)===c?{...d,endereco:r.endereco,cidade:r.cidade}:d);setCepStatus("ok");}).catch(()=>setCepStatus("erro"));}else setCepStatus("");}} ph="00000-000"/>
              <div style={{fontSize:10,marginTop:3,color:cepStatus==="nao"||cepStatus==="erro"?T.warnText:T.muted}}>{cepStatus==="buscando"?"Buscando endereço…":cepStatus==="nao"?"CEP não encontrado. Preencha o endereço manualmente.":cepStatus==="erro"?"Não foi possível consultar o CEP agora. Preencha manualmente.":cepStatus==="ok"?"Endereço preenchido pelo CEP":""}</div>
            </div>
            <Fld T={T} label="Endereço (rua e bairro)" value={formCl.endereco} onChange={v=>setFormCl(d=>({...d,endereco:v}))} ph="Rua, bairro"/>
            <Fld T={T} label="Número" value={formCl.numero||""} onChange={v=>setFormCl(d=>({...d,numero:v}))} ph="Nº do imóvel"/>
            <Fld T={T} label="Cidade / UF" value={formCl.cidade} onChange={v=>setFormCl(d=>({...d,cidade:v}))} ph="Cascavel / PR"/>
            <Fld T={T} label="Como o cliente chegou?" value={formCl.origem||""} onChange={v=>setFormCl(d=>({...d,origem:v}))} options={[{v:"",l:"Não informado"},...ORIGENS]}/>
            {(formCl.origem||"").startsWith("Indicação")||formCl.origem==="Parceria / convênio"
              ?<div style={{gridColumn:"1/-1",display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                 {formCl.origem==="Indicação de advogado"&&<label style={{gridColumn:"1/-1",display:"flex",gap:8,alignItems:"center",cursor:"pointer",fontSize:12,color:T.text}}>
                   <input type="checkbox" checked={!!formCl.indicadorEhParceiro} onChange={e=>setFormCl(d=>({...d,indicadorEhParceiro:e.target.checked,indicadorParceiroId:"",indicadoPor:e.target.checked?"":d.indicadoPor}))} style={{accentColor:T.accent}}/> PARCEIRO — indicado por advogado parceiro cadastrado
                 </label>}
                 {formCl.origem==="Indicação de advogado"&&formCl.indicadorEhParceiro
                   ?<Fld T={T} label="Parceiro que indicou" value={formCl.indicadorParceiroId||""} onChange={v=>setFormCl(d=>({...d,indicadorParceiroId:v,indicadoPor:(parceiros.find(x=>x.id===v)?.nome)||""}))} options={[{v:"",l:"— selecione"},...parceiros.map(x=>({v:x.id,l:x.nome+(x.ativo===false?" (inativo)":"")}))]}/>
                   :<Fld T={T} label={formCl.origem==="Parceria / convênio"?"Parceiro / convênio":"Indicado por"} value={formCl.indicadoPor||""} onChange={v=>setFormCl(d=>({...d,indicadoPor:v}))} ph="Nome de quem indicou"/>}
               </div>
              :<div/>}
            <div style={{gridColumn:"1/-1"}}><Fld T={T} label="Observações" value={formCl.observacoes} onChange={v=>setFormCl(d=>({...d,observacoes:v}))} type="textarea"/></div>
          </div>
        </Modal>
      )}

      {/* stats */}
      <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap"}}>
        {[[UsersI,"Clientes",totalClientes,T.accent],[Briefcase,"Carteira",null,T.accent,fmt(totalCarteira)],[CheckCircle2,"Recebido",null,T.successText,fmt(totalRecebido)],[Hourglass,"A Receber",null,T.warnText,fmt(totalCarteira-totalRecebido)]].map(([Ic,lb,vn,cor,vs])=>(
          <div key={lb} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:10,padding:"12px 16px",flex:"1 1 110px",textAlign:"center"}}>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:700,color:cor}}>{vs||vn}</div>
            <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.07em",marginTop:3,display:"flex",alignItems:"center",justifyContent:"center",gap:5}}><Ic size={12}/>{lb}</div>
          </div>
        ))}
      </div>

      {/* tabela lista */}
      {clientes.length===0
        ?<div style={{textAlign:"center",color:T.muted,padding:"60px 0"}}><Users size={38} strokeWidth={1.4} style={{margin:"0 auto 12px",display:"block"}}/>Nenhum cliente.</div>
        :<div className="tbl-wrap" style={{borderRadius:10,border:`1px solid ${T.border}`}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{background:T.card2}}>{["Cliente","CPF","Contato","Endereço","Área","Honorários","Recebido","Processos",""].map(h=><th key={h} style={{padding:"9px 13px",textAlign:"left",fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",borderBottom:`1px solid ${T.border}`,fontWeight:500,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
            <tbody>
              {clientes.map((cl,i)=>{
                const pct=cl.valorTotal>0?Math.round(cl.valorRecebido/cl.valorTotal*100):0;
                const aList=[...cl.areas].filter(Boolean);
                return(
                  <tr key={cl.nome} className="row-hover" style={{background:i%2===0?T.card:T.stripe,borderBottom:`1px solid ${T.border}`}}>
                    <td style={{padding:"10px 13px"}}>
                      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:15,fontWeight:700,color:T.strong}}><ClienteLink nome={cl.nome}/></div>
                      {(()=>{const u=(contatos||{})[cl.nome.trim().toLowerCase()];const d=u?Math.floor((Date.now()-new Date(u).getTime())/864e5):null;
                        return d===null?<div style={{fontSize:10,color:T.warnText,marginTop:1}}><Clock3 size={10} style={{verticalAlign:"-1px"}}/> sem atualização enviada</div>
                          :d>15?<div style={{fontSize:10,color:T.dangerText,marginTop:1}}><Clock3 size={10} style={{verticalAlign:"-1px"}}/> última atualização há {d} dias</div>
                          :<div style={{fontSize:10,color:T.muted,marginTop:1}}>atualizado há {d} dia{d===1?"":"s"}</div>;})()}
                      {cl.email&&<div style={{fontSize:10,color:T.muted,marginTop:1}}>{cl.email}</div>}
                      {cl.origem&&<div style={{fontSize:10,color:T.muted,marginTop:1}}>Origem: {cl.origem}{cl.indicadoPor?` (${cl.indicadoPor})`:""}</div>}
                    </td>
                    <td style={{padding:"10px 13px",color:T.muted,fontSize:11,fontFamily:"var(--font-ui)",whiteSpace:"nowrap"}}>{cl.tipoPessoa==="pj"?(cl.cnpj?"CNPJ "+cl.cnpj:"—"):(cl.cpf||"—")}</td>
                    <td style={{padding:"10px 13px",fontSize:11,whiteSpace:"nowrap"}}>
                      {cl.telefone?<PhoneLink phone={cl.telefone}/>:<span style={{color:T.muted}}>—</span>}
                    </td>
                    <td style={{padding:"10px 13px",fontSize:11,color:T.muted,maxWidth:160}}>
                      {cl.endereco?<div title={enderecoLinha(cl)+"\n"+cl.cidade}><div style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{enderecoLinha(cl)}</div>{cl.cidade&&<div style={{fontSize:10}}>{cl.cidade}</div>}</div>:"—"}
                    </td>
                    <td style={{padding:"10px 13px"}}>{aList.length>0?<ABadge area={aList[0]}/>:<span style={{color:T.muted,fontSize:11}}>—</span>}</td>
                    <td style={{padding:"10px 13px",color:T.accent,fontWeight:700}}>{fmt(cl.valorTotal)}</td>
                    <td style={{padding:"10px 13px"}}>
                      <div style={{fontSize:11,color:T.successText,fontWeight:600}}>{fmt(cl.valorRecebido)}</div>
                      <div style={{width:60,height:3,background:T.border,borderRadius:2,marginTop:3,overflow:"hidden"}}><div style={{width:`${pct}%`,height:"100%",background:T.accent}}/></div>
                    </td>
                    <td style={{padding:"10px 13px",fontSize:11,color:T.muted,textAlign:"center"}}>{cl.processos.length}</td>
                    <td style={{padding:"10px 13px"}}>
                      <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                        <button className="bhov" onClick={()=>setModalCliente(cl)} style={{background:T.infoBg,border:"none",borderRadius:5,padding:"5px 9px",fontSize:13}} title="Ver detalhes"><Search size={14}/></button>
                        <button className="bhov" onClick={()=>abrirAtualizar(cl)} style={{background:"#22c55e22",border:"1px solid #22c55e44",borderRadius:5,padding:"5px 9px",fontSize:13,color:"#16a34a",fontWeight:700}} title="Enviar atualização WhatsApp"><MessageCircle size={14}/></button>
                        <button className="bhov" onClick={()=>openEdit(cl)} style={{background:T.card2,border:`1px solid ${T.border2}`,borderRadius:5,padding:"5px 9px",fontSize:13}} title="Editar"><Pencil size={14}/></button>
                        <button className="bhov" onClick={()=>delCliente(cl)} style={{background:T.dangerBg,border:"none",borderRadius:5,padding:"5px 9px",fontSize:13}} title="Excluir"><Trash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>}

      {/* modal detalhe */}
      {modalCliente&&(
        <Modal T={T} title={modalCliente.nome} sub={`${modalCliente.processos.length} processo${modalCliente.processos.length!==1?"s":""} · ${[...modalCliente.areas].join(", ")}`} onClose={()=>setModalCliente(null)} width={680}>
          <div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
              {[[modalCliente.tipoPessoa==="pj"?"CNPJ":"CPF",(modalCliente.tipoPessoa==="pj"?modalCliente.cnpj:modalCliente.cpf)||"—"],["Telefone",modalCliente.telefone||"—"],["E-mail",modalCliente.email||"—"],["Endereço",modalCliente.endereco?enderecoLinha(modalCliente)+(modalCliente.cidade?" — "+modalCliente.cidade:"")+(modalCliente.cep?" · CEP "+modalCliente.cep:""):"—"]].map(([l,v])=>(
                <div key={l} style={{background:T.card2,borderRadius:8,padding:"10px 13px",border:`1px solid ${T.border}`}}>
                  <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",marginBottom:3}}>{l}</div>
                  <div style={{color:T.strong,fontSize:13}}>{l==="Telefone"&&modalCliente.telefone?<PhoneLink phone={modalCliente.telefone}/>:v}</div>
                </div>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
              {[["Honorários",fmt(modalCliente.valorTotal),T.accent],["Recebido",fmt(modalCliente.valorRecebido),T.successText],["A Receber",fmt(modalCliente.valorTotal-modalCliente.valorRecebido),T.warnText]].map(([l,v,cor])=>(
                <div key={l} style={{background:T.card2,borderRadius:8,padding:"10px 13px",border:`1px solid ${T.border}`,textAlign:"center"}}>
                  <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",marginBottom:4}}>{l}</div>
                  <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,fontWeight:700,color:cor}}>{v}</div>
                </div>
              ))}
            </div>
            {modalCliente.processos.length>0&&(
              <div>
                <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",marginBottom:8}}>Processos</div>
                {modalCliente.processos.map((p,i)=>{const st=STATUS_CFG[p.status]||STATUS_CFG.pendente;return(
                  <div key={i} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 13px",marginBottom:6,display:"flex",alignItems:"center",gap:10}}>
                    <ABadge area={p.area}/><span style={{fontSize:11,color:st.color,fontWeight:600}}><StatusIcon status={p.status} size={12}/> {st.label}</span>
                    <span style={{flex:1,color:T.muted,fontSize:11}}>{p.numeroProcesso||"Sem nº"}</span>
                    <span style={{color:T.accent,fontWeight:700}}>{fmt(p.valorTotal)}</span>
                  </div>
                );})}
              </div>
            )}
            {modalCliente.observacoes&&<div style={{marginTop:12,background:T.card2,borderRadius:8,padding:"10px 13px",border:`1px solid ${T.border}`}}><div style={{fontSize:10,color:T.muted,textTransform:"uppercase",marginBottom:3}}>Observações</div><div style={{color:T.text,fontSize:12,whiteSpace:"pre-wrap"}}>{modalCliente.observacoes}</div></div>}
            <div style={{marginTop:16,paddingTop:14,borderTop:`1px solid ${T.border}`,display:"flex",justifyContent:"center"}}>
              <button onClick={()=>{setModalCliente(null);abrirAtualizar(modalCliente);}} style={{background:"#16a34a",color:"#fff",border:"none",borderRadius:9,padding:"10px 24px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"var(--font-ui)",display:"flex",alignItems:"center",gap:8}}>
                Enviar Atualização pelo WhatsApp
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── MODAL ATUALIZAÇÃO WHATSAPP ── */}
      {modalAtualizar&&(
        <div onClick={e=>e.target===e.currentTarget&&!modoFila&&setModalAtualizar(null)} style={{position:"fixed",inset:0,background:"#00000090",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20}}>
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,width:"100%",maxWidth:620,maxHeight:"92vh",display:"flex",flexDirection:"column",boxShadow:"0 30px 90px #0009"}}>

            {/* header */}
            <div style={{padding:"18px 24px 14px",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:T.accent,fontWeight:700}}>
                  Atualização — {modalAtualizar.nome}
                </div>
                {modoFila&&<div style={{fontSize:11,color:T.warnText,fontWeight:600,marginTop:3}}>Fila: {filaIdx+1} de {fila.length} clientes</div>}
              </div>
              <button onClick={()=>modoFila?sairFila():setModalAtualizar(null)} title={modoFila?"Sair da fila":"Fechar"} style={{background:"none",border:"none",color:T.muted,fontSize:20,cursor:"pointer"}}><X size={14}/></button>
            </div>

            <div style={{overflowY:"auto",flex:1,padding:"18px 24px"}}>
              {/* info do cliente */}
              <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap"}}>
                {modalAtualizar.telefone&&<div style={{background:T.successBg,border:`1px solid ${T.successText}44`,borderRadius:8,padding:"8px 12px",fontSize:12,color:T.successText}}>{fmtTel(modalAtualizar.telefone)}</div>}
                {[...(modalAtualizar.areas||[])].filter(Boolean).map(a=><ABadge key={a} area={a}/>)}
              </div>

              {/* processos resumo */}
              {(modalAtualizar.processos||[]).length>0&&(
                <div style={{background:T.card2,borderRadius:8,border:`1px solid ${T.border}`,padding:"10px 14px",marginBottom:14}}>
                  <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",marginBottom:8}}>Processos do cliente</div>
                  {(modalAtualizar.processos||[]).map((p,i)=>{const st=STATUS_CFG[p.status]||STATUS_CFG.pendente;return(
                    <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,fontSize:12}}>
                      <span style={{color:st.color,fontWeight:600,display:"inline-flex"}}><StatusIcon status={p.status}/></span>
                      <span style={{color:T.muted,fontFamily:"var(--font-ui)",fontSize:11}}>{p.numeroProcesso||"Sem nº"}</span>
                      <ABadge area={p.area}/>
                      <span style={{marginLeft:"auto",color:T.accent,fontWeight:600}}>{fmt(p.valorTotal)}</span>
                    </div>
                  );})}
                </div>
              )}

              {/* botão gerar IA */}
              <div style={{display:"flex",gap:8,marginBottom:10,alignItems:"center"}}>
                <button onClick={()=>gerarComIA(modalAtualizar)} disabled={gerandoIA}
                  style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",border:"none",borderRadius:8,padding:"8px 16px",fontSize:12,fontWeight:600,cursor:gerandoIA?"wait":"pointer",fontFamily:"var(--font-ui)",display:"flex",alignItems:"center",gap:7,opacity:gerandoIA?.6:1}}>
                  {gerandoIA?<><span className="spin" style={{display:"inline-block",width:12,height:12,border:"2px solid #ffffff44",borderTopColor:"#fff",borderRadius:"50%"}}/>Gerando...</>:<><Sparkles size={14}/> Gerar com IA</>}
                </button>
                <button onClick={()=>setMsgAtualizar(msgPadrao(modalAtualizar))} style={{background:T.card2,border:`1px solid ${T.border2}`,borderRadius:8,padding:"8px 12px",fontSize:11,cursor:"pointer",color:T.muted,fontFamily:"var(--font-ui)"}}>
                  ↺ Modelo padrão
                </button>
                {erroIA&&<span style={{fontSize:11,color:T.dangerText}}>{erroIA}</span>}
              </div>

              {/* texto editável */}
              <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:6}}>Mensagem — revise antes de enviar</div>
              <textarea
                value={msgAtualizar}
                onChange={e=>setMsgAtualizar(e.target.value)}
                rows={10}
                style={{width:"100%",background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"12px 14px",color:T.text,fontFamily:"var(--font-ui)",fontSize:12,resize:"vertical",lineHeight:1.6}}
              />
              <div style={{fontSize:10,color:T.muted,marginTop:4,textAlign:"right"}}>{msgAtualizar.length} caracteres</div>
            </div>

            {/* footer ações */}
            <div style={{padding:"14px 24px",borderTop:`1px solid ${T.border}`,display:"flex",gap:10,alignItems:"center"}}>
              <button onClick={()=>modoFila?sairFila():setModalAtualizar(null)} style={{background:T.border,color:T.text,border:"none",borderRadius:7,padding:"8px 16px",fontSize:12,cursor:"pointer",fontFamily:"var(--font-ui)"}}>{modoFila?"Sair da fila":"Cancelar"}</button>
              <div style={{flex:1}}/>
              <button
                onClick={()=>{enviarWhatsApp(modalAtualizar,msgAtualizar);if(modoFila){setTimeout(()=>proximoFila(),600);}else{setModalAtualizar(null);}}}
                disabled={!msgAtualizar.trim()}
                style={{background:"#16a34a",color:"#fff",border:"none",borderRadius:9,padding:"10px 22px",fontSize:13,fontWeight:700,cursor:!msgAtualizar.trim()?"not-allowed":"pointer",fontFamily:"var(--font-ui)",display:"flex",alignItems:"center",gap:8,opacity:!msgAtualizar.trim()?.5:1}}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                {modoFila?`Enviar e ir para ${filaIdx+1<fila.length?fila[filaIdx+1].nome:"Concluir"}`:"Abrir WhatsApp"}
              </button>
            </div>

            {/* barra de progresso da fila */}
            {modoFila&&(
              <div style={{height:4,background:T.border,borderRadius:"0 0 16px 16px",overflow:"hidden"}}>
                <div style={{width:`${((filaIdx+1)/fila.length)*100}%`,height:"100%",background:"#16a34a",transition:"width .4s"}}/>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB CONFIGURAÇÕES — backup e exportação
═══════════════════════════════════════════════════════ */
function TabConfig({T,contracts,costs,manual,clientesExtra,contatos,audiencias,parceiros,dativas=[],setDativas,setParceiros,setContracts,setCosts,setManual,setClientesExtra,setContatos,setAudiencias}){
  const [msg,setMsg]=useState("");
  const [chave,setChave]=useState(getAntKey());
  const [backups,setBackups]=useState(null);
  useEffect(()=>{listBackups().then(setBackups).catch(()=>setBackups([]));},[]);
  async function restaurar(b){
    if(!await askConfirm(`Restaurar o backup automático de ${b.id.slice(7)}?\nIsso substituirá TODOS os dados atuais${Array.isArray(b.data.dativas)?"":", exceto os Dativos, que não constam neste backup antigo"}.`))return;
    const d=b.data;
    setContracts(d.contracts||[]);setCosts(d.costs||[]);setManual(d.manual||[]);setClientesExtra(d.clientesExtra||[]);setContatos(d.contatos||{});setAudiencias(d.audiencias||[]);if(Array.isArray(d.parceiros))setParceiros(d.parceiros);if(Array.isArray(d.dativas))setDativas(d.dativas); // backups antigos não têm dativos: mantém os atuais
    setMsg("Backup restaurado! Os dados serão sincronizados.");setTimeout(()=>setMsg(""),4000);
  }
  function baixar(b){
    const blob=new Blob([JSON.stringify(b.data,null,2)],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`lexcontrol-${b.id}.json`;a.click();
  }

  function exportBackup(){
    const data={contracts,costs,manual,clientesExtra,contatos,audiencias,parceiros,dativas,exportedAt:new Date().toISOString()};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download=`lexcontrol-backup-${new Date().toLocaleDateString("pt-BR").replace(/\//g,"-")}.json`;
    a.click();setMsg("Backup exportado com sucesso!");setTimeout(()=>setMsg(""),3000);
  }

  function importBackup(e){
    const file=e.target.files?.[0];if(!file)return;
    const r=new FileReader();
    r.onload=async ev=>{
      try{
        const data=JSON.parse(ev.target.result);
        if(!await askConfirm(`Importar backup de ${data.exportedAt?.slice(0,10)||"data desconhecida"}?\nIsso substituirá TODOS os dados atuais.`))return;
        if(Array.isArray(data.contracts))setContracts(data.contracts);
        if(Array.isArray(data.costs))setCosts(data.costs);
        if(Array.isArray(data.manual))setManual(data.manual);
        if(Array.isArray(data.clientesExtra))setClientesExtra(data.clientesExtra);
        if(data.contatos&&typeof data.contatos==="object")setContatos(data.contatos);
        if(Array.isArray(data.audiencias))setAudiencias(data.audiencias);
        if(Array.isArray(data.parceiros))setParceiros(data.parceiros);
        if(Array.isArray(data.dativas))setDativas(data.dativas);
        setMsg("Backup importado! Os dados serão sincronizados.");setTimeout(()=>setMsg(""),4000);
      }catch(err){setMsg("Erro: arquivo inválido — "+err.message);}
    };
    r.readAsText(file);e.target.value="";
  }

  function exportClientesCSV(){
    const clientes={};
    contracts.forEach(c=>{if(!c.cliente)return;const k=c.cliente.trim();if(!clientes[k])clientes[k]={nome:c.cliente,telefone:c.telefone||"",area:c.areaAtuacao||"",processos:0,valorTotal:0};clientes[k].processos++;clientes[k].valorTotal+=fmtN(c.valorTotal);if(c.telefone&&!clientes[k].telefone)clientes[k].telefone=c.telefone;});
    manual.forEach(p=>{if(!p.cliente)return;const k=p.cliente.trim();if(!clientes[k])clientes[k]={nome:p.cliente,telefone:p.telefone||"",area:p.areaAtuacao||"",processos:0,valorTotal:0};clientes[k].valorTotal+=fmtN(p.valor);if(p.telefone&&!clientes[k].telefone)clientes[k].telefone=p.telefone;});
    const ex=n=>(clientesExtra||[]).find(e=>e.nome.trim().toLowerCase()===n.trim().toLowerCase())||{};
    const rows=[["Nome","Telefone","Área","Processos","Valor Total","Origem","Indicado por"],...Object.values(clientes).map(c=>[c.nome,c.telefone,c.area,c.processos,c.valorTotal.toFixed(2),ex(c.nome).origem||"",ex(c.nome).indicadoPor||""])];
    const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download=`clientes-${new Date().toLocaleDateString("pt-BR").replace(/\//g,"-")}.csv`;
    a.click();setMsg("Lista de clientes exportada!");setTimeout(()=>setMsg(""),3000);
  }

  function exportPagamentosCSV(){
    const rows=[["Cliente","Advogado","Área","Processo","Descrição","Valor","Mês","Ano","Forma Pgto","Status","Data"]];
    const all=[
      ...contracts.flatMap(c=>(c.schedule||[]).map(s=>({cliente:c.cliente,advogado:c.advogado,area:c.areaAtuacao,processo:c.numeroProcesso,descricao:s.descricao,valor:s.valor,mes:s.mes,ano:s.ano,forma:c.formaPagamento,pago:s.pago,data:""}))),
      ...manual.map(p=>({cliente:p.cliente,advogado:p.advogado,area:p.areaAtuacao,processo:p.numeroProcesso,descricao:p.descricao,valor:p.valor,mes:p.mes,ano:p.ano,forma:p.formaPagamento,pago:p.pago,data:p.dataLancamento})),
    ];
    all.forEach(p=>rows.push([p.cliente,p.advogado,p.area,p.processo,p.descricao,fmtN(p.valor).toFixed(2),MFL[p.mes-1],p.ano,p.forma,p.pago?"Recebido":"Pendente",p.data]));
    const csv=rows.map(r=>r.map(v=>`"${String(v||"").replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download=`pagamentos-${new Date().toLocaleDateString("pt-BR").replace(/\//g,"-")}.csv`;
    a.click();setMsg("Pagamentos exportados!");setTimeout(()=>setMsg(""),3000);
  }

  const suspeitos=valoresSuspeitos({contracts,manual,costs});
  const BtnCard=({icon,title,desc,onClick,variant="primary",upload=false})=>(
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"20px 22px",display:"flex",flexDirection:"column",gap:8}}>
      <div style={{color:T.accent,display:"flex"}}>{icon}</div>
      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:17,color:T.strong,fontWeight:600}}>{title}</div>
      <div style={{fontSize:11,color:T.muted,flex:1}}>{desc}</div>
      {upload
        ?<label style={{background:T.accent,color:T.accentText,border:"none",borderRadius:7,padding:"8px 16px",cursor:"pointer",fontFamily:"var(--font-ui)",fontSize:12,fontWeight:600,textAlign:"center",display:"block"}}>
          Escolher arquivo<input type="file" accept=".json" style={{display:"none"}} onChange={importBackup}/>
        </label>
        :<Btn T={T} variant={variant} onClick={onClick} style={{alignSelf:"flex-start"}}>{title}</Btn>}
    </div>
  );

  return(
    <div>
      {msg&&<div style={{background:msg.startsWith("Erro")?T.dangerBg:T.successBg,border:`1px solid ${msg.startsWith("Erro")?T.dangerText:T.successText}44`,color:msg.startsWith("Erro")?T.dangerText:T.successText,borderRadius:8,padding:"10px 16px",marginBottom:16,fontSize:13}}>{msg}</div>}

      <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:12,borderBottom:`1px solid ${T.border}`,paddingBottom:6}}>Conferência de valores</div>
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"14px 18px",marginBottom:24,fontSize:12}}>
        {suspeitos.length===0?<div style={{color:T.muted}}>Nenhum valor suspeito encontrado.</div>:<>
          <div style={{color:T.warnText,fontWeight:600,marginBottom:6}}>{suspeitos.length} valor{suspeitos.length>1?"es":""} para conferir</div>
          <div style={{color:T.muted,marginBottom:8}}>Antes, um valor digitado com ponto de milhar (1.500,50) era gravado errado (1,50). Confira e corrija no próprio lançamento. Nada aqui é alterado sozinho, e valores baixos podem estar certos.</div>
          <div style={{maxHeight:320,overflowY:"auto"}}>{suspeitos.map(x=>(
            <div key={x.k} style={{display:"flex",gap:10,padding:"6px 0",borderTop:`1px solid ${T.border}`,flexWrap:"wrap"}}>
              <span style={{width:74,color:T.muted}}>{x.onde}</span>
              <span style={{flex:"1 1 200px",color:T.strong}}>{x.nome} <span style={{color:T.muted}}>· {x.desc}{x.mes?` · ${MFS[x.mes-1]}/${x.ano}`:""}</span></span>
              <b style={{color:T.strong}}>{fmt(x.valor)}</b>
              <span style={{color:T.muted}}>{x.motivo}{x.total?` (${fmt(x.total)})`:""}</span>
            </div>))}</div></>}
      </div>

      <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:12,borderBottom:`1px solid ${T.border}`,paddingBottom:6}}>Backup dos Dados</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:12,marginBottom:24}}>
        <BtnCard icon={<Save size={26} strokeWidth={1.6}/>} title="Exportar Backup" desc="Salva todos os dados (contratos, custos, pagamentos, dativos) em um arquivo JSON." onClick={exportBackup}/>
        <BtnCard icon={<FolderOpen size={26} strokeWidth={1.6}/>} title="Importar Backup" desc="Restaura dados de um arquivo JSON exportado anteriormente. Substitui tudo." upload={true}/>
      </div>

      <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:12,borderBottom:`1px solid ${T.border}`,paddingBottom:6}}>Backups automáticos (semanais, guardados na nuvem)</div>
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"14px 18px",marginBottom:24}}>
        {backups===null?<div style={{color:T.muted,fontSize:12}}>Carregando...</div>
          :backups.length===0?<div style={{color:T.muted,fontSize:12}}>Nenhum backup ainda. O primeiro é criado automaticamente ao abrir o sistema com dados cadastrados.</div>
          :backups.map(b=>(
            <div key={b.id} style={{display:"flex",alignItems:"center",gap:10,padding:"6px 0",borderBottom:`1px solid ${T.border}`,fontSize:12}}>
              <span style={{flex:1,color:T.strong}}><Calendar size={13} style={{verticalAlign:"-2px"}}/> {b.id.slice(7).split("-").reverse().join("/")}</span>
              <span style={{color:T.muted}}>{(b.data.contracts||[]).length} contratos · {(b.data.manual||[]).length} pagamentos · {Array.isArray(b.data.dativas)?`${b.data.dativas.length} dativos`:"sem os dativos"}</span>
              <Btn T={T} variant="ghost" onClick={()=>baixar(b)}><DownloadI size={13}/> Baixar</Btn>
              <Btn T={T} variant="secondary" onClick={()=>restaurar(b)}><Undo2 size={13}/> Restaurar</Btn>
            </div>))}
        <div style={{fontSize:10,color:T.muted,marginTop:10}}>Mantém os 8 mais recentes. Para guardar no Google Drive, use “Exportar Backup” e salve o arquivo na pasta do Drive.</div>
      </div>

      <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:12,borderBottom:`1px solid ${T.border}`,paddingBottom:6}}>Chave da IA (Anthropic)</div>
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"14px 18px",marginBottom:24,display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
        <input type="password" value={chave} onChange={e=>setChave(e.target.value)} placeholder="sk-ant-..." style={{flex:1,minWidth:220,background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"8px 12px",color:T.text,fontFamily:"var(--font-ui)",fontSize:12}}/>
        <Btn T={T} onClick={()=>{setAntKey(chave.trim());notify("Chave salva neste aparelho.");}}>Salvar</Btn>
        <div style={{fontSize:10,color:T.muted,flexBasis:"100%"}}>Fica guardada só neste navegador/aparelho (não vai para o GitHub nem para o Firebase). Configure uma vez em cada dispositivo.</div>
      </div>

      <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:12,borderBottom:`1px solid ${T.border}`,paddingBottom:6}}>Exportar Relatórios (CSV)</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:12,marginBottom:24}}>
        <BtnCard icon={<UsersI size={26} strokeWidth={1.6}/>} title="Lista de Clientes" desc="Exporta nome, telefone, área, número de processos e valor total por cliente." onClick={exportClientesCSV} variant="ghost"/>
        <BtnCard icon={<Banknote size={26} strokeWidth={1.6}/>} title="Pagamentos" desc="Exporta todos os pagamentos (cronogramas + manuais) com status e valores." onClick={exportPagamentosCSV} variant="ghost"/>
      </div>

      <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:12,borderBottom:`1px solid ${T.border}`,paddingBottom:6}}>Resumo dos Dados</div>
      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
        {[[<FileText size={22}/>,"Contratos",contracts.length],[<Building2 size={22}/>,"Custos",costs.length],[<Banknote size={22}/>,"Pagamentos Manuais",manual.length]].map(([ic,lb,vl])=>(
          <div key={lb} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:"12px 18px",textAlign:"center",flex:"1 1 120px"}}>
            <div style={{color:T.accent,display:"flex",justifyContent:"center",marginBottom:4}}>{ic}</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:700,color:T.accent}}>{vl}</div>
            <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.07em",marginTop:2}}>{lb}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB LINKS ÚTEIS — portais e consultas jurídicas
═══════════════════════════════════════════════════════ */
const LINKS_DATA=[
  {cat:"Tribunais e Processos",items:[
    {label:"CNJ — Consulta Processual",url:"https://www.cnj.jus.br/",desc:"Consulta unificada de processos"},
    {label:"TJ-PR — PROJUDI",url:"https://projudi.tjpr.jus.br/projudi/",desc:"Processo judicial digital do Paraná (exige certificado ou login)"},
    {label:"TJ-PR — Portal",url:"https://www.tjpr.jus.br/",desc:"Certidões, calendário de feriados forenses, decretos e DJe"},
    {label:"Consulta pública PDPJ",url:"https://portaldeservicos.pdpj.jus.br/consulta",desc:"Consulta processual unificada (PJe e outros sistemas)"},
    {label:"TRT-PR (9ª Região)",url:"https://www.trt9.jus.br/",desc:"Tribunal Regional do Trabalho do Paraná"},
    {label:"TRF-4 (4ª Região)",url:"https://www.trf4.jus.br/",desc:"Tribunal Regional Federal — Sul do Brasil"},
    {label:"STJ — Consulta",url:"https://www.stj.jus.br/sites/portalp/Inicio",desc:"Superior Tribunal de Justiça"},
    {label:"STF — Portal",url:"https://portal.stf.jus.br/",desc:"Supremo Tribunal Federal"},
  ]},
  {cat:"Previdência e INSS",items:[
    {label:"INSS — Meu INSS",url:"https://meu.inss.gov.br/",desc:"Portal de serviços do INSS"},
    {label:"CNIS — Consulta",url:"https://meu.inss.gov.br/",desc:"Cadastro Nacional de Informações Sociais"},
    {label:"CJF — Cálculo (SICOM)",url:"https://sicom.cjf.jus.br/sicomIndex.php",desc:"Sistema de cálculos do Conselho da Justiça Federal: atualização monetária e juros"},
    {label:"CJF — Justiça Federal",url:"https://www.cjf.jus.br/",desc:"Manual de Cálculos da Justiça Federal e tabelas da TNU"},
  ]},
  {cat:"Intimações e Diários",items:[
    {label:"Domicílio Judicial Eletrônico",url:"https://domicilio-eletronico.pdpj.jus.br/",desc:"Citações e intimações eletrônicas (login gov.br)"},
    {label:"DJEN — Comunicações Processuais",url:"https://comunica.pje.jus.br/",desc:"Diário de Justiça Eletrônico Nacional: publicações e intimações"},
    {label:"Diário Oficial da União",url:"https://www.in.gov.br/",desc:"Publicações oficiais da União"},
    {label:"BNMP — Mandados de Prisão",url:"https://portalbnmp.cnj.jus.br/",desc:"Banco Nacional de Medidas Penais e Prisões"},
  ]},
  {cat:"Veículos, Imóveis e Patrimônio",items:[
    {label:"DETRAN-PR — Extrato de Veículo",url:"https://www.detran.pr.gov.br/servicos/Transporte-e-Transito/Veiculos/Consultar-extrato-de-veiculo-0A30boka",desc:"Débitos, restrições e gravames por placa/Renavam"},
    {label:"DETRAN-PR — Portal",url:"https://www.detran.pr.gov.br/",desc:"Serviços de veículos e habilitação (CNH, pontuação)"},
    {label:"Tabela FIPE",url:"https://veiculos.fipe.org.br/",desc:"Valor de mercado de veículos"},
    {label:"ONR — Registro de Imóveis",url:"https://registradores.onr.org.br/",desc:"Matrícula, certidão de ônus reais e busca de imóveis por CPF/CNPJ (pago)"},
    {label:"CNIB — Indisponibilidade de Bens",url:"https://www.indisponibilidade.org.br/",desc:"Central Nacional de Indisponibilidade de Bens"},
    {label:"Registro de Imóveis — IRIB",url:"https://www.registrodeimoveis.org.br/",desc:"Notícias e serviços dos cartórios de imóveis"},
    {label:"Prefeitura de Cascavel",url:"https://www.cascavel.pr.gov.br/",desc:"Cadastro imobiliário, IPTU, valor venal e ITBI"},
    {label:"Meu Imóvel Rural (gov.br)",url:"https://www.gov.br/pt-br/servicos/consultar-dados-de-imoveis-rurais-na-plataforma-meu-imovel-rural",desc:"Dados de imóveis rurais (CCIR, ITR, CAR)"},
    {label:"SICAR — Consulta Pública do CAR",url:"https://www.car.gov.br/publico/imoveis/index",desc:"Cadastro Ambiental Rural por imóvel"},
    {label:"SIGEF — INCRA",url:"https://sigef.incra.gov.br/",desc:"Georreferenciamento e certificação de imóveis rurais"},
    {label:"ANAC — Aeronaves (RAB)",url:"https://www.gov.br/anac/pt-br",desc:"Registro Aeronáutico Brasileiro: consulta de aeronave e proprietário"},
  ]},
  {cat:"Empresas e Sócios",items:[
    {label:"Receita — Consulta CNPJ",url:"https://solucoes.receita.fazenda.gov.br/Servicos/cnpjreva/Cnpjreva_Solicitacao.asp",desc:"Cartão CNPJ, situação, atividade e quadro societário"},
    {label:"JUCEPAR — Junta Comercial do PR",url:"https://www.juntacomercial.pr.gov.br/",desc:"Contratos sociais, sócios e certidões de empresas"},
  ]},
  {cat:"Pessoas e Certidões",items:[
    {label:"Receita — Situação do CPF",url:"https://servicos.receita.fazenda.gov.br/servicos/cpf/consultasituacao/consultapublica.asp",desc:"Consulta com CPF e data de nascimento"},
    {label:"CNDT — Débitos Trabalhistas",url:"https://cndt-certidao.tst.jus.br/inicio.faces",desc:"Certidão Negativa de Débitos Trabalhistas (TST)"},
    {label:"Cenprot — Pesquisa de Protesto",url:"https://site.cenprotnacional.org.br/",desc:"Protestos em cartórios de todo o Brasil por CPF/CNPJ"},
    {label:"Registro Civil — Certidões",url:"https://registrocivil.org.br/",desc:"Certidões de nascimento, casamento e óbito online"},
    {label:"e-Notariado",url:"https://www.e-notariado.org.br/",desc:"Atos notariais online, procurações e escrituras"},
    {label:"CENSEC",url:"https://www.censec.org.br/",desc:"Central Notarial: testamentos, procurações e escrituras"},
    {label:"TSE — Serviços Eleitorais",url:"https://www.tse.jus.br/",desc:"Situação do título, local de votação e certidões eleitorais"},
    {label:"Portal da Transparência",url:"https://portaldatransparencia.gov.br/",desc:"Benefícios, servidores e sanções (CEIS/CNEP)"},
  ]},
  {cat:"Serviços ao Cliente",items:[
    {label:"Registrato — Banco Central",url:"https://www.bcb.gov.br/meubc/registrato",desc:"O cliente consulta suas dívidas e relacionamentos bancários (login gov.br)"},
    {label:"Valores a Receber — BC",url:"https://valoresareceber.bcb.gov.br/",desc:"Dinheiro esquecido em bancos e consórcios"},
    {label:"Consumidor.gov.br",url:"https://www.consumidor.gov.br/",desc:"Reclamações de consumo com resposta das empresas"},
    {label:"Procon-PR",url:"https://www.procon.pr.gov.br/",desc:"Defesa do consumidor no Paraná"},
  ]},
  {cat:"Assinatura e Ferramentas",items:[
    {label:"Assinador gov.br / ITI",url:"https://assinador.iti.br/",desc:"Assinatura eletrônica e digital de documentos"},
    {label:"Verificador de Conformidade — ITI",url:"https://verificador.iti.gov.br/",desc:"Valida assinaturas digitais ICP-Brasil"},
    {label:"Correios — Busca de CEP",url:"https://buscacepinter.correios.com.br/app/endereco/index.php",desc:"Endereço por CEP e CEP por endereço"},
  ]},
  {cat:"Legislação e Jurisprudência",items:[
    {label:"LegisWeb / Planalto",url:"https://www.planalto.gov.br/legislacao",desc:"Legislação federal compilada"},
    {label:"JusBrasil",url:"https://www.jusbrasil.com.br/",desc:"Processos, jurisprudência e legislação"},
    {label:"IBGE — Inflação (IPCA/INPC)",url:"https://ibge.gov.br/explica/inflacao.php",desc:"Séries históricas dos índices; para calcular, use a Calculadora do Cidadão"},
    {label:"Calculadora do Cidadão — Banco Central",url:"https://www3.bcb.gov.br/CALCIDADAO/publico/exibirFormCorrecaoValores.do?method=exibirFormCorrecaoValores",desc:"Correção de valores por IPCA, INPC, IGP-M, SELIC e outros índices"},
  ]},
  {cat:"OAB e Cadastros",items:[
    {label:"CNA — Cadastro Nacional de Advogados",url:"https://cna.oab.org.br/",desc:"Consulta de advogados inscritos e situação na OAB"},
    {label:"OAB Nacional",url:"https://www.oab.org.br/",desc:"Portal da OAB federal"},
    {label:"OAB-PR",url:"https://www.oabpr.org.br/",desc:"Ordem dos Advogados do Brasil — Paraná"},
    {label:"Receita Federal — CPF/CNPJ",url:"https://www.receita.fazenda.gov.br/",desc:"Consulta de CPF e CNPJ"},
  ]},
];

function TabLinks({T}){
  return(
    <div>
      {LINKS_DATA.map(grupo=>(
        <div key={grupo.cat} style={{marginBottom:24}}>
          <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:10,borderBottom:`1px solid ${T.border}`,paddingBottom:6}}>{grupo.cat}</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:8}}>
            {grupo.items.map(link=>(
              <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className="link-card"
                style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:10,padding:"12px 16px",textDecoration:"none",display:"flex",flexDirection:"column",gap:4}}>
                <div style={{fontSize:13,color:T.accent,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"space-between",gap:8}}>{link.label}<ExternalLink size={14} className="link-arrow"/></div>
                <div style={{fontSize:11,color:T.muted}}>{link.desc}</div>
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Relógio ao vivo ── */
const DIAS_SEMANA = ["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
/* ═══ AUDIÊNCIAS ═══ */
const p2=n=>String(n).padStart(2,"0");
const toISO=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
const hojeISO=()=>toISO(new Date());
const parseISO=s=>{const [y,m,d]=(s||"").split("-").map(Number);return new Date(y||1970,(m||1)-1,d||1);};
const diasAte=iso=>Math.round((parseISO(iso)-parseISO(hojeISO()))/864e5);
const fmtBR=iso=>iso?iso.split("-").reverse().join("/"):"—";
const rotuloDias=n=>n===0?"Hoje":n===1?"Amanhã":n>1?`em ${n} dias`:n===-1?"Ontem":`há ${-n} dias`;
const AUD_TIPOS=["Conciliação","Instrução","Instrução e Julgamento","Una","Perícia","Julgamento","Sustentação oral","Admonitória","Outra"];
const AUD_STATUS={
  agendada:{label:"Agendada",color:"#3b82f6"},
  realizada:{label:"Realizada",color:"#10b981"},
  redesignada:{label:"Redesignada",color:"#a78bfa"},
  cancelada:{label:"Cancelada",color:"#94a3b8"},
};
const newAud=()=>({id:null,data:hojeISO(),hora:"09:00",cliente:"",numeroProcesso:"",tipo:"Conciliação",status:"agendada",modalidade:"Presencial",local:"",link:"",advogado:ADV_PRINCIPAL,observacoes:""});
const dataParaISO=v=>{if(!v)return "";if(/^\d{4}-\d{2}-\d{2}$/.test(v))return v;const m=String(v).match(/(\d{2})\/(\d{2})\/(\d{4})/);return m?`${m[3]}-${m[2]}-${m[1]}`:"";};
/* ── Exportação para a agenda do celular (.ics) com alarmes de 1 dia e 1 hora antes ── */
const icsEsc=t=>String(t||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n");
const icsFold=l=>{let o="";while(l.length>73){o+=l.slice(0,73)+"\r\n ";l=l.slice(73);}return o+l;};
const icsUTC=(iso,hora,addMin=0)=>{ // horário de Brasília (UTC-3, sem horário de verão) -> UTC
  const [y,m,d]=iso.split("-").map(Number),[H,M]=(hora||"09:00").split(":").map(Number);
  return new Date(Date.UTC(y,m-1,d,H+3,(M||0)+addMin)).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
};
function gerarICS(auds){
  const agora=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//LexControl//Audiencias//PT-BR","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:Audiências — LexControl"];
  auds.forEach(a=>{
    const onde=a.modalidade==="Virtual"?(a.link||"Audiência virtual"):(a.local||"");
    const desc=[`Cliente: ${a.cliente}`,a.numeroProcesso&&`Processo: ${a.numeroProcesso}`,`Tipo: ${a.tipo}`,`Modalidade: ${a.modalidade}`,a.advogado&&`Advogado(a): ${a.advogado}`,a.link&&`Link: ${a.link}`,a.observacoes&&`Obs.: ${a.observacoes}`].filter(Boolean).join("\n");
    L.push("BEGIN:VEVENT",`UID:aud-${a.id}@lexcontrol`,`DTSTAMP:${agora}`,`DTSTART:${icsUTC(a.data,a.hora)}`,`DTEND:${icsUTC(a.data,a.hora,60)}`,
      `SUMMARY:${icsEsc(`Audiência ${a.tipo} — ${a.cliente}`)}`,`DESCRIPTION:${icsEsc(desc)}`);
    if(onde)L.push(`LOCATION:${icsEsc(onde)}`);
    L.push("BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${icsEsc(`Audiência amanhã: ${a.cliente}`)}`,"TRIGGER:-P1D","END:VALARM",
           "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${icsEsc(`Audiência em 1 hora: ${a.cliente}`)}`,"TRIGGER:-PT1H","END:VALARM","END:VEVENT");
  });
  L.push("END:VCALENDAR");
  return L.map(icsFold).join("\r\n")+"\r\n";
}
function baixarICS(nome,auds){
  const blob=new Blob([gerarICS(auds)],{type:"text/calendar;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nome;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
const ordAud=(a,b)=>(a.data+(a.hora||"")).localeCompare(b.data+(b.hora||""));

function MiniCalendar({T,audiencias,setTab,onClose}){
  const hoje=new Date();
  const [ref,setRef]=useState(new Date(hoje.getFullYear(),hoje.getMonth(),1));
  const [sel,setSel]=useState(toISO(hoje));
  const boxRef=useRef(null);
  useEffect(()=>{
    const down=e=>{if(boxRef.current&&!boxRef.current.contains(e.target)&&!e.target.closest?.(".cal-trigger"))onClose();};
    const key=e=>{if(e.key==="Escape")onClose();};
    document.addEventListener("mousedown",down);document.addEventListener("keydown",key);
    return()=>{document.removeEventListener("mousedown",down);document.removeEventListener("keydown",key);};
  },[]);
  const porDia={};
  audiencias.filter(a=>a.status!=="cancelada").forEach(a=>{(porDia[a.data]=porDia[a.data]||[]).push(a);});
  const y=ref.getFullYear(),m=ref.getMonth();
  const inicio=new Date(y,m,1).getDay(),dias=new Date(y,m+1,0).getDate();
  const cels=[...Array(inicio).fill(null),...Array.from({length:dias},(_,i)=>i+1)];
  const doDia=(porDia[sel]||[]).slice().sort(ordAud);
  const nav=d=>setRef(new Date(y,m+d,1));
  const arrow={background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,width:30,height:30,color:T.text,cursor:"pointer"};
  return(
    <div ref={boxRef} className="pop cal-pop" style={{background:T.card,border:`1px solid ${T.border}`,boxShadow:"var(--shadow-lg)"}}>
      <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}>
        <button className="bhov" style={arrow} onClick={()=>nav(-1)} aria-label="Mês anterior"><ChevronLeft size={16}/></button>
        <div style={{flex:1,textAlign:"center",fontFamily:"var(--font-display)",fontSize:18,fontWeight:700,color:T.strong}}>{MFL[m]} {y}</div>
        <button className="bhov" style={arrow} onClick={()=>nav(1)} aria-label="Próximo mês"><ChevronRight size={16}/></button>
      </div>
      <div className="cal-grid" style={{color:T.muted,fontSize:10,fontWeight:600,marginBottom:4}}>
        {["D","S","T","Q","Q","S","S"].map((d,i)=><div key={i} style={{textAlign:"center"}}>{d}</div>)}
      </div>
      <div className="cal-grid">
        {cels.map((d,i)=>{
          if(!d)return <div key={i}/>;
          const iso=`${y}-${p2(m+1)}-${p2(d)}`;
          const n=(porDia[iso]||[]).length,ehHoje=iso===toISO(hoje),ehSel=iso===sel;
          return(
            <button key={i} onClick={()=>setSel(iso)} className="cal-day"
              style={{background:ehSel?T.accent:"transparent",color:ehSel?T.accentText:T.text,outline:ehHoje&&!ehSel?`2px solid ${T.accent}`:"none",fontWeight:ehHoje||n?700:400}}>
              {d}
              {n>0&&<span className="cal-dot" style={{background:ehSel?T.accentText:"#dc2626"}}>{n>1?n:""}</span>}
            </button>);
        })}
      </div>
      <div style={{borderTop:`1px solid ${T.border}`,marginTop:10,paddingTop:10}}>
        <div style={{fontSize:11,fontWeight:600,color:T.muted,textTransform:"uppercase",letterSpacing:".06em",marginBottom:6}}>{fmtBR(sel)} · {doDia.length?`${doDia.length} audiência${doDia.length>1?"s":""}`:"sem audiências"}</div>
        {doDia.map(a=>(
          <div key={a.id} style={{display:"flex",gap:8,fontSize:12,padding:"4px 0",color:T.text}}>
            <b style={{color:T.accent,minWidth:42}}>{a.hora||"—"}</b>
            <span style={{flex:1,minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a.cliente||"—"} <span style={{color:T.muted}}>· {a.tipo}</span></span>
          </div>))}
        <div style={{display:"flex",gap:8,marginTop:10}}>
          <Btn T={T} variant="ghost" style={{flex:1,padding:"6px 10px",fontSize:12}} onClick={()=>{setRef(new Date(hoje.getFullYear(),hoje.getMonth(),1));setSel(toISO(hoje));}}>Hoje</Btn>
          <Btn T={T} style={{flex:2,padding:"6px 10px",fontSize:12}} onClick={()=>{setTab("audiencias");onClose();}}>Ver audiências</Btn>
        </div>
      </div>
    </div>
  );
}

function TabAudiencias({T,audiencias,setAudiencias,contracts,manual,clientesExtra}){
  const [filtro,setFiltro]=useState("proximas");
  const [busca,setBusca]=useState("");
  const [modal,setModal]=useState(null); // objeto em edição
  const hoje=hojeISO();

  const clientes=[...new Map([...contracts.map(c=>[c.cliente,c]),...manual.map(p=>[p.cliente,p]),...(clientesExtra||[]).map(c=>[c.nome,c])]
    .filter(([n])=>n&&n.trim()).map(([n,o])=>[n.trim().toLowerCase(),{nome:n.trim(),tel:o.telefone||"",proc:o.numeroProcesso||""}])).values()];
  const telDe=nome=>(clientes.find(c=>c.nome.toLowerCase()===(nome||"").trim().toLowerCase())||{}).tel||"";

  const lista=audiencias.filter(a=>{
    if(busca&&!`${a.cliente} ${a.numeroProcesso} ${a.local} ${a.tipo}`.toLowerCase().includes(busca.toLowerCase()))return false;
    if(filtro==="proximas")return a.data>=hoje&&a.status==="agendada";
    if(filtro==="passadas")return a.data<hoje||a.status!=="agendada";
    return true;
  }).sort((a,b)=>filtro==="passadas"?ordAud(b,a):ordAud(a,b));

  const urgentes=audiencias.filter(a=>a.status==="agendada"&&diasAte(a.data)>=0&&diasAte(a.data)<=1).sort(ordAud);

  function salvar(){
    if(!modal.cliente.trim()||!modal.data)return;
    setAudiencias(p=>modal.id?p.map(a=>a.id===modal.id?modal:a):[...p,{...modal,id:genId()}]);
    setModal(null);
  }
  async function excluir(a){if(!await askConfirm(`Excluir a audiência de ${a.cliente} em ${fmtBR(a.data)}?`))return;setAudiencias(p=>p.filter(x=>x.id!==a.id));}
  const setStatus=(a,st)=>setAudiencias(p=>p.map(x=>x.id===a.id?{...x,status:st}:x));
  function lembrar(a){
    const tel=telDe(a.cliente).replace(/\D/g,"");
    if(!tel){notify("Este cliente não tem telefone cadastrado.");return;}
    const num=tel.length===10||tel.length===11?"55"+tel:tel;
    const onde=a.modalidade==="Virtual"?`por videoconferência${a.link?` (link: ${a.link})`:""}`:`${a.local||"no local a confirmar"}`;
    const msg=`Olá, ${a.cliente}! Passando para lembrar da sua audiência${a.tipo?` de ${a.tipo}`:""}${a.numeroProcesso?` (processo nº ${a.numeroProcesso})`:""}, marcada para ${fmtBR(a.data)}${a.hora?` às ${a.hora}`:""}, ${onde}.\n\nQualquer dúvida, estou à disposição.\n\n${ADV_PRINCIPAL} Savi — Advocacia`;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`,"_blank");
  }
  const seg=(id,label)=>(<button key={id} onClick={()=>setFiltro(id)} className="bhov"
    style={{background:filtro===id?T.tabActive:"transparent",color:filtro===id?T.tabActiveText:T.muted,border:"none",borderRadius:7,padding:"7px 14px",fontSize:13,fontWeight:filtro===id?600:500,cursor:"pointer"}}>{label}</button>);
  const iconBtn={border:"none",borderRadius:6,padding:"6px 9px",cursor:"pointer"};

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{display:"flex",gap:3,background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:3}}>
          {seg("proximas","Próximas")}{seg("passadas","Passadas")}{seg("todas","Todas")}
        </div>
        <div style={{flex:1}}/>
        <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar cliente, processo, vara..." className="field" style={{background:T.inp,border:`1px solid ${T.border2}`,color:T.text,minWidth:260}}/>
        <Btn T={T} variant="ghost" onClick={()=>{const f=audiencias.filter(a=>a.status==="agendada"&&a.data>=hoje).sort(ordAud);if(!f.length){notify("Não há audiências agendadas para exportar.");return;}baixarICS("audiencias-lexcontrol.ics",f);}}><CalendarPlus size={15}/> Exportar agenda</Btn>
        <Btn T={T} onClick={()=>setModal(newAud())}><Plus size={15}/> Nova Audiência</Btn>
      </div>

      {urgentes.length>0&&(
        <div style={{background:T.warnBg,border:`1px solid ${T.warnText}55`,color:T.warnText,borderRadius:10,padding:"12px 16px",marginBottom:16,display:"flex",gap:10,alignItems:"flex-start"}}>
          <BellRing size={18} style={{flexShrink:0,marginTop:1}}/>
          <div style={{fontSize:13}}>
            {urgentes.map(a=><div key={a.id}><b>{rotuloDias(diasAte(a.data))}{a.hora?` às ${a.hora}`:""}</b> — {a.cliente} · {a.tipo}{a.local?` · ${a.local}`:""}</div>)}
          </div>
        </div>)}

      {lista.length===0
        ?<div style={{textAlign:"center",color:T.muted,padding:"60px 0"}}><Gavel size={38} strokeWidth={1.4} style={{margin:"0 auto 12px",display:"block"}}/>
          {filtro==="proximas"?"Nenhuma audiência agendada. Clique em “Nova Audiência” para cadastrar.":"Nenhuma audiência encontrada."}</div>
        :<div style={{display:"flex",flexDirection:"column",gap:10}}>
          {lista.map(a=>{
            const st=AUD_STATUS[a.status]||AUD_STATUS.agendada,d=diasAte(a.data),dt=parseISO(a.data);
            const cor=a.status!=="agendada"?T.muted:d<0?T.dangerText:d<=1?T.warnText:T.accent;
            return(
              <div key={a.id} className="card-lift" style={{display:"flex",alignItems:"center",gap:16,background:T.card,border:`1px solid ${T.border}`,borderLeft:`4px solid ${st.color}`,borderRadius:12,padding:"14px 18px",boxShadow:"var(--shadow-sm)",opacity:a.status==="cancelada"?.65:1}}>
                <div style={{textAlign:"center",minWidth:58}}>
                  <div style={{fontFamily:"var(--font-display)",fontSize:30,fontWeight:700,lineHeight:1,color:cor}}>{p2(dt.getDate())}</div>
                  <div style={{fontSize:11,textTransform:"uppercase",letterSpacing:".06em",color:T.muted}}>{MFS[dt.getMonth()]} {String(dt.getFullYear()).slice(2)}</div>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                    <span style={{fontFamily:"var(--font-display)",fontSize:18,fontWeight:700,color:T.strong}}><ClienteLink nome={a.cliente}/></span>
                    <span style={{background:st.color+"22",color:st.color,border:`1px solid ${st.color}55`,borderRadius:5,padding:"1px 8px",fontSize:11,fontWeight:600}}>{st.label}</span>
                    <span style={{fontSize:12,color:cor,fontWeight:600}}>{rotuloDias(d)}</span>
                  </div>
                  <div style={{display:"flex",gap:14,flexWrap:"wrap",fontSize:12,color:T.muted,marginTop:4}}>
                    <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Clock3 size={12}/> {a.hora||"—"}</span>
                    <span>{a.tipo}</span>
                    {a.numeroProcesso&&<span>Proc. {a.numeroProcesso}</span>}
                    <span style={{display:"inline-flex",alignItems:"center",gap:4}}>{a.modalidade==="Virtual"?<Video size={12}/>:<MapPin size={12}/>}
                      {a.modalidade==="Virtual"&&a.link?<a href={a.link} target="_blank" rel="noopener noreferrer" style={{color:T.accent}}>Entrar na sala</a>:(a.local||a.modalidade)}</span>
                    {a.advogado&&<span>{a.advogado}</span>}
                  </div>
                  {a.observacoes&&<div style={{fontSize:12,color:T.muted,marginTop:4,fontStyle:"italic"}}>{a.observacoes}</div>}
                </div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap",justifyContent:"flex-end"}}>
                  {a.status==="agendada"&&<button className="bhov" title="Adicionar à agenda do celular (alertas 1 dia e 1 hora antes)" onClick={()=>baixarICS(`audiencia-${(a.cliente||"cliente").replace(/[^\w]+/g,"-")}-${a.data}.ics`,[a])} style={{...iconBtn,background:T.infoBg,color:T.infoText}}><CalendarPlus size={14}/></button>}
                  {a.status==="agendada"&&<button className="bhov" title="Marcar como realizada" onClick={()=>setStatus(a,"realizada")} style={{...iconBtn,background:T.successBg,color:T.successText}}><Check size={14}/></button>}
                  {a.status!=="agendada"&&<button className="bhov" title="Voltar para agendada" onClick={()=>setStatus(a,"agendada")} style={{...iconBtn,background:T.card2,color:T.muted,border:`1px solid ${T.border2}`}}><Undo2 size={14}/></button>}
                  <button className="bhov" title="Lembrar o cliente pelo WhatsApp" onClick={()=>lembrar(a)} style={{...iconBtn,background:"#22c55e22",color:"#16a34a",border:"1px solid #22c55e44"}}><MessageCircle size={14}/></button>
                  <button className="bhov" title="Editar" onClick={()=>setModal({...a})} style={{...iconBtn,background:T.card2,color:T.text,border:`1px solid ${T.border2}`}}><Pencil size={14}/></button>
                  <button className="bhov" title="Excluir" onClick={()=>excluir(a)} style={{...iconBtn,background:T.dangerBg,color:T.dangerText}}><Trash2 size={14}/></button>
                </div>
              </div>);
          })}
        </div>}

      {modal&&(
        <Modal T={T} title={modal.id?"Editar audiência":"Nova audiência"} onClose={()=>setModal(null)} width={640}
          footer={<><Btn T={T} variant="secondary" onClick={()=>setModal(null)}>Cancelar</Btn><Btn T={T} onClick={salvar} disabled={!modal.cliente.trim()||!modal.data}><Save size={14}/> Salvar</Btn></>}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Fld T={T} label="Data *" type="date" value={modal.data} onChange={v=>setModal(m=>({...m,data:v}))}/>
            <Fld T={T} label="Hora" type="time" value={modal.hora} onChange={v=>setModal(m=>({...m,hora:v}))}/>
            <div style={{display:"flex",flexDirection:"column",gap:5,gridColumn:"1/-1"}}>
              <label className="field-label" style={{color:T.muted}}>Cliente *</label>
              <input list="aud-clientes" value={modal.cliente} className="field" style={{background:T.inp,border:`1px solid ${T.border2}`,color:T.text}}
                onChange={e=>{const v=e.target.value;const c=clientes.find(x=>x.nome.toLowerCase()===v.trim().toLowerCase());setModal(m=>({...m,cliente:v,numeroProcesso:m.numeroProcesso||(c?c.proc:"")}));}}/>
              <datalist id="aud-clientes">{clientes.map(c=><option key={c.nome} value={c.nome}/>)}</datalist>
            </div>
            <Fld T={T} label="Nº do processo" value={modal.numeroProcesso} onChange={v=>setModal(m=>({...m,numeroProcesso:v}))} ph="0000000-00.0000.0.00.0000"/>
            <Fld T={T} label="Tipo de audiência" value={modal.tipo} options={AUD_TIPOS} onChange={v=>setModal(m=>({...m,tipo:v}))}/>
            <Fld T={T} label="Modalidade" value={modal.modalidade} options={["Presencial","Virtual"]} onChange={v=>setModal(m=>({...m,modalidade:v}))}/>
            <Fld T={T} label="Situação" value={modal.status} options={Object.entries(AUD_STATUS).map(([v,c])=>({v,l:c.label}))} onChange={v=>setModal(m=>({...m,status:v}))}/>
            {modal.modalidade==="Virtual"
              ?<div style={{gridColumn:"1/-1"}}><Fld T={T} label="Link da sala" value={modal.link} onChange={v=>setModal(m=>({...m,link:v}))} ph="https://..."/></div>
              :<div style={{gridColumn:"1/-1"}}><Fld T={T} label="Vara / Local" value={modal.local} onChange={v=>setModal(m=>({...m,local:v}))} ph="Ex.: 2ª Vara Cível de Cascavel"/></div>}
            <Fld T={T} label="Advogado(a)" value={modal.advogado} onChange={v=>setModal(m=>({...m,advogado:v}))}/>
            <div style={{gridColumn:"1/-1"}}><Fld T={T} label="Observações" type="textarea" value={modal.observacoes} onChange={v=>setModal(m=>({...m,observacoes:v}))} ph="Documentos a levar, testemunhas, orientações..."/></div>
          </div>
        </Modal>)}
    </div>
  );
}

/* ═══ UTILITÁRIOS DE NAVEGAÇÃO ═══ */
const abrirFicha=nome=>{if(nome&&String(nome).trim())window.dispatchEvent(new CustomEvent("lex:ficha",{detail:String(nome).trim()}));};
const ClienteLink=({nome,style,children})=>nome&&String(nome).trim()
  ?<span role="link" tabIndex={0} className="cliente-link" title="Abrir ficha do cliente" style={style}
      onClick={e=>{e.stopPropagation();abrirFicha(nome);}} onKeyDown={e=>{if(e.key==="Enter")abrirFicha(nome);}}>{children??nome}</span>
  :<span>—</span>;
const semAcento=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const itensPagamento=(contracts,manual,dativas=[])=>[
  ...contracts.flatMap(c=>(c.schedule||[]).map(x=>{const v=fmtN(x.valor),pct=c.parceiroId?pctNum(c.parceiroPct):0;return{cliente:c.cliente,desc:x.descricao||"Parcela",mes:x.mes,ano:x.ano,dia:x.dia,valor:v,julia:v*(100-pct)/100,pago:!!x.pago,futuro:!!c.pagamentoFuturo};})),
  ...manual.map(p=>{const v=fmtN(p.valor),pct=p.temParceria?pctNum(p.percCoAdv):0;return{cliente:p.cliente,desc:p.descricao||"Pagamento",mes:p.mes,ano:p.ano,dia:p.dia,valor:v,julia:v*(100-pct)/100,pago:!!p.pago,tipoReceita:p.tipoReceita||""};}),
  // dativos entram como recebidos no mês do crédito, pela totalidade do bruto
  ...dativas.map(d=>{const v=numBR(d.valorBruto),dt=String(d.dataRecebimento||"");return{cliente:"Dativo",desc:"Honorários dativos",mes:Number(dt.slice(5,7)),ano:Number(dt.slice(0,4)),valor:v,julia:v,pago:true,tipoReceita:"Dativo"};}),
].filter(x=>x.mes&&x.ano);
// venceu antes de hoje (sem dia informado, vence no fim do mês); "pagamento futuro" não conta como atraso
const emAtraso=x=>!x.pago&&!x.futuro&&vencimentoDe(x)<new Date(new Date().setHours(0,0,0,0));
const contaAtrasos=(contracts,manual)=>itensPagamento(contracts,manual).filter(emAtraso).length;

/* ═══ BUSCA GLOBAL (Ctrl+K) ═══ */
function BuscaGlobal({T,contracts,manual,clientesExtra,audiencias,tabs,setTab,onClose}){
  const [q,setQ]=useState("");
  const [idx,setIdx]=useState(0);
  const nomes=[...new Map([...contracts.map(c=>c.cliente),...manual.map(p=>p.cliente),...(clientesExtra||[]).map(c=>c.nome)]
    .filter(n=>n&&n.trim()).map(n=>[n.trim().toLowerCase(),n.trim()])).values()].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  const t=semAcento(q.trim());
  const itens=[];
  if(t){
    nomes.filter(n=>semAcento(n).includes(t)).slice(0,6).forEach(n=>itens.push({g:"Clientes",icon:Users,label:n,sub:"Abrir ficha do cliente",run:()=>abrirFicha(n)}));
    contracts.filter(c=>semAcento(`${c.cliente} ${c.numeroProcesso}`).includes(t)).slice(0,5).forEach(c=>itens.push({g:"Contratos",icon:FileText,label:c.cliente||"—",sub:`${c.areaAtuacao||""}${c.numeroProcesso?" · Proc. "+c.numeroProcesso:""} · ${fmt(c.valorTotal)}`,run:()=>setTab("contratos")}));
    audiencias.filter(a=>semAcento(`${a.cliente} ${a.numeroProcesso} ${a.local} ${a.tipo}`).includes(t)).sort(ordAud).slice(0,5).forEach(a=>itens.push({g:"Audiências",icon:Gavel,label:`${a.cliente} · ${a.tipo}`,sub:`${fmtBR(a.data)}${a.hora?" às "+a.hora:""}${a.local?" · "+a.local:""}`,run:()=>setTab("audiencias")}));
  }
  tabs.filter(x=>!t||semAcento(x.label).includes(t)).forEach(x=>itens.push({g:"Ir para",icon:x.icon,label:x.label,sub:"",run:()=>setTab(x.id)}));
  useEffect(()=>setIdx(0),[q]);
  const escolher=it=>{if(!it)return;onClose();it.run();};
  function onKey(e){
    if(e.key==="ArrowDown"){e.preventDefault();setIdx(i=>Math.min(i+1,itens.length-1));}
    else if(e.key==="ArrowUp"){e.preventDefault();setIdx(i=>Math.max(i-1,0));}
    else if(e.key==="Enter"){e.preventDefault();escolher(itens[idx]);}
    else if(e.key==="Escape")onClose();
  }
  let ultimo="";
  return(
    <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()} style={{position:"fixed",inset:0,background:"#0008",zIndex:1100,display:"flex",justifyContent:"center",alignItems:"flex-start",padding:"12vh 16px 16px"}}>
      <div className="pop" role="dialog" aria-label="Busca" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,width:"100%",maxWidth:620,boxShadow:"var(--shadow-lg)",overflow:"hidden"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 18px",borderBottom:`1px solid ${T.border}`}}>
          <Search size={18} color={T.muted}/>
          <input autoFocus value={q} onChange={e=>setQ(e.target.value)} onKeyDown={onKey} placeholder="Buscar cliente, processo, audiência ou ir para uma aba..."
            style={{flex:1,background:"transparent",border:"none",color:T.strong,fontSize:15,boxShadow:"none"}}/>
          <kbd className="kbd">Esc</kbd>
        </div>
        <div style={{maxHeight:"50vh",overflowY:"auto",padding:"6px"}}>
          {itens.length===0&&<div style={{padding:"24px",textAlign:"center",color:T.muted,fontSize:13}}>Nada encontrado para “{q}”.</div>}
          {itens.map((it,i)=>{
            const cab=it.g!==ultimo;ultimo=it.g;const I=it.icon;
            return(<div key={i}>
              {cab&&<div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:".08em",color:T.muted,padding:"10px 12px 4px"}}>{it.g}</div>}
              <div onMouseEnter={()=>setIdx(i)} onClick={()=>escolher(it)} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 12px",borderRadius:9,cursor:"pointer",background:i===idx?T.card2:"transparent",border:`1px solid ${i===idx?T.border:"transparent"}`}}>
                <I size={16} color={i===idx?T.accent:T.muted}/>
                <div style={{flex:1,minWidth:0}}><div style={{color:T.strong,fontSize:14,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.label}</div>
                  {it.sub&&<div style={{fontSize:11,color:T.muted}}>{it.sub}</div>}</div>
                {i===idx&&<CornerDownLeft size={14} color={T.muted}/>}
              </div></div>);
          })}
        </div>
      </div>
    </div>
  );
}

/* ═══ FICHA DO CLIENTE ═══ */
function FichaCliente({T,nome,contracts,manual,clientesExtra,audiencias,contatos,marcarContato,setTab,setPedidoEditCliente,onClose}){
  const key=nome.trim().toLowerCase();
  const igual=n=>(n||"").trim().toLowerCase()===key;
  const ctts=contracts.filter(c=>igual(c.cliente));
  const mans=manual.filter(p=>igual(p.cliente));
  const extra=(clientesExtra||[]).find(c=>igual(c.nome))||{};
  const tel=extra.telefone||(ctts.find(c=>c.telefone)||{}).telefone||(mans.find(p=>p.telefone)||{}).telefone||"";
  const parc=[...ctts.flatMap(c=>(c.schedule||[]).map(x=>({desc:x.descricao||"Parcela",mes:x.mes,ano:x.ano,valor:fmtN(x.valor),pago:!!x.pago}))),
              ...mans.map(p=>({desc:p.descricao||"Pagamento",mes:p.mes,ano:p.ano,valor:fmtN(p.valor),pago:!!p.pago}))].sort((a,b)=>(a.ano*12+a.mes)-(b.ano*12+b.mes));
  const total=ctts.reduce((s,c)=>s+fmtN(c.valorTotal),0)+mans.reduce((s,p)=>s+fmtN(p.valor),0);
  const recebido=parc.filter(x=>x.pago).reduce((s,x)=>s+x.valor,0);
  const auds=audiencias.filter(a=>igual(a.cliente)).sort(ordAud);
  const u=(contatos||{})[key];const dias=u?Math.floor((Date.now()-new Date(u).getTime())/864e5):null;
  const Sec=({titulo,children})=><div style={{marginBottom:18}}><div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:".07em",color:T.muted,marginBottom:8,borderBottom:`1px solid ${T.border}`,paddingBottom:5}}>{titulo}</div>{children}</div>;
  const Linha=({children})=><div style={{display:"flex",alignItems:"center",gap:10,padding:"7px 0",borderBottom:`1px solid ${T.border}`,fontSize:13}}>{children}</div>;
  const Dado=({l,v})=><div style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 12px"}}><div style={{fontSize:10,color:T.muted,textTransform:"uppercase"}}>{l}</div><div style={{color:T.strong,fontSize:13,wordBreak:"break-word"}}>{v||"—"}</div></div>;
  const num=tel.replace(/\D/g,"");const wa=num?`https://wa.me/${num.length===10||num.length===11?"55"+num:num}`:"";
  return(
    <Modal T={T} title={nome} sub={[tel,extra.email].filter(Boolean).join(" · ")||"Ficha do cliente"} onClose={onClose} width={860}
      footer={<>
        {wa&&<Btn T={T} variant="ghost" onClick={()=>window.open(wa,"_blank")}><MessageCircle size={14}/> WhatsApp</Btn>}
        <Btn T={T} variant="ghost" onClick={()=>{onClose();setPedidoEditCliente(nome);setTab("clientes");}}><Pencil size={14}/> Editar cadastro</Btn>
        <Btn T={T} variant="secondary" onClick={onClose}>Fechar</Btn></>}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:18}}>
        {[["Honorários",fmt(total),T.accent],["Recebido",fmt(recebido),T.successText],["A receber",fmt(Math.max(total-recebido,0)),T.warnText]].map(([l,v,c])=>(
          <div key={l} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:"12px 14px",textAlign:"center"}}>
            <div style={{fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:".06em"}}>{l}</div>
            <div style={{fontFamily:"var(--font-display)",fontSize:22,fontWeight:700,color:c}}>{v}</div></div>))}
      </div>
      <Sec titulo="Dados cadastrais">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          <Dado l="CPF" v={extra.cpf}/><Dado l="Telefone" v={fmtTel(tel)}/><Dado l="E-mail" v={extra.email}/>
          <Dado l="Endereço" v={[enderecoLinha(extra),extra.cidade].filter(Boolean).join(" — ")}/>
          <Dado l="Como chegou" v={[extra.origem,extra.indicadoPor&&`(${extra.indicadoPor})`].filter(Boolean).join(" ")}/>
          {extra.observacoes&&<div style={{gridColumn:"1/-1"}}><Dado l="Observações" v={extra.observacoes}/></div>}
        </div>
      </Sec>
      <Sec titulo={`Contratos (${ctts.length})`}>
        {ctts.length===0?<div style={{color:T.muted,fontSize:13}}>Nenhum contrato.</div>
          :ctts.map(c=>{const st=STATUS_CFG[c.status]||STATUS_CFG.pendente;return(
            <Linha key={c.id}><ABadge area={c.areaAtuacao}/><span style={{color:st.color,fontWeight:600,fontSize:12}}>{st.label}</span>
              <span style={{flex:1,color:T.muted,fontSize:12}}>{c.numeroProcesso?`Proc. ${c.numeroProcesso}`:"Sem nº de processo"}</span>
              <b style={{color:T.accent}}>{fmt(c.valorTotal)}</b></Linha>);})}
      </Sec>
      <Sec titulo={`Pagamentos (${parc.length})`}>
        {parc.length===0?<div style={{color:T.muted,fontSize:13}}>Nenhum pagamento lançado.</div>
          :parc.map((x,i)=>(
            <Linha key={i}><span style={{minWidth:70,color:T.muted,fontSize:12}}>{MFS[x.mes-1]}/{x.ano}</span><span style={{flex:1}}>{x.desc}</span>
              <b style={{color:x.pago?T.successText:T.warnText}}>{fmt(x.valor)}</b>
              <span style={{fontSize:11,fontWeight:600,minWidth:72,textAlign:"right",color:x.pago?T.successText:T.warnText}}>{x.pago?"Recebido":"Pendente"}</span></Linha>))}
      </Sec>
      <Sec titulo={`Audiências (${auds.length})`}>
        {auds.length===0?<div style={{color:T.muted,fontSize:13}}>Nenhuma audiência cadastrada.</div>
          :auds.map(a=>{const st=AUD_STATUS[a.status]||AUD_STATUS.agendada;return(
            <Linha key={a.id}><span style={{minWidth:88,fontWeight:600}}>{fmtBR(a.data)}</span><span style={{color:T.muted,minWidth:44}}>{a.hora}</span>
              <span style={{flex:1}}>{a.tipo}{a.local?` · ${a.local}`:""}</span><span style={{fontSize:11,fontWeight:600,color:st.color}}>{st.label}</span></Linha>);})}
      </Sec>
      <Sec titulo="Atualizações ao cliente">
        <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap",fontSize:13}}>
          <span style={{color:dias===null||dias>15?T.warnText:T.successText,fontWeight:600}}>{dias===null?"Nunca recebeu atualização":dias===0?"Atualizado hoje":`Última atualização há ${dias} dia${dias===1?"":"s"}`}</span>
          <Btn T={T} variant="ghost" style={{padding:"5px 12px",fontSize:12}} onClick={()=>marcarContato(nome)}><Check size={13}/> Registrar atualização de hoje</Btn>
        </div>
      </Sec>
    </Modal>
  );
}

/* ═══ GRÁFICO DO PAINEL (últimos 12 meses) ═══ */
function GraficoDozeMeses({T,contracts,manual,costs,dativas}){
  const ref=useRef(null),inst=useRef(null);
  useEffect(()=>{
    if(!ref.current)return;
    const base=new Date(),meses=Array.from({length:12},(_,i)=>{const d=new Date(base.getFullYear(),base.getMonth()-11+i,1);return{m:d.getMonth()+1,a:d.getFullYear()};});
    const itens=itensPagamento(contracts,manual,dativas);
    const ent=meses.map(({m,a})=>itens.filter(x=>x.pago&&x.mes===m&&x.ano===a).reduce((s,x)=>s+x.julia,0));
    const sai=meses.map(({m,a})=>costs.filter(c=>c.mes===m&&c.ano===a).reduce((s,c)=>s+fmtN(c.valor),0));
    if(inst.current)inst.current.destroy();
    inst.current=new Chart(ref.current,{type:"bar",
      data:{labels:meses.map((x,i)=>MFS[x.m-1].slice(0,3)+(i===0||x.m===1?" "+String(x.a).slice(2):"")),datasets:[
        {label:"Entradas",data:ent,backgroundColor:"#10b981",borderRadius:5,maxBarThickness:28},
        {label:"Saídas",data:sai,backgroundColor:"#ef4444",borderRadius:5,maxBarThickness:28},
        {type:"line",label:"Saldo",data:ent.map((e,i)=>e-sai[i]),borderColor:T.accent,backgroundColor:T.accent,tension:.35,pointRadius:4,borderWidth:2}]},
      options:{responsive:true,maintainAspectRatio:false,interaction:{mode:"index",intersect:false},
        plugins:{legend:{labels:{color:T.chartText,font:{family:"Inter",size:12},boxWidth:12}},tooltip:{callbacks:{label:c=>" "+c.dataset.label+": "+fmt(c.raw)}}},
        scales:{x:{grid:{display:false},ticks:{color:T.chartText}},y:{grid:{color:T.chartGrid},ticks:{color:T.chartText,callback:v=>v>=1000?(v/1000).toFixed(0)+"k":v},beginAtZero:true}}}});
    return()=>{if(inst.current)inst.current.destroy();};
  },[contracts,manual,costs,T.id]);
  return <div style={{height:230,position:"relative"}}><canvas ref={ref}/></div>;
}

/* ═══ PAINEL INICIAL ═══ */
// ─── Vencimento e dias de atraso ───
const vencimentoDe=x=>new Date(Number(x.ano),Number(x.mes)-1,Number(x.dia)||new Date(Number(x.ano),Number(x.mes),0).getDate());
const diasAtrasoDe=x=>Math.floor((new Date(new Date().setHours(0,0,0,0))-vencimentoDe(x))/864e5);
const dataCurta=d=>`${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}`;

// ─── Enviar mensagem para clientes (WhatsApp Web) ───
const TIPOS_MENSAGEM=[
  {k:"cobranca_dia",l:"Cobrança para pagamento em dia"},
  {k:"cobranca_atraso",l:"Cobrança para pagamento em atraso"},
  {k:"confirma_horario",l:"Confirmação de horário de atendimento"},
  {k:"lembrete_audiencia",l:"Lembrete de audiência"},
];
function EnviarMensagemCliente({T,tipo,clientes,contracts=[],manual=[],audiencias=[],onClose}){
  const [nome,setNome]=useState("");
  const [msg,setMsg]=useState("");
  const [erro,setErro]=useState("");
  const [aviso,setAviso]=useState("");
  const enc=clientes.find(c=>c.nome.trim().toLowerCase()===nome.trim().toLowerCase());
  // cobrança em atraso: ao escolher o cliente, traz as parcelas vencidas dele
  useEffect(()=>{
    if(!enc){setAviso("");return;}
    setErro("");
    const n=enc.nome.trim(),mesmo=x=>(x||"").trim().toLowerCase()===n.toLowerCase();
    if(tipo.k==="confirma_horario"){setMsg(textoHorario(n));setAviso("Preencha a data e o horário da reunião.");return;}
    if(tipo.k==="cobranca_dia"){
      // próxima parcela em aberto do cliente; se houver mais de uma na mesma data, soma
      const abertas=itensPagamento(contracts,manual).filter(x=>mesmo(x.cliente)&&!x.pago&&!x.futuro&&x.valor>0&&!emAtraso(x)).sort((a,b)=>vencimentoDe(a)-vencimentoDe(b));
      const dt=abertas[0]&&vencimentoDe(abertas[0]),juntas=abertas.filter(x=>+vencimentoDe(x)===+dt);
      if(!juntas.length){setMsg(textoCobrancaDia(n,null));setAviso("Este cliente não tem parcela a vencer. Preencha a data e o valor.");return;}
      setMsg(textoCobrancaDia(n,{data:toISO(dt),semDia:juntas.some(x=>!x.dia),hoje:hojeISO(),valor:fmt(juntas.reduce((a,x)=>a+x.valor,0))}));
      setAviso(juntas.length>1?`Valor somado de ${juntas.length} parcelas com o mesmo vencimento.`:`Parcela usada: ${juntas[0].desc}.`);return;
    }
    if(tipo.k==="lembrete_audiencia"){
      const auds=audiencias.filter(a=>a.status==="agendada"&&a.data>=hojeISO()&&mesmo(a.cliente)).sort(ordAud);
      setMsg(textoAudiencia(n,auds[0]||null));
      setAviso(!auds.length?"Este cliente não tem audiência agendada. Preencha os dados e apague a opção que não se aplica."
        :`${auds.length>1?`Cliente com ${auds.length} audiências; usei a mais próxima. `:""}${auds[0].modalidade==="Virtual"?"":"Confira o endereço: o texto usa sempre o da Av. Tancredo Neves, 2320."}`);return;
    }
    const doCliente=contracts.filter(c=>mesmo(c.cliente));
    const textos=doCliente.map(c=>mensagemCobranca(c)).filter(Boolean).map(m=>m.texto);
    if(textos.length){setMsg(textos.join("\n\n"));setAviso("");}
    else{setMsg("");setAviso("Este cliente não tem parcelas vencidas.");}
  },[enc?.nome,tipo.k]);
  function enviar(){
    if(!enc){setErro("Escolha um cliente cadastrado na lista.");return;}
    const d=(enc.telefone||"").replace(/\D/g,"");
    if(!d){setErro("Este cliente não tem telefone cadastrado.");return;}
    if(!msg.trim()){setErro("Escreva a mensagem antes de enviar.");return;}
    const falta=pendenciasMensagem(msg);
    if(falta.length){setErro(`Complete a mensagem antes de enviar. Ainda falta: ${falta.join(", ")}`);return;}
    const num=d.length===10||d.length===11?"55"+d:d;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`,"_blank");
    onClose();
  }
  const lbl={fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:5,display:"block"};
  // renderizado fora do cartão: dentro dele, o efeito de hover (card-lift) mexe no posicionamento do modal e faz piscar
  return createPortal(
    <Modal T={T} title={tipo.l} sub="Confira o nome e a mensagem antes de abrir o WhatsApp Web" onClose={onClose} width={560}
      footer={<><Btn T={T} variant="secondary" onClick={onClose}>Cancelar</Btn><Btn T={T} onClick={enviar}>Abrir no WhatsApp Web</Btn></>}>
      <label style={lbl}>Nome do cliente</label>
      <input list="dl-clientes-msg" value={nome} onChange={e=>{setNome(e.target.value);setErro("");}} placeholder="Digite o nome do cliente" autoFocus
        style={{width:"100%",boxSizing:"border-box",background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"9px 11px",color:T.text,fontSize:14,marginBottom:6}}/>
      <datalist id="dl-clientes-msg">{clientes.map(c=><option key={c.nome} value={c.nome}/>)}</datalist>
      {nome&&!enc&&<div style={{fontSize:11,color:T.muted,marginBottom:12}}>Continue digitando e escolha um cliente da lista.</div>}
      {enc&&<div style={{fontSize:11,color:T.muted,marginBottom:12}}>Telefone: {enc.telefone||"não cadastrado"}</div>}
      <label style={lbl}>Mensagem</label>
      <textarea value={msg} onChange={e=>setMsg(e.target.value)} rows={10} placeholder="Escolha o cliente para preencher a mensagem."
        style={{width:"100%",boxSizing:"border-box",background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"10px 12px",color:T.text,fontSize:14,lineHeight:1.5,resize:"vertical"}}/>
      {aviso&&<div style={{fontSize:12,color:T.muted,marginTop:8}}>{aviso}</div>}
      {erro&&<div style={{fontSize:12,color:T.dangerText,marginTop:10}}>{erro}</div>}
    </Modal>,document.querySelector(".app-root")||document.body); // dentro do app-root para herdar as cores do tema
}

// ─── Festa da Juliana: só na página inicial, de 12 a 21 de março (5 dias antes e 4 depois do dia 17) ───
function dentroFestaJuliana(d){const y=d.getFullYear();return d>=new Date(y,2,12)&&d<new Date(y,2,22);}
function FestaJuliana({T}){
  const cores=["#f472b6","#fbbf24","#86efac","#93c5fd","#c4b5fd","#fb7185"];
  const pecas=Array.from({length:26},(_,i)=>({l:(i*37)%100,c:cores[i%cores.length],d:(i%7)*0.6,t:4+(i%5)}));
  return(
    <div style={{position:"relative",overflow:"hidden",borderRadius:14,padding:"18px 22px",marginBottom:16,background:"linear-gradient(90deg,#f9a8d4,#fcd34d 55%,#a7f3d0)",color:"#4a1640",boxShadow:"0 6px 18px rgba(176,58,126,.25)"}}>
      <style>{`@keyframes juCai{from{transform:translateY(-20px) rotate(0)}to{transform:translateY(120px) rotate(540deg)}}`}</style>
      <div style={{position:"absolute",top:0,left:0,right:0,height:8,background:"repeating-linear-gradient(90deg,#f472b6 0 18px,#fcd34d 18px 36px,#86efac 36px 54px,#93c5fd 54px 72px)"}}/>
      {pecas.map((p,i)=><span key={i} style={{position:"absolute",top:0,left:p.l+"%",width:8,height:13,borderRadius:2,background:p.c,opacity:.85,animation:`juCai ${p.t}s linear ${p.d}s infinite`,pointerEvents:"none"}}/>)}
      <div style={{position:"relative",textAlign:"center",fontFamily:"var(--font-display)",fontSize:26,fontWeight:700}}>🎉 Feliz aniversário, JUUUUU! 🎂</div>
    </div>);
}
function TabInicio({T,contracts,manual,costs,contatos,clientesExtra,audiencias,setTab,dativas=[]}){
  const [verAcima,setVerAcima]=useState(false);
  const [verTodosReceber,setVerTodosReceber]=useState(false);
  const [msgTipo,setMsgTipo]=useState(null);
  const clientesMsg=(()=>{const m=new Map();
    contracts.forEach(c=>{if(c.cliente)m.set(c.cliente.trim().toLowerCase(),{nome:c.cliente.trim(),telefone:c.telefone||""});});
    (clientesExtra||[]).forEach(c=>{if(!c.nome)return;const k=c.nome.trim().toLowerCase();const old=m.get(k);m.set(k,{nome:c.nome.trim(),telefone:c.telefone||old?.telefone||""});});
    return[...m.values()].sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR"));})();
  const now=new Date(),mes=now.getMonth()+1,ano=now.getFullYear();
  const itens=itensPagamento(contracts,manual,dativas);
  const doMes=itens.filter(x=>x.mes===mes&&x.ano===ano);
  // entradas pela parte da Juliana (desconta o parceiro quando houver)
  const recebido=doMes.filter(x=>x.pago).reduce((a,x)=>a+x.julia,0);
  const aReceber=doMes.filter(x=>!x.pago).reduce((a,x)=>a+x.julia,0);
  const custos=costs.filter(c=>c.mes===mes&&c.ano===ano).reduce((a,c)=>a+fmtN(c.valor),0);
  const saldo=recebido-custos;
  const atrasados=itens.filter(emAtraso).sort((a,b)=>vencimentoDe(a)-vencimentoDe(b));
  const totAtraso=atrasados.reduce((a,x)=>a+x.valor,0);
  const proximos=doMes.filter(x=>!x.pago&&!emAtraso(x));

  // clientes sem atualização há mais de 15 dias
  const nomes=new Map();
  [...contracts.map(c=>c.cliente),...manual.map(p=>p.cliente),...(clientesExtra||[]).map(c=>c.nome)].forEach(n=>{if(n&&n.trim())nomes.set(n.trim().toLowerCase(),n.trim());});
  const semAtualizacao=[...nomes.entries()].map(([k,n])=>{const u=(contatos||{})[k];return{nome:n,dias:u?Math.floor((Date.now()-new Date(u).getTime())/864e5):null};})
    .filter(x=>x.dias===null||x.dias>15).sort((a,b)=>(b.dias??9999)-(a.dias??9999));

  const proxAud=(audiencias||[]).filter(a=>a.status==="agendada"&&diasAte(a.data)>=0&&diasAte(a.data)<=7).sort(ordAud);
  const Card=({children,style})=><div className="card-lift" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"18px 20px",boxShadow:"var(--shadow-sm)",...style}}>{children}</div>;
  const Titulo=({icon:I,children,color})=><div style={{display:"flex",alignItems:"center",gap:8,fontSize:12,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",color:color||T.muted,marginBottom:12}}><I size={15}/>{children}</div>;
  const Kpi=({label,valor,cor,icon:I})=>(
    <Card><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
      <span style={{fontSize:12,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",color:T.muted}}>{label}</span><I size={18} color={cor}/></div>
      <div style={{fontFamily:"var(--font-display)",fontSize:30,fontWeight:700,color:cor,lineHeight:1.1}}>{valor}</div></Card>);
  const Linha=({a,b,c,cor})=>(
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${T.border}`,fontSize:13}}>
      <div style={{flex:1,minWidth:0}}><div style={{color:T.strong,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a}</div><div style={{fontSize:11,color:T.muted}}>{b}</div></div>
      <div style={{fontWeight:600,color:cor||T.accent,whiteSpace:"nowrap"}}>{c}</div></div>);
  const Vazio=({children})=><div style={{color:T.muted,fontSize:13,padding:"10px 0"}}>{children}</div>;

  return(
    <div>
      {dentroFestaJuliana(now)&&<FestaJuliana T={T}/>}
      <div style={{marginBottom:20}}>
        {(()=>{const m=mensagemDoDia();return(<div style={{margin:"14px auto 4px",maxWidth:820,padding:"0 8px"}}>
          <div style={{fontStyle:"italic",color:T.muted,fontSize:16,lineHeight:1.5,fontFamily:"var(--font-display)",textAlign:"center"}}>“{m.t}”</div>
          <div style={{color:T.muted,fontSize:11,opacity:.8,marginTop:6,textAlign:"right"}}>— {m.f}</div></div>);})()}
        <div style={{color:T.muted,fontSize:13}}>Resumo de {MFL[mes-1]} de {ano}</div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:14,marginBottom:14}}>
        <Kpi label="Recebido no mês (sua parte)" valor={fmt(recebido)} cor={T.successText} icon={TrendingUp}/>
        <Kpi label="A receber no mês (sua parte)" valor={fmt(aReceber)} cor={T.warnText} icon={CalendarClock}/>
        <Kpi label="Custos do mês" valor={fmt(custos)} cor={T.dangerText} icon={TrendingDown}/>
        <Kpi label="Saldo do mês" valor={fmt(saldo)} cor={saldo<0?T.dangerText:T.successText} icon={Wallet}/>
      </div>

      {saldo<0&&(()=>{const cobre=recebido+aReceber>=custos;const c=cobre?T.warnText:T.dangerText;return(
        <div style={{background:cobre?T.warnBg:T.dangerBg,border:`1px solid ${c}55`,color:c,borderRadius:12,padding:"12px 16px",marginBottom:14,display:"flex",gap:10,alignItems:"flex-start",fontSize:13}}>
          <AlertTriangle size={18} style={{flexShrink:0,marginTop:1}}/>
          <div><b>{cobre?"Mês ainda no vermelho":"Mês fechando no vermelho"}:</b> os custos ({fmt(custos)}) superam o recebido ({fmt(recebido)}) em {fmt(custos-recebido)}.
            {cobre?` Há ${fmt(aReceber)} a receber, o que cobre a diferença se for pago.`:` Mesmo recebendo tudo o que está pendente (${fmt(aReceber)}), o mês não fecha no azul.`}</div>
        </div>);})()}

      <Card style={{marginBottom:14}}>
        <Titulo icon={BarChart3}>Entradas, saídas e saldo — últimos 12 meses</Titulo>
        <GraficoDozeMeses T={T} contracts={contracts} manual={manual} costs={costs} dativas={dativas}/>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:14,marginBottom:14}}>
        <Card>
          {(()=>{const ate60=atrasados.filter(x=>diasAtrasoDe(x)<=60),acima=atrasados.filter(x=>diasAtrasoDe(x)>60);
            const linhaAtr=(x,i)=><Linha key={i} a={<ClienteLink nome={x.cliente}/>} b={`${x.desc} · venceu ${x.dia?`${String(x.dia).padStart(2,"0")}/`:""}${MFS[x.mes-1]}/${x.ano} · ${diasAtrasoDe(x)} dias`} c={fmt(x.valor)} cor={diasAtrasoDe(x)>60?T.dangerText:T.warnText}/>;
            const acimaOrd=[...acima].sort((a,b)=>diasAtrasoDe(b)-diasAtrasoDe(a));
            const totAte60=ate60.reduce((a,x)=>a+x.valor,0);
            return <>
              <Titulo icon={AlertCircle} color={atrasados.length?T.dangerText:T.muted}>Em atraso até 60 dias {ate60.length>0&&`· ${ate60.length} · ${fmt(totAte60)}`}</Titulo>
              {ate60.length===0?<Vazio>Nenhuma parcela em atraso até 60 dias.</Vazio>
                :ate60.slice(0,6).map(linhaAtr)}
              {ate60.length>6&&<div style={{fontSize:12,color:T.muted,paddingTop:8}}>+ {ate60.length-6} outras em Pagamentos</div>}
              {acima.length>0&&<div style={{marginTop:10}}><Btn T={T} variant="ghost" onClick={()=>setVerAcima(v=>!v)}>{verAcima?"Ocultar atrasos acima de 60 dias":`Mostrar ${acima.length} com mais de 60 dias`}</Btn></div>}
              {verAcima&&<div style={{marginTop:10,borderTop:`1px solid ${T.border}`,paddingTop:8}}>
                <div style={{fontSize:11,color:T.dangerText,fontWeight:700,marginBottom:4}}>ACIMA DE 60 DIAS · {acima.length} · {fmt(acima.reduce((a,x)=>a+x.valor,0))}</div>
                {acimaOrd.slice(0,10).map(linhaAtr)}
                {acimaOrd.length>10&&<div style={{fontSize:12,color:T.muted,paddingTop:8}}>+ {acimaOrd.length-10} outras em Pagamentos</div>}
              </div>}
              {atrasados.length>0&&<div style={{marginTop:12}}><Btn T={T} variant="ghost" onClick={()=>setTab("pagamentos")}>Ver pagamentos</Btn></div>}
            </>;})()}
        </Card>
        <Card>
          <Titulo icon={CalendarClock}>A receber neste mês {proximos.length>0&&`· ${proximos.length}`}</Titulo>
          {proximos.length===0?<Vazio>Nada pendente para {MFL[mes-1]}.</Vazio>
            :(verTodosReceber?[...proximos].sort((a,b)=>(a.dia||99)-(b.dia||99)):proximos.slice(0,6)).map((x,i)=><Linha key={i} a={<ClienteLink nome={x.cliente}/>} b={`${x.desc}${x.dia?` · vence ${String(x.dia).padStart(2,"0")}/${String(mes).padStart(2,"0")}`:""}`} c={fmt(x.valor)} cor={T.warnText}/>)}
          {proximos.length>6&&<div style={{marginTop:8}}><Btn T={T} variant="ghost" onClick={()=>setVerTodosReceber(v=>!v)}>{verTodosReceber?"Mostrar menos":`Ver todos (+${proximos.length-6})`}</Btn></div>}
        </Card>
        <Card>
          <Titulo icon={MessageCircle}>Enviar mensagem para clientes</Titulo>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {TIPOS_MENSAGEM.map(t=><Btn key={t.k} T={T} variant="ghost" onClick={()=>setMsgTipo(t)} style={{justifyContent:"flex-start"}}>{t.l}</Btn>)}
          </div>
          {msgTipo&&<EnviarMensagemCliente T={T} tipo={msgTipo} clientes={clientesMsg} contracts={contracts} manual={manual} audiencias={audiencias} onClose={()=>setMsgTipo(null)}/>}
        </Card>
        <Card>
          <Titulo icon={Clock3} color={semAtualizacao.length?T.warnText:T.muted}>Clientes sem atualização {semAtualizacao.length>0&&`· ${semAtualizacao.length}`}</Titulo>
          {semAtualizacao.length===0?<Vazio>Todos os clientes foram atualizados nos últimos 15 dias.</Vazio>
            :semAtualizacao.slice(0,6).map(x=><Linha key={x.nome} a={<ClienteLink nome={x.nome}/>} b={x.dias===null?"nunca recebeu atualização":`última há ${x.dias} dias`} c=""/>)}
          {semAtualizacao.length>6&&<div style={{fontSize:12,color:T.muted,paddingTop:8}}>+ {semAtualizacao.length-6} outros</div>}
          {semAtualizacao.length>0&&<div style={{marginTop:12}}><Btn T={T} variant="ghost" onClick={()=>setTab("clientes")}>Ir para clientes</Btn></div>}
        </Card>
      </div>

      <Card>
        <Titulo icon={Plus}>Atalhos</Titulo>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          <Btn T={T} onClick={()=>setTab("contratos")}><FileText size={15}/> Novo contrato</Btn>
          <Btn T={T} variant="secondary" onClick={()=>setTab("pagamentos")}><Wallet size={15}/> Lançar pagamento</Btn>
          <Btn T={T} variant="secondary" onClick={()=>setTab("custos")}><Building2 size={15}/> Lançar custo</Btn>
          <Btn T={T} variant="secondary" onClick={()=>setTab("clientes")}><Users size={15}/> Clientes</Btn>
        </div>
      </Card>
    </div>
  );
}

function Clock({T}){
  const [now,setNow] = useState(new Date());
  useEffect(()=>{const id=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(id);},[]);
  const p=n=>String(n).padStart(2,"0");
  return(
    <div className="clock" style={{color:T.muted,fontSize:12,textAlign:"center",lineHeight:1.35,minWidth:150}}>
      <div>{DIAS_SEMANA[now.getDay()]}, {p(now.getDate())}/{p(now.getMonth()+1)}/{now.getFullYear()}</div>
      <div style={{color:T.accent,fontWeight:600,fontSize:13}}>{p(now.getHours())}:{p(now.getMinutes())}:{p(now.getSeconds())}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   APP — persistência seguindo o padrão dieta-app
   Prompt: fbLoaded guard · debounce 1.5s · onSnapshot
═══════════════════════════════════════════════════════ */
function App(){
  /* ── 1. Estados da UI ─────────────────────────────── */
  const [themeId,setThemeId]     = useState("industrial");
  const [tab,setTab]             = useState("inicio");
  const [collapsed,setCollapsed]   = useState(()=>{try{return localStorage.getItem("lex_sb")==="1";}catch{return false;}});
  useEffect(()=>{try{localStorage.setItem("lex_sb",collapsed?"1":"0");}catch{}},[collapsed]);
  const [contracts,setContracts] = useState([]);
  const [costs,setCosts]         = useState([]);
  const [manual,setManual]       = useState([]);
  const [clientesExtra,setClientesExtra] = useState([]);
  const [contatos,setContatos] = useState({});   // {nomeminusculo: ISO da última atualização enviada}
  const [audiencias,setAudiencias] = useState([]);
  const [dativas,setDativas] = useState([]);
  const [parceiros,setParceiros] = useState([]);
  const [calOpen,setCalOpen] = useState(false);
  const [buscaOpen,setBuscaOpen] = useState(false);
  const [ficha,setFicha] = useState(null);
  const [pedidoEditCliente,setPedidoEditCliente] = useState(null);
  const [ordem,setOrdem] = useState(()=>{try{return JSON.parse(localStorage.getItem("lex_ordem")||"[]");}catch{return [];}});
  const dragId = useRef(null);
  useEffect(()=>{try{localStorage.setItem("lex_ordem",JSON.stringify(ordem));}catch{}},[ordem]);
  useEffect(()=>{
    const f=e=>setFicha(e.detail);
    const k=e=>{
      const alvo=e.target.tagName;
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();setBuscaOpen(o=>!o);}
      else if(e.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes(alvo)){e.preventDefault();setBuscaOpen(true);}
    };
    window.addEventListener("lex:ficha",f);window.addEventListener("keydown",k);
    return()=>{window.removeEventListener("lex:ficha",f);window.removeEventListener("keydown",k);};
  },[]);
  const marcarContato=nome=>setContatos(p=>({...p,[nome.trim().toLowerCase()]:new Date().toISOString()}));

  /* ── 2. Estados de sync (exatamente como no prompt) ── */
  const [fbLoaded, setFbLoaded] = useState(false);
  const [fbSaving, setFbSaving] = useState(false);
  const [fbError,  setFbError]  = useState(null);
  const [syncedAt, setSyncedAt] = useState(null);   // hora exata da última sync
  const T = THEMES[themeId];

  // Estado de sincronismo: "base" = o que o servidor tinha na última leitura/gravação deste aparelho.
  const baseRef   = useRef(null);
  const timerRef  = useRef(null);
  const salvandoRef = useRef(false);
  const estadoAtual = {contracts,costs,manual,clientesExtra,contatos,audiencias,parceiros,dativas,theme:themeId};
  const estadoRef = useRef(estadoAtual);
  estadoRef.current = estadoAtual;
  const docMain = () => db.collection("workspaces").doc(WS).collection("data").doc("main");

  function aplicarEstado(doc){
    setContracts(doc.contracts);setCosts(doc.costs);setManual(doc.manual);
    setClientesExtra(doc.clientesExtra);setContatos(doc.contatos);setAudiencias(doc.audiencias);
    setParceiros(doc.parceiros);setDativas(doc.dativas);if(doc.theme)setThemeId(doc.theme);
  }

  /* ── 3. CARREGAR — canal em tempo real. Mescla o que o servidor mandou com o que
        ainda não foi gravado neste aparelho, em vez de substituir tudo. ── */
  useEffect(()=>{
    const unsub = docMain().onSnapshot(
      snap => {
        const remoto = normalizarDoc(snap.exists ? snap.data() : {}, PARCEIROS_INICIAIS());
        const base = baseRef.current;
        const doc = base ? mergeDoc(base, estadoRef.current, remoto) : remoto;
        baseRef.current = remoto;
        aplicarEstado(doc);
        setFbLoaded(true);
      },
      err => { setFbError(err.message); setFbLoaded(true); }
    );
    return ()=>unsub();
  },[]);

  /* ── 4. SALVAR — 1,5 s após a última alteração local. Só grava o que mudou aqui,
        sobre o documento atual do servidor (transação), nunca o estado inteiro antigo. ── */
  async function salvarAgora(){
    if(salvandoRef.current){ timerRef.current=setTimeout(salvarAgora,500); return; }
    salvandoRef.current = true;
    setFbSaving(true);
    try{
      const ref = docMain();
      const gravado = await db.runTransaction(async tx=>{
        const snap = await tx.get(ref);
        const remoto = normalizarDoc(snap.exists ? snap.data() : {}, PARCEIROS_INICIAIS());
        const doc = mergeDoc(baseRef.current || remoto, estadoRef.current, remoto);
        tx.set(ref, {...doc, updatedAt: new Date().toISOString()});
        return doc;
      });
      // Mostra o que o servidor tem + as alterações que ainda estão na tela (feitas durante a gravação)
      const visao = mergeDoc(baseRef.current || gravado, estadoRef.current, gravado);
      baseRef.current = gravado;
      aplicarEstado(visao);
      setFbError(null);
      setSyncedAt(new Date());
    }catch(e){
      setFbError(e.message || "Erro ao salvar");
      timerRef.current=setTimeout(salvarAgora,5000);   // tenta de novo; as alterações continuam na tela
    }finally{
      salvandoRef.current = false;
      setFbSaving(false);
    }
  }

  useEffect(()=>{
    if(!fbLoaded || !baseRef.current) return;
    if(J(estadoAtual)===J(baseRef.current)){ clearTimeout(timerRef.current); return; }
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(salvarAgora, 1500);
  },[contracts, costs, manual, clientesExtra, contatos, audiencias, parceiros, dativas, themeId, fbLoaded]);

  /* ── Não perder a última edição: grava já ao esconder a aba e avisa ao fechar com algo pendente ── */
  const temPendencia=()=>!!baseRef.current&&(salvandoRef.current||J(estadoRef.current)!==J(baseRef.current));
  useEffect(()=>{
    const aoEsconder=()=>{if(document.visibilityState==="hidden"&&temPendencia()&&!salvandoRef.current){clearTimeout(timerRef.current);salvarAgora();}};
    const aoFechar=e=>{if(temPendencia()){e.preventDefault();e.returnValue="";}};
    document.addEventListener("visibilitychange",aoEsconder);window.addEventListener("beforeunload",aoFechar);
    return()=>{document.removeEventListener("visibilitychange",aoEsconder);window.removeEventListener("beforeunload",aoFechar);};
  },[]);
  async function sair(){
    if(temPendencia()&&!salvandoRef.current){clearTimeout(timerRef.current);await salvarAgora();}
    for(let i=0;i<20&&temPendencia();i++)await new Promise(r=>setTimeout(r,100));
    if(temPendencia()&&!await askConfirm("Há alterações que ainda não foram salvas. Sair mesmo assim e perdê-las?"))return;
    auth.signOut();
  }

  /* ── Backup automático semanal (uma vez por abertura, após carregar) ── */
  const backupFeito=useRef(false);
  useEffect(()=>{
    if(!fbLoaded||backupFeito.current)return;
    backupFeito.current=true;
    if(contracts.length+manual.length+costs.length+clientesExtra.length+dativas.length===0)return;
    runAutoBackup(backupPayload({contracts,costs,manual,clientesExtra,contatos,audiencias,parceiros,dativas})).catch(()=>{});
  },[fbLoaded]);

  /* ── 5. Indicador visual (prompt §6) ──────────────── */
  const cloudMsg = !fbLoaded ? "Conectando..."
                 : fbError   ? "Offline — alterações podem não estar sendo salvas"
                 : fbSaving  ? "Salvando..."
                 : syncedAt  ? `Sincronizado às ${syncedAt.toLocaleTimeString("pt-BR")}`
                 :             "Sincronizado";
  const CloudIcon = fbError ? CloudOff : (fbSaving||!fbLoaded) ? CloudUpload : Cloud;
  const cloudColor = fbError   ? "#f87171"
                   : fbSaving  ? "#fbbf24"
                   : fbLoaded  ? "#22c55e"
                   :             "#fbbf24";

  /* ── Sync bar background — verde mais escuro para melhor contraste ── */
  const syncBg = fbError  ? "#270d0d"
               : fbSaving ? T.sWaitBg
               : fbLoaded ? "#14532d"   // verde escuro fixo — contraste garantido
               :             T.sWaitBg;
  const syncBorder = fbError  ? "#ef444444"
                   : fbSaving ? T.sWaitDot+"44"
                   : fbLoaded ? "#16a34a66"
                   :             T.sWaitDot+"44";
  const syncPulse = !fbLoaded || fbSaving;
  const audProx = audiencias.filter(a=>a.status==="agendada"&&diasAte(a.data)>=0&&diasAte(a.data)<=3).length;
  const atrasosN = contaAtrasos(contracts,manual);
  const badges = {audiencias:audProx,pagamentos:atrasosN};

  const BASE_MAIN=[
    {id:"inicio",label:"Início",icon:LayoutDashboard},
    {id:"contratos",label:"Contratos",icon:FileText},
    {id:"pagamentos",label:"Pagamentos",icon:Wallet},
    {id:"dativas",label:"Dativos",icon:Scale},
    {id:"contador",label:"Contador",icon:FileCheck},
    {id:"custos",label:"Custos",icon:Building2},
    {id:"clientes",label:"Clientes",icon:Users},
    {id:"audiencias",label:"Audiências",icon:Gavel},
    {id:"parcerias",label:"Parcerias",icon:Handshake},
    {id:"relatorio",label:"Relatório",icon:BarChart3},
  ];
  const TABS_MAIN=[BASE_MAIN[0],...BASE_MAIN.slice(1).sort((a,b)=>{const ia=ordem.indexOf(a.id),ib=ordem.indexOf(b.id);return (ia<0?99:ia)-(ib<0?99:ib);})];
  function soltar(alvoId){
    const de=dragId.current;dragId.current=null;
    if(!de||de===alvoId||alvoId==="inicio")return;
    const ids=TABS_MAIN.map(t=>t.id).filter(i=>i!=="inicio");
    ids.splice(ids.indexOf(de),1);ids.splice(ids.indexOf(alvoId),0,de);setOrdem(ids);
  }
  const TABS_SEC=[
    {id:"configuracoes",label:"Config.",icon:Settings},
    {id:"links",label:"Links Úteis",icon:Link2},
  ];

  return(
    <div className="app-root" style={{background:T.bg,minHeight:"100vh",color:T.text,fontFamily:"var(--font-ui)",fontSize:14,
      "--accent":T.accent,"--accent-text":T.accentText,"--card":T.card,"--card2":T.card2,"--border":T.border,"--border2":T.border2,"--text":T.text,"--muted":T.muted,"--inp":T.inp,
      "--danger-bg":T.dangerBg,"--danger-text":T.dangerText,"--danger-border":T.dangerBorder}}>
      <style>{`.row-hover:hover{background:${T.hover}!important;}
      .nav-arrow{transition:background .15s,color .15s,transform .1s;}
      .nav-arrow:hover{background:${T.accent}!important;color:${T.accentText}!important;transform:scale(1.15);}
      .nav-item:hover:not(.active){background:${T.border};color:${T.strong};}`}</style>
      <div className={`shell${collapsed?" collapsed":""}`}>
        <aside className="sidebar" style={{background:T.hdr,borderRight:`1px solid ${T.border}`}}>
          <div className="brand">
            <img src={LOGO_SRC} alt="Juliana Savi Advogada" className="brand-logo" style={{filter:T.id==="dark"?"brightness(0.9)":"none"}}/>
            <div className="brand-name" style={{fontFamily:"var(--font-display)",color:T.accent}}>LexControl</div>
          </div>
          {TABS_MAIN.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} title={t.label} className={`nav-item${tab===t.id?" active":""}`}
              draggable={t.id!=="inicio"} onDragStart={()=>{dragId.current=t.id;}} onDragOver={e=>{if(dragId.current)e.preventDefault();}} onDrop={e=>{e.preventDefault();soltar(t.id);}}
              style={tab===t.id?{background:T.tabActive,color:T.tabActiveText}:{color:T.muted}}>
              <t.icon size={18} strokeWidth={1.9}/><span className="nav-label">{t.label}</span>{(badges[t.id]||0)>0&&<span className="nav-badge">{badges[t.id]}</span>}
            </button>))}
          <div style={{height:1,background:T.border,margin:"10px 6px"}}/>
          {TABS_SEC.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} title={t.label} className={`nav-item${tab===t.id?" active":""}`}
              style={tab===t.id?{background:T.tabActive,color:T.tabActiveText}:{color:T.muted}}>
              <t.icon size={18} strokeWidth={1.9}/><span className="nav-label">{t.label}</span>{(badges[t.id]||0)>0&&<span className="nav-badge">{badges[t.id]}</span>}
            </button>))}
          <div style={{flex:1}}/>
          <div className="theme-row" style={{display:"flex",gap:4,padding:"0 4px 10px"}}>
            {Object.values(THEMES).map(th=><button key={th.id} onClick={()=>setThemeId(th.id)} className="bhov"
              style={{flex:1,background:themeId===th.id?T.accent:T.card2,color:themeId===th.id?T.accentText:T.muted,border:`1px solid ${T.border}`,borderRadius:7,padding:"5px 4px",fontSize:11,cursor:"pointer"}}>{th.label}</button>)}
          </div>
          <button onClick={()=>setCollapsed(c=>!c)} className="nav-item" title={collapsed?"Expandir menu":"Recolher menu"} style={{color:T.muted}}>
            {collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}<span className="nav-label">Recolher menu</span>
          </button>
        </aside>

        <div className="main">
          <header className="topbar" style={{background:T.bg,borderBottom:`1px solid ${T.border}`}}>
            <div style={{display:"flex",alignItems:"center",gap:10,minWidth:0}}>
              {(()=>{const cur=[...TABS_MAIN,...TABS_SEC].find(t=>t.id===tab)||TABS_MAIN[0];const I=cur.icon;
                return <><I size={20} color={T.accent}/><span style={{fontFamily:"var(--font-display)",fontSize:22,fontWeight:700,color:T.strong}}>{cur.label}</span></>;})()}
            </div>
            <div style={{flex:1}}/>
            <button onClick={()=>setBuscaOpen(true)} className="bhov search-btn" title="Buscar (Ctrl+K)" style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:10,padding:"7px 12px",color:T.muted,fontSize:13,cursor:"pointer",gap:8}}>
              <Search size={15}/><span className="search-label">Buscar</span><kbd className="kbd">Ctrl K</kbd>
            </button>
            <div className="sync-pill" style={{background:syncBg,border:`1px solid ${syncBorder}`}} title={fbError||""}>
              <CloudIcon size={14} color={cloudColor} className={syncPulse?"pulsing":""}/>
              <span style={{color:cloudColor}}>{cloudMsg}</span>
              {fbError&&<button onClick={()=>setFbError(null)} aria-label="Dispensar" style={{background:"none",border:"none",color:"#f87171",cursor:"pointer"}}><X size={12}/></button>}
            </div>
            <div style={{position:"relative"}}>
              <button className="cal-trigger bhov" onClick={()=>setCalOpen(o=>!o)} aria-label="Abrir calendário" title="Calendário de audiências"
                style={{background:calOpen?T.card2:"transparent",border:`1px solid ${calOpen?T.border:"transparent"}`,borderRadius:10,padding:"5px 10px",cursor:"pointer",gap:10,position:"relative"}}>
                <CalendarDays size={20} color={T.accent}/><Clock T={T}/>
                {audProx>0&&<span className="cal-alert" title={`${audProx} audiência(s) nos próximos 3 dias`}/>}
              </button>
              {calOpen&&<MiniCalendar T={T} audiencias={audiencias} setTab={setTab} onClose={()=>setCalOpen(false)}/>}
            </div>
            <button onClick={sair} className="bhov" title="Sair" style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:"7px 11px",color:T.muted,fontSize:12,cursor:"pointer"}}><LogOut size={14}/> Sair</button>
          </header>

      {/* ── CONTEÚDO ── */}
      <div key={tab} className="page-enter content">
        {!fbLoaded
          ?<div aria-busy="true"><div className="skeleton" style={{height:34,width:220,marginBottom:20}}/>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:14,marginBottom:14}}>{[0,1,2,3].map(i=><div key={i} className="skeleton" style={{height:96}}/>)}</div>
            <div className="skeleton" style={{height:240,marginBottom:14}}/><div className="skeleton" style={{height:160}}/></div>
          :tab==="inicio"       ?<TabInicio T={T} contracts={contracts} manual={manual} costs={costs} contatos={contatos} clientesExtra={clientesExtra} audiencias={audiencias} setTab={setTab} dativas={dativas}/>
          :tab==="parcerias"    ?<TabParcerias T={T} parceiros={parceiros} setParceiros={setParceiros} contracts={contracts} clientesExtra={clientesExtra} manual={manual}/>
          :tab==="audiencias"   ?<TabAudiencias T={T} audiencias={audiencias} setAudiencias={setAudiencias} contracts={contracts} manual={manual} clientesExtra={clientesExtra}/>
          :tab==="contratos"    ?<TabContratos T={T} contracts={contracts} setContracts={setContracts} clientesExtra={clientesExtra} setClientesExtra={setClientesExtra} parceiros={parceiros}/>
          :tab==="pagamentos"   ?<TabPagamentos T={T} contracts={contracts} setContracts={setContracts} manual={manual} setManual={setManual} parceiros={parceiros}/>
          :tab==="dativas"     ?<TabDativas T={T} dativas={dativas} setDativas={setDativas} contracts={contracts} manual={manual}/>
          :tab==="contador"    ?<TabContador T={T} contracts={contracts} setContracts={setContracts} manual={manual} setManual={setManual} dativas={dativas} setDativas={setDativas} costs={costs} setCosts={setCosts}/>
          :tab==="custos"       ?<CostsTab T={T} contracts={contracts} manual={manual} costs={costs} setCosts={setCosts}/>
          :tab==="clientes"     ?<TabClientes parceiros={parceiros} T={T} pedidoEditCliente={pedidoEditCliente} onPedidoEditFeito={()=>setPedidoEditCliente(null)} contracts={contracts} manual={manual} costs={costs} audiencias={audiencias} setTab={setTab} clientesExtra={clientesExtra} setClientesExtra={setClientesExtra} setContracts={setContracts} setManual={setManual} setAudiencias={setAudiencias} setContatos={setContatos} contatos={contatos} marcarContato={marcarContato}/>
          :tab==="relatorio"    ?<TabRelatorio T={T} contracts={contracts} manual={manual} costs={costs}/>
          :tab==="configuracoes"?<TabConfig T={T} contracts={contracts} costs={costs} manual={manual} clientesExtra={clientesExtra} contatos={contatos} audiencias={audiencias} parceiros={parceiros} setParceiros={setParceiros} dativas={dativas} setDativas={setDativas} setAudiencias={setAudiencias} setContracts={setContracts} setCosts={setCosts} setManual={setManual} setClientesExtra={setClientesExtra} setContatos={setContatos}/>
          :<TabLinks T={T}/>
        }
      </div>
        </div>
      </div>
      <nav className="bottomnav" style={{background:T.hdr,borderTop:`1px solid ${T.border}`}}>
        {[...TABS_MAIN,...TABS_SEC].map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} className={`bn-item${tab===t.id?" active":""}`} style={{color:tab===t.id?T.accent:T.muted}}>
            <t.icon size={20} strokeWidth={1.9}/><span>{t.label}</span>{(badges[t.id]||0)>0&&<span className="nav-badge bn">{badges[t.id]}</span>}
          </button>))}
      </nav>
      {buscaOpen&&<BuscaGlobal T={T} contracts={contracts} manual={manual} clientesExtra={clientesExtra} audiencias={audiencias} tabs={[...TABS_MAIN,...TABS_SEC]} setTab={setTab} onClose={()=>setBuscaOpen(false)}/>}
      {ficha&&<FichaCliente T={T} nome={ficha} contracts={contracts} manual={manual} clientesExtra={clientesExtra} audiencias={audiencias} contatos={contatos} marcarContato={marcarContato} setTab={setTab} setPedidoEditCliente={setPedidoEditCliente} onClose={()=>setFicha(null)}/>}
      <DialogHost T={T}/>
    </div>
  );
}

/* ── LOGIN ── */
function Login(){
  const T=THEMES.industrial;
  const [user,setUser]=useState("");
  const [senha,setSenha]=useState("");
  const [erro,setErro]=useState("");
  const [loading,setLoading]=useState(false);
  async function entrar(e){
    e.preventDefault();
    const email=USUARIOS[user.trim().toUpperCase()];
    if(!email){setErro("Usuário ou senha inválidos.");return;}
    setLoading(true);setErro("");
    try{await auth.signInWithEmailAndPassword(email,senha);}
    catch(err){
      const c=err.code||"";
      setErro((c==="auth/too-many-requests"?"Muitas tentativas. Aguarde alguns minutos."
        :c==="auth/operation-not-allowed"?"Login por e-mail/senha não está ativado no Firebase."
        :c==="auth/user-not-found"?"Conta não encontrada no Firebase (confira o e-mail cadastrado: "+email+")."
        :c==="auth/network-request-failed"?"Sem conexão com o Firebase."
        :"Usuário ou senha inválidos.")+" ["+(c||err.message)+"]");
      setLoading(false);
    }
  }
  const inp={width:"100%",background:T.inp,border:`1px solid ${T.border2}`,borderRadius:8,padding:"11px 14px",color:T.text,fontFamily:"var(--font-ui)",fontSize:14,marginBottom:12};
  return(
    <div style={{background:T.bg,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:16,fontFamily:"var(--font-ui)"}}>
      <form onSubmit={entrar} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:"30px 28px",width:"100%",maxWidth:360,boxShadow:"0 20px 60px #0004"}}>
        <div style={{textAlign:"center",marginBottom:20}}>
          <img src={LOGO_SRC} alt="Juliana Savi Advogada" style={{height:80,objectFit:"contain"}}/>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:24,fontWeight:700,color:T.accent,marginTop:6}}>LexControl</div>
          <div style={{fontSize:11,color:T.muted}}>Acesso restrito</div>
        </div>
        <input value={user} onChange={e=>setUser(e.target.value)} placeholder="Usuário" autoCapitalize="characters" autoComplete="username" style={inp}/>
        <input type="password" value={senha} onChange={e=>setSenha(e.target.value)} placeholder="Senha" autoComplete="current-password" style={inp}/>
        {erro&&<div style={{background:T.dangerBg,color:T.dangerText,border:`1px solid ${T.dangerBorder}`,borderRadius:8,padding:"8px 12px",fontSize:12,marginBottom:12}}>{erro}</div>}
        <button type="submit" disabled={loading||!user||!senha} style={{width:"100%",background:T.accent,color:T.accentText,border:"none",borderRadius:8,padding:"12px",fontSize:14,fontWeight:700,fontFamily:"var(--font-ui)",cursor:"pointer",opacity:loading||!user||!senha?.6:1}}>{loading?"Entrando...":"Entrar"}</button>
      </form>
    </div>
  );
}

/* ── RAIZ: só monta o app (e abre o Firestore) depois do login ── */
function Root(){
  const [u,setU]=useState(undefined); // undefined = verificando
  useEffect(()=>auth.onAuthStateChanged(x=>setU(x||null)),[]);
  if(u===undefined)return <div style={{background:THEMES.industrial.bg,minHeight:"100vh"}}/>;
  return u?<App key={u.uid}/>:<Login/>;
}

export default Root;
