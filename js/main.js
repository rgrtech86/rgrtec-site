// Número do WhatsApp: apenas números, com código do país e DDD.
const WHATSAPP = "5511963553111";

// Chave do Web3Forms: entrega o formulário também por e-mail, sem mostrar o
// endereço no site. É uma chave pública. Vazia = envia só pelo WhatsApp.
const CHAVE_EMAIL = "5e22c02c-d8e7-4777-bce8-6b63e1ebcc9e";

// No computador abre direto o WhatsApp Web; no celular, o aplicativo.
const celular = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

function linkWhatsApp(texto) {
  const mensagem = encodeURIComponent(texto);
  return celular
    ? `https://wa.me/${WHATSAPP}?text=${mensagem}`
    : `https://web.whatsapp.com/send?phone=${WHATSAPP}&text=${mensagem}`;
}

document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
  link.href = linkWhatsApp(new URL(link.href).searchParams.get("text") || "");
});

const botaoMenu = document.querySelector(".menu-botao");
const menu = document.querySelector("#menu");

botaoMenu.addEventListener("click", () => {
  const aberto = menu.classList.toggle("aberto");
  botaoMenu.setAttribute("aria-expanded", String(aberto));
});

menu.addEventListener("click", (evento) => {
  if (evento.target.closest("a")) {
    menu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
  }
});

async function enviarPorEmail(dados) {
  const contato = dados.get("contato");
  const resposta = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: CHAVE_EMAIL,
      subject: "Contato pelo site da RGRTEC",
      email: contato.includes("@") ? contato : undefined,
      Nome: dados.get("nome"),
      Contato: contato,
      Setor: dados.get("setor"),
      Mensagem: dados.get("mensagem"),
    }),
  });
  if (!(await resposta.json()).success) throw new Error("envio recusado");
}

document.querySelector("#formulario").addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const dados = new FormData(evento.target);
  if (dados.get("botcheck")) return; // campo invisível: só robôs marcam

  const aviso = document.querySelector("#aviso");
  const texto =
    `Olá, RGRTEC! Meu nome é ${dados.get("nome")}.\n` +
    `Contato: ${dados.get("contato")}\n` +
    `Setor: ${dados.get("setor")}\n\n` +
    dados.get("mensagem");

  // O WhatsApp abre primeiro: depois de uma espera o navegador bloquearia a janela.
  window.open(linkWhatsApp(texto), "_blank", "noopener");
  aviso.textContent = "Abrimos o WhatsApp. Confirme o envio por lá.";

  if (!CHAVE_EMAIL) return;
  try {
    await enviarPorEmail(dados);
    aviso.textContent = "Recebemos sua mensagem por e-mail. Confirme também o envio no WhatsApp.";
  } catch {
    aviso.textContent = "O envio por e-mail falhou. Confirme o envio no WhatsApp.";
  }
});

document.querySelector("#ano").textContent = new Date().getFullYear();
