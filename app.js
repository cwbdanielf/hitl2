/* ===========================================================
   Aperture Interface — button-ring engine

   Frame layout: 4 buttons across (top/bottom) × 3 down (sides),
   counting the shared corners. That is:
     4 corners + 2 top + 2 bottom + 1 left + 1 right = 10 buttons.

   The card size is DERIVED from the grid so every edge button is
   identical and the ring is perfectly symmetric. Buttons are fixed:
   selecting one only toggles a highlight + swaps central content.
   =========================================================== */

/* ---- ring geometry constants ---- */
const T = 42;          // button thickness
const L = 300;         // button length
const G = 16;          // gap between buttons (and button↔corner)
const A = 150;         // corner arm length (centerline) — longer corners
const D = 12;          // gap between card edge and button
const R = 34;          // card corner radius
const NT = 2;          // middle buttons per top / bottom edge
const NS = 1;          // middle buttons per left / right edge
const CAP = T / 2;     // round-cap radius
const TC = D + T / 2;  // distance from card edge to button/ribbon centerline
const ARC = R + TC;    // corner ribbon arc radius (concentric with card)

// Card size derived so the ring fits exactly with equal gaps
const W = 2 * A + 2 * CAP + NT * L + (NT + 1) * G;
const H = 2 * A + 2 * CAP + NS * L + (NS + 1) * G;

/* ---- DOM refs ---- */
const stage = document.getElementById("stage");
const panelContent = document.getElementById("panelContent");
const tabsLayer = document.getElementById("tabsLayer");
const brandMark = document.getElementById("brandMark");

/* ---- site content: humanintheloop.com.br --------------------
   Consultoria de IA para PMEs. 10 seções mapeadas nos 10 botões
   do anel; o botão em destaque (canto sup. direito) é o Início. */

const WHATS = "https://wa.me/5541999999999";

/* inline icons (stroke = currentColor) for the bento cards */
const ICONS = {
  bell: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`,
  doc: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
  cal: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>`,
  map: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
  coin: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-.9-1.4-1.5-2.5-1.5-1.7 0-3 1-3 2.3 0 2.9 6 1.5 6 4.4 0 1.3-1.3 2.3-3 2.3-1.1 0-2-.6-2.5-1.5"/><line x1="12" y1="6" x2="12" y2="8"/><line x1="12" y1="16" x2="12" y2="18"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
  person: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.5 3-6 7-6s7 2.5 7 6"/><polyline points="16 11 18 13 22 9"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
  swap: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="3"/></svg>`,
  tagIco: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 12 22 2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>`,
};
const waBtn = (txt) => `<a class="btn btn-primary" href="${WHATS}" target="_blank" rel="noopener">${txt}</a>`;
const gotoBtn = (id, txt, cls = "btn-primary") => `<button class="btn ${cls}" data-goto="${id}">${txt}</button>`;

const SECTIONS = {
  /* 1 · Início — hero (botão em destaque, canto superior esquerdo) */
  "c-tl": {
    label: "Início",
    view: () => `
    <div class="view home">
      <div class="hero">
        <div>
          <div class="eyebrow">Consultoria de IA para pequenas e médias empresas</div>
          <h1 class="display">IA que trabalha para você, com gente de verdade cuidando dela.</h1>
          <p class="lead">Automação sem robô falando besteira para o seu cliente — e sem surpresa na fatura no fim do mês.</p>
        </div>
        <div class="quick-actions">
          <a data-goto="l0" href="#">Aconteceu com você?</a>
          <a data-goto="c-tr" href="#">Como a gente trabalha</a>
          <a data-goto="r0" href="#">Planos e contato</a>
        </div>
        <div class="cta-row">
          ${gotoBtn("b0", "Fazer meu diagnóstico")}
          <a class="btn btn-ghost" href="${WHATS}" target="_blank" rel="noopener">Chamar no WhatsApp</a>
        </div>
      </div>
    </div>`,
  },

  /* 2 · Isso já aconteceu com você? — bento */
  "l0": {
    label: "Aconteceu com você?",
    view: () => `
    <div class="view sec bento-view">
      <div class="bento">
        <div class="b-card b-intro">
          <div class="eyebrow">Isso já aconteceu com você?</div>
          <h2 class="display sm">IA sozinha faz bobagem. Em qualquer negócio.</h2>
          <p class="g-text">Quatro histórias que todo dono de negócio conhece.</p>
        </div>
        <div class="b-card b-pain">
          <span class="b-mark">✕</span>
          <p>O chatbot respondeu <strong>errado para um cliente</strong> — e você soube tarde demais.</p>
        </div>
        <div class="b-card b-pain">
          <span class="b-mark">✕</span>
          <p>A assinatura de IA que <strong>ninguém usa</strong> desde a segunda semana.</p>
        </div>
        <div class="b-card b-pain b-wide">
          <span class="b-mark">✕</span>
          <p>A conta em dólar que <strong>veio maior do que o esperado</strong> — e você sem saber o porquê.</p>
        </div>
        <div class="b-card b-pain b-wide">
          <span class="b-mark">✕</span>
          <p>A ferramenta que você testou com empolgação e <strong>abandonou</strong> porque não encaixou na rotina.</p>
        </div>
        <div class="b-card b-accent b-wide">
          <h3>O problema não é a IA. É deixar ela sozinha.</h3>
          ${gotoBtn("b0", "Quero um diagnóstico", "btn-light")}
        </div>
      </div>
    </div>`,
  },

  /* 3 · Diagnóstico — bento */
  "b0": {
    label: "Diagnóstico de IA",
    view: () => `
    <div class="view sec bento-view">
      <div class="bento">
        <div class="b-card b-intro">
          <div class="eyebrow">Por onde começar</div>
          <h2 class="display sm">Diagnóstico de IA para o seu negócio</h2>
          <p class="g-text">Preço fechado, prazo curto, resposta em <strong>linguagem simples</strong>. Você recebe:</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.map}</span>
          <h3>O que vale automatizar</h3>
          <p>E o que não vale — no seu negócio, não no do vizinho.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.coin}</span>
          <h3>Quanto custa por mês</h3>
          <p>Em reais, sem letra miúda nem conversão surpresa.</p>
        </div>
        <div class="b-card b-wide">
          <span class="b-ico">${ICONS.eye}</span>
          <div>
            <h3>O que você já usa (e já paga)</h3>
            <p>Mapa das IAs que o time usa por conta própria — e das embutidas nos programas que a empresa já assina.</p>
          </div>
        </div>
        <div class="b-card b-flow b-wide">
          <div class="flow">
            <span class="f-step">a gente conversa</span>
            <span class="f-arrow">→</span>
            <span class="f-step">olha sua operação</span>
            <span class="f-arrow">→</span>
            <span class="f-step f-you">plano na sua mão</span>
          </div>
          <p>Sem compromisso de continuar com a gente depois.</p>
        </div>
        <div class="b-card b-accent b-wide">
          <h3>Comece por aqui</h3>
          <p>O primeiro passo de menor risco.</p>
          <a class="btn btn-light" href="${WHATS}" target="_blank" rel="noopener">Agendar meu diagnóstico</a>
        </div>
      </div>
    </div>`,
  },

  /* 4 · WhatsApp com supervisão — bento */
  "b1": {
    label: "Atendimento no WhatsApp",
    view: () => `
    <div class="view sec bento-view">
      <div class="bento">
        <div class="b-card b-intro">
          <div class="eyebrow">O serviço mais procurado</div>
          <h2 class="display sm">Atendimento no WhatsApp que não te envergonha</h2>
          <p class="g-text">Responde as perguntas repetidas, agenda e qualifica — <strong>sem inventar resposta</strong>.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.chat}</span>
          <h3>Seu tom de voz</h3>
          <p>Nada de frases de robô com o seu cliente.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.person}</span>
          <h3>Escala na hora certa</h3>
          <p>Regras claras de quando passar para uma pessoa.</p>
        </div>
        <div class="b-card b-wide">
          <span class="b-ico">${ICONS.spark}</span>
          <div>
            <h3>Testada antes, acompanhada depois</h3>
            <p>Configuramos, testamos e seguimos de olho — ninguém liga e esquece.</p>
          </div>
        </div>
        <div class="b-card b-flow b-wide">
          <div class="flow">
            <span class="f-step">IA responde</span>
            <span class="f-arrow">→</span>
            <span class="f-step">dúvida difícil?</span>
            <span class="f-arrow">→</span>
            <span class="f-step f-you">pessoa assume</span>
          </div>
          <p>O cliente nunca fica preso num robô que não entende.</p>
        </div>
        <div class="b-card b-accent b-wide">
          <h3>Pare de perder cliente no vácuo</h3>
          <a class="btn btn-light" href="${WHATS}" target="_blank" rel="noopener">Quero isso no meu WhatsApp</a>
        </div>
      </div>
    </div>`,
  },

  /* 5 · Rotina no automático — bento grid */
  "c-br": {
    label: "Rotina no automático",
    view: () => `
    <div class="view sec bento-view">
      <div class="bento">
        <div class="b-card b-intro">
          <div class="eyebrow">Vendas e rotina</div>
          <h2 class="display sm">Rotina no automático, decisão na sua mão</h2>
          <p class="g-text">A IA prepara tudo. <strong>Você aprova antes de qualquer mensagem sair</strong> para o cliente.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.bell}</span>
          <h3>Cobrança educada</h3>
          <p>Lembretes prontos para você revisar e enviar.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.doc}</span>
          <h3>Orçamento sem esquecer</h3>
          <p>Follow-up automático de propostas paradas.</p>
        </div>
        <div class="b-card b-wide">
          <span class="b-ico">${ICONS.cal}</span>
          <div>
            <h3>Agenda organizada</h3>
            <p>Marcação, confirmação e reagendamento sem vai-e-vem de mensagens.</p>
          </div>
        </div>
        <div class="b-card b-flow b-wide">
          <div class="flow">
            <span class="f-step">IA prepara</span>
            <span class="f-arrow">→</span>
            <span class="f-step f-you">você aprova</span>
            <span class="f-arrow">→</span>
            <span class="f-step">cliente recebe</span>
          </div>
          <p>Nenhuma mensagem sai sem o seu ok.</p>
        </div>
        <div class="b-card b-accent b-wide">
          <h3>Você no controle</h3>
          <p>Comece descobrindo o que vale automatizar no seu negócio.</p>
          ${gotoBtn("b0", "Descobrir o que automatizar", "btn-light")}
        </div>
      </div>
    </div>`,
  },

  /* 6 · Custos + independência — bento */
  "c-bl": {
    label: "Gasto sob controle",
    view: () => `
    <div class="view sec bento-view">
      <div class="bento">
        <div class="b-card b-intro">
          <div class="eyebrow">Sem susto na fatura</div>
          <h2 class="display sm">Gasto sob controle, sem prisão a fornecedor</h2>
          <p class="g-text">Sua operação não pode depender do <strong>humor de preço</strong> de uma plataforma.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.coin}</span>
          <h3>Orçamento em reais</h3>
          <p>Valor mensal definido, com limite para não estourar.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.tagIco}</span>
          <h3>A mais barata que resolve</h3>
          <p>Regra simples para escolher ferramenta.</p>
        </div>
        <div class="b-card b-wide">
          <span class="b-ico">${ICONS.swap}</span>
          <div>
            <h3>Plano B pronto</h3>
            <p>Se a plataforma dobrar de preço, seu processo sobrevive à troca de fornecedor.</p>
          </div>
        </div>
        <div class="b-card b-stat b-wide">
          <span class="big">R$ 0</span>
          <p>de surpresa na fatura. A meta é essa — e a gente configura os limites para garantir.</p>
        </div>
        <div class="b-card b-accent b-wide">
          <h3>Quanto você gasta hoje sem saber?</h3>
          <a class="btn btn-light" href="${WHATS}" target="_blank" rel="noopener">Colocar meus gastos na régua</a>
        </div>
      </div>
    </div>`,
  },

  /* 7 · LGPD — bento */
  "t0": {
    label: "Dados protegidos",
    view: () => `
    <div class="view sec bento-view">
      <div class="bento">
        <div class="b-card b-intro">
          <div class="eyebrow">LGPD sem complicação</div>
          <h2 class="display sm">Dados do seu cliente protegidos</h2>
          <p class="g-text">Contra multa — e contra perder a <strong>confiança</strong> de quem compra de você.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.shield}</span>
          <h3>Regras simples</h3>
          <p>O que pode e o que nunca colar em ferramenta de IA.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.doc}</span>
          <h3>Política de uma página</h3>
          <p>Para a equipe seguir, sem juridiquês.</p>
        </div>
        <div class="b-card b-wide">
          <span class="b-ico">${ICONS.spark}</span>
          <div>
            <h3>Checklist LGPD</h3>
            <p>Os pontos essenciais no tamanho do seu negócio — nem mais, nem menos.</p>
          </div>
        </div>
        <div class="b-card b-stat b-wide">
          <span class="big">12%</span>
          <p>das pequenas empresas se preocupam com segurança em IA. Quem se protege sai na frente.</p>
        </div>
        <div class="b-card b-accent b-wide">
          <h3>Durma tranquilo</h3>
          <a class="btn btn-light" href="${WHATS}" target="_blank" rel="noopener">Proteger os dados dos meus clientes</a>
        </div>
      </div>
    </div>`,
  },

  /* 8 · Capacitação — bento */
  "t1": {
    label: "Treinamento do time",
    view: () => `
    <div class="view sec bento-view">
      <div class="bento">
        <div class="b-card b-intro">
          <div class="eyebrow">Capacitação prática</div>
          <h2 class="display sm">Seu time sabendo usar IA de verdade</h2>
          <p class="g-text">A equipe sai <strong>usando</strong>, não só assistindo palestra.</p>
        </div>
        <div class="b-card b-stat">
          <span class="big">½ dia</span>
          <p>de treinamento prático, na sua empresa.</p>
        </div>
        <div class="b-card">
          <span class="b-ico">${ICONS.person}</span>
          <h3>Revisar antes de enviar</h3>
          <p>Nada sai direto da IA para o cliente.</p>
        </div>
        <div class="b-card b-wide">
          <span class="b-ico">${ICONS.coin}</span>
          <div>
            <h3>Crédito de IA é dinheiro</h3>
            <p>Usar bem, gastar menos — hábitos que aparecem na fatura no mês seguinte.</p>
          </div>
        </div>
        <div class="b-card b-wide">
          <span class="b-ico">${ICONS.eye}</span>
          <div>
            <h3>Reconhecer quando a IA inventa</h3>
            <p>Identificar informação inventada antes que o cliente perceba.</p>
          </div>
        </div>
        <div class="b-card b-accent b-wide">
          <h3>Time preparado, IA útil</h3>
          <a class="btn btn-light" href="${WHATS}" target="_blank" rel="noopener">Treinar minha equipe</a>
        </div>
      </div>
    </div>`,
  },

  /* 9 · Método + quem somos — bento */
  "c-tr": {
    label: "Como trabalhamos",
    view: () => `
    <div class="view sec bento-view">
      <div class="bento">
        <div class="b-card b-intro">
          <div class="eyebrow">Como a gente trabalha (e quem somos)</div>
          <h2 class="display sm">A IA faz. Uma pessoa confere. O cliente recebe.</h2>
          <p class="g-text">Um humano no meio de <strong>cada etapa automatizada</strong> — é o método, e é o nome da casa.</p>
        </div>
        <div class="b-card b-flow b-wide">
          <div class="flow">
            <span class="f-step">IA faz</span>
            <span class="f-arrow">→</span>
            <span class="f-step f-you">pessoa confere</span>
            <span class="f-arrow">→</span>
            <span class="f-step">cliente recebe</span>
          </div>
          <p>Rápido, no seu tom, sem constrangimento.</p>
        </div>
        <div class="b-card b-stat b-wide">
          <span class="big">20+</span>
          <p>anos em tecnologia e experiência em grandes organizações.</p>
        </div>
        <div class="b-card b-wide">
          <span class="b-ico">${ICONS.shield}</span>
          <div>
            <h3>Uso responsável de IA</h3>
            <p>Especialização em fazer IA funcionar sem criar problema — para o cliente e para a lei.</p>
          </div>
        </div>
        <div class="b-card b-accent b-wide">
          <h3>Consultoria, não vendedor de chatbot</h3>
          ${gotoBtn("r0", "Ver planos e contato", "btn-light")}
        </div>
      </div>
    </div>`,
  },

  /* 10 · Planos e contato — bento */
  "r0": {
    label: "Planos e contato",
    view: () => `
    <div class="view sec bento-view">
      <div class="bento">
        <div class="b-card b-head">
          <div>
            <div class="eyebrow">Planos e contato</div>
            <h2 class="display sm">Três jeitos de começar</h2>
          </div>
          <p class="g-text">Do primeiro passo pontual ao humano no meio como serviço mensal.</p>
        </div>
        <div class="b-card b-plan b-rows2">
          <span class="tag">pontual</span>
          <h3>Diagnóstico</h3>
          <p>Onde a IA cabe no seu negócio, quanto custa por mês e por onde começar.</p>
        </div>
        <div class="b-card b-plan b-rows2">
          <span class="tag">projeto</span>
          <h3>Implantação</h3>
          <p>Colocamos a automação para funcionar — configurada, testada, com supervisão.</p>
        </div>
        <div class="b-card b-plan b-rows2">
          <span class="tag">mensal</span>
          <h3>Acompanhamento</h3>
          <p>Alguém de olho na sua IA e nos seus gastos, todo mês.</p>
        </div>
        <div class="b-card b-accent b-rows2">
          <h3>Fale com a gente</h3>
          <a class="btn btn-light" href="${WHATS}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="b-mail" href="mailto:contato@hitl.com.br">contato@hitl.com.br</a>
        </div>
      </div>
    </div>`,
  },
};

/* ---- button definitions (fixed positions around the ring) ---- */
function buildButtonDefs() {
  const defs = [];
  const start = A + CAP + G;   // first button offset along an edge

  // top (left → right)
  for (let i = 0; i < NT; i++) {
    defs.push({ id: `t${i}`, kind: "btn", orient: "h",
      style: `left:${start + i * (L + G)}px; top:${-(D + T)}px; width:${L}px; height:${T}px;` });
  }
  // bottom (left → right)
  for (let i = 0; i < NT; i++) {
    defs.push({ id: `b${i}`, kind: "btn", orient: "h",
      style: `left:${start + i * (L + G)}px; top:${H + D}px; width:${L}px; height:${T}px;` });
  }
  // left
  for (let j = 0; j < NS; j++) {
    defs.push({ id: `l${j}`, kind: "btn", orient: "v", side: "left",
      style: `top:${start + j * (L + G)}px; left:${-(D + T)}px; width:${T}px; height:${L}px;` });
  }
  // right
  for (let j = 0; j < NS; j++) {
    defs.push({ id: `r${j}`, kind: "btn", orient: "v", side: "right",
      style: `top:${start + j * (L + G)}px; left:${W + D}px; width:${T}px; height:${L}px;` });
  }

  // corner ribbons — each has a centerline (anchors the curved label) and a
  // closed offset outline (the visible body: translucent fill + thin rim, so
  // it matches the straight buttons instead of bleeding a bright stroke).
  const corners = [
    { id: "c-tl", P0: { x: -TC, y: A }, turn: { x: -TC, y: R }, center: { x: R, y: R }, arcEnd: { x: R, y: -TC }, P1: { x: A, y: -TC }, sweep: 1 },
    { id: "c-tr", P0: { x: W - A, y: -TC }, turn: { x: W - R, y: -TC }, center: { x: W - R, y: R }, arcEnd: { x: W + TC, y: R }, P1: { x: W + TC, y: A }, sweep: 1 },
    { id: "c-bl", P0: { x: -TC, y: H - A }, turn: { x: -TC, y: H - R }, center: { x: R, y: H - R }, arcEnd: { x: R, y: H + TC }, P1: { x: A, y: H + TC }, sweep: 0 },
    { id: "c-br", P0: { x: W - A, y: H + TC }, turn: { x: W - R, y: H + TC }, center: { x: W - R, y: H - R }, arcEnd: { x: W + TC, y: H - R }, P1: { x: W + TC, y: H - A }, sweep: 0 },
  ];
  corners.forEach(c => {
    const centerline = `M ${c.P0.x} ${c.P0.y} L ${c.turn.x} ${c.turn.y} A ${ARC} ${ARC} 0 0 ${c.sweep} ${c.arcEnd.x} ${c.arcEnd.y} L ${c.P1.x} ${c.P1.y}`;
    defs.push({ id: c.id, kind: "corner", d: centerline, outline: cornerOutline(c) });
  });

  return defs;
}

/* Build the closed outline of a corner ribbon by offsetting its centerline
   ±half-thickness, with concentric arcs and round end caps. */
function cornerOutline(c) {
  const HW = T / 2, RO = ARC + HW, RI = ARC - HW;
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
  const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
  const mul = (a, s) => ({ x: a.x * s, y: a.y * s });
  const u = (p) => { const L = Math.hypot(p.x, p.y); return { x: p.x / L, y: p.y / L }; };
  const rotcw = (v) => ({ x: -v.y, y: v.x });   // 90° clockwise in SVG (y-down)
  const dot = (a, b) => a.x * b.x + a.y * b.y;

  const uTurn = u(sub(c.turn, c.center));   // center → arc tangent on leg 1 (outward)
  const uEnd = u(sub(c.arcEnd, c.center));  // center → arc tangent on leg 2 (outward)
  const P0o = add(c.P0, mul(uTurn, HW)), P0i = add(c.P0, mul(uTurn, -HW));
  const turnO = add(c.center, mul(uTurn, RO)), turnI = add(c.center, mul(uTurn, RI));
  const endO = add(c.center, mul(uEnd, RO)), endI = add(c.center, mul(uEnd, RI));
  const P1o = add(c.P1, mul(uEnd, HW)), P1i = add(c.P1, mul(uEnd, -HW));

  const d1 = u(sub(c.P0, c.turn));   // outward leg-1 direction (away from the body)
  const d2 = u(sub(c.P1, c.arcEnd)); // outward leg-2 direction
  // pick cap sweep so the semicircle bulges outward past the cap
  const swP1 = dot(rotcw(u(sub(P1o, c.P1))), d2) > 0 ? 1 : 0;
  const swP0 = dot(rotcw(u(sub(P0i, c.P0))), d1) > 0 ? 1 : 0;

  const f = (n) => Math.round(n * 100) / 100;
  const pt = (p) => `${f(p.x)} ${f(p.y)}`;
  return `M ${pt(P0o)} L ${pt(turnO)} A ${RO} ${RO} 0 0 ${c.sweep} ${pt(endO)} L ${pt(P1o)} ` +
    `A ${HW} ${HW} 0 0 ${swP1} ${pt(P1i)} L ${pt(endI)} ` +
    `A ${RI} ${RI} 0 0 ${1 - c.sweep} ${pt(turnI)} L ${pt(P0i)} ` +
    `A ${HW} ${HW} 0 0 ${swP0} ${pt(P0o)} Z`;
}

const DEFS = buildButtonDefs();

/* clockwise numbering starting at the top-left corner */
const ORDER = ["c-tl", "t0", "t1", "c-tr", "r0", "c-br", "b1", "b0", "c-bl", "l0"];
const numOf = {};
ORDER.forEach((id, i) => { numOf[id] = i + 1; });

const HOME_ID = "c-tl";   // highlighted by default → shows the homepage
let active = HOME_ID;

/* ---- render ring ---- */
function renderRing() {
  tabsLayer.innerHTML = "";

  const PAD = 90;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "corner-svg");
  svg.setAttribute("viewBox", `${-PAD} ${-PAD} ${W + 2 * PAD} ${H + 2 * PAD}`);
  svg.style.cssText = `left:${-PAD}px; top:${-PAD}px; width:${W + 2 * PAD}px; height:${H + 2 * PAD}px;`;
  tabsLayer.appendChild(svg);

  DEFS.forEach(d => {
    const n = numOf[d.id];
    if (d.kind === "corner") {
      const pathId = `rib-${d.id}`;
      // invisible centerline — only anchors the curved label
      const anchor = document.createElementNS("http://www.w3.org/2000/svg", "path");
      anchor.setAttribute("id", pathId);
      anchor.setAttribute("class", "corner-anchor");
      anchor.setAttribute("d", d.d);
      svg.appendChild(anchor);

      // visible body — closed outline: translucent fill + thin rim (== straight buttons)
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("class", "corner-rib" + (d.id === active ? " is-active" : ""));
      p.setAttribute("d", d.outline);
      p.dataset.id = d.id;
      p.addEventListener("click", () => activate(d.id));
      svg.appendChild(p);

      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("class", "corner-label");
      t.dataset.id = d.id;
      const tp = document.createElementNS("http://www.w3.org/2000/svg", "textPath");
      tp.setAttribute("href", `#${pathId}`);
      tp.setAttribute("startOffset", "50%");
      tp.textContent = SECTIONS[d.id].label;
      t.appendChild(tp);
      t.addEventListener("click", () => activate(d.id));
      svg.appendChild(t);
    } else {
      const btn = document.createElement("button");
      btn.className = "ring-btn" + (d.orient === "v" ? " v " + d.side : "") + (d.id === active ? " is-active" : "");
      btn.style.cssText = d.style;
      btn.dataset.id = d.id;
      btn.innerHTML = `<span class="blabel">${SECTIONS[d.id].label}</span>`;
      btn.addEventListener("click", () => activate(d.id));
      tabsLayer.appendChild(btn);
    }
  });
}

/* ---- content swap ---- */
function setContent(id) {
  // every view currently in the panel must go — capture them all so rapid
  // clicks don't leave stale views stacked behind the new one
  const prevs = [...panelContent.querySelectorAll(".view")];
  const html = SECTIONS[id].view();
  panelContent.insertAdjacentHTML("beforeend", html);
  const next = panelContent.lastElementChild;
  next.offsetWidth; // reflow
  // rAF gives the browser a painted "from" frame for the transition, but it
  // never fires in background tabs — the timeout fallback guarantees the view
  // still activates there.
  let done = false;
  const show = () => {
    if (done) return;
    done = true;
    next.classList.add("is-active");
    prevs.forEach(prev => {
      prev.classList.remove("is-active");
      setTimeout(() => prev.remove(), 520);
    });
  };
  requestAnimationFrame(show);
  setTimeout(show, 80);
}

function setActiveHighlight(id) {
  tabsLayer.querySelectorAll(".ring-btn, .corner-rib").forEach(el => {
    el.classList.toggle("is-active", el.dataset.id === id);
  });
}

function activate(id) {
  if (id === active) return;
  active = id;
  setActiveHighlight(id);
  setContent(id);
}

/* ---- fit-to-viewport scaling ---- */
function fit() {
  const footW = W + 2 * (D + T) + 24;
  const footH = H + 2 * (D + T) + 24;
  const s = Math.min(1, (window.innerWidth * 0.94) / footW, (window.innerHeight * 0.94) / footH);
  stage.style.transform = `scale(${s})`;
}

/* ---- init ---- */
stage.style.width = W + "px";
stage.style.height = H + "px";
brandMark.style.fontSize = "14px";
brandMark.textContent = "✦";

// internal navigation: any element with data-goto activates that section
panelContent.addEventListener("click", (e) => {
  const el = e.target.closest("[data-goto]");
  if (!el) return;
  e.preventDefault();
  activate(el.dataset.goto);
});

renderRing();
setContent(active);
fit();
window.addEventListener("resize", fit);
