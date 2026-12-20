// Número do WhatsApp: apenas números, com código do país e DDD.
const WHATSAPP = "5511963553111";

// Chave do Web3Forms: entrega o formulário também por e-mail, sem mostrar o
// endereço no site. É uma chave pública. Vazia = envia só pelo WhatsApp.
const CHAVE_EMAIL = "5e22c02c-d8e7-4777-bce8-6b63e1ebcc9e";

// No computador abre direto o WhatsApp Web; no celular, o aplicativo.
const agente = navigator.userAgent;
const celular =
  navigator.userAgentData?.mobile === true ||
  /Android|iPhone|iPad|iPod/i.test(agente) ||
  (/Macintosh/.test(agente) && navigator.maxTouchPoints > 1);

function linkWhatsApp(texto) {
  const mensagem = encodeURIComponent(texto);
  return celular
    ? `https://wa.me/${WHATSAPP}?text=${mensagem}`
    : `https://web.whatsapp.com/send?phone=${WHATSAPP}&text=${mensagem}`;
}

document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
  link.href = linkWhatsApp(new URL(link.href).searchParams.get("text") || "");
});

// Menu do celular
const botaoMenu = document.querySelector(".menu-botao");
const menu = document.querySelector("#menu");

function fecharMenu() {
  menu.classList.remove("aberto");
  botaoMenu.setAttribute("aria-expanded", "false");
}

botaoMenu.addEventListener("click", () => {
  const aberto = menu.classList.toggle("aberto");
  botaoMenu.setAttribute("aria-expanded", String(aberto));
});
menu.addEventListener("click", (evento) => {
  if (evento.target.closest("a")) fecharMenu();
});
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && menu.classList.contains("aberto")) {
    fecharMenu();
    botaoMenu.focus();
  }
});
matchMedia("(min-width: 1021px)").addEventListener("change", fecharMenu);

// O botão flutuante do WhatsApp some no topo e no contato, onde já há botão próprio.
const zap = document.querySelector(".zap");
if (zap && "IntersectionObserver" in window) {
  const visiveis = new Set();
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
      zap.classList.toggle("zap-oculto", visiveis.size > 0);
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll("#inicio, #contato").forEach((alvo) => observador.observe(alvo));
}

// Formulário: WhatsApp (abre na hora) e e-mail (em segundo plano)
const formulario = document.querySelector("#formulario");
const botaoEnviar = formulario.querySelector('[type="submit"]');
const aviso = document.querySelector("#aviso");
const campoContato = formulario.elements.contato;
const EMAIL = /^\S+@\S+\.\S+$/;
let enviando = false;

const contatoValido = (valor) => EMAIL.test(valor.trim()) || valor.replace(/\D/g, "").length >= 10;
campoContato.addEventListener("input", () => campoContato.setCustomValidity(""));

async function enviarPorEmail(dados) {
  const contato = dados.get("contato").trim();
  const resposta = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    keepalive: true,
    signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(10000) : undefined,
    body: JSON.stringify({
      access_key: CHAVE_EMAIL,
      subject: "Contato pelo site da RGRTEC",
      email: EMAIL.test(contato) ? contato : undefined,
      Nome: dados.get("nome"),
      Contato: contato,
      Projeto: dados.get("projeto"),
      Empresa: dados.get("empresa") || "(não informada)",
      Mensagem: dados.get("mensagem"),
    }),
  });
  if (!(await resposta.json()).success) throw new Error("envio recusado");
}

function mostrarAviso(texto, erro = false, link = "") {
  aviso.textContent = texto;
  aviso.classList.toggle("erro", erro);
  if (link) {
    aviso.append(" ");
    aviso.append(Object.assign(document.createElement("a"), { href: link, target: "_blank", rel: "noopener", textContent: "Abrir o WhatsApp" }));
  }
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (enviando) return;

  const dados = new FormData(formulario);
  if (dados.get("site")) return; // campo invisível: só robôs preenchem

  if (!contatoValido(dados.get("contato"))) {
    campoContato.setCustomValidity("Informe um e-mail ou um WhatsApp com DDD.");
    campoContato.reportValidity();
    return;
  }
  if (!formulario.checkValidity()) {
    formulario.reportValidity();
    return;
  }

  enviando = true;
  botaoEnviar.disabled = true;
  botaoEnviar.textContent = "Enviando…";
  mostrarAviso("");

  const empresa = dados.get("empresa");
  const texto =
    `Olá, RGRTEC! Meu nome é ${dados.get("nome")}.\n` +
    `Contato: ${dados.get("contato")}\n` +
    `Preciso de: ${dados.get("projeto")}\n` +
    (empresa ? `Empresa ou ramo: ${empresa}\n` : "") +
    `\n${dados.get("mensagem")}`;
  const link = linkWhatsApp(texto);

  // O e-mail começa antes e o WhatsApp abre dentro do clique, senão o navegador bloqueia a janela.
  const email = CHAVE_EMAIL ? enviarPorEmail(dados) : Promise.resolve(false);
  const janela = window.open(link, "_blank");
  if (janela) janela.opener = null;
  const reabrir = janela ? "" : link;

  try {
    const porEmail = (await email) !== false;
    mostrarAviso(
      porEmail
        ? "Mensagem enviada por e-mail. Se o WhatsApp abriu, confirme o envio por lá."
        : "Abrimos o WhatsApp. Confirme o envio por lá.",
      false,
      reabrir
    );
    formulario.reset();
  } catch {
    mostrarAviso("Não conseguimos enviar por e-mail. Confirme o envio pelo WhatsApp.", true, link);
  }

  enviando = false;
  botaoEnviar.disabled = false;
  botaoEnviar.textContent = "Enviar mensagem";
});

document.querySelector("#ano").textContent = new Date().getFullYear();
