// Preencha com os contatos da empresa.
// E-mail: escreva o endereço entre as aspas; o link e o botão aparecem sozinhos.
// WhatsApp: apenas números, com código do país e DDD (ex.: "5511999999999").
const CONTATO = {
  whatsapp: "5511963553111",
  email: "rgrtec@gmail.com",
};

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

document.querySelector("#formulario").addEventListener("submit", (evento) => {
  evento.preventDefault();

  const dados = new FormData(evento.target);
  const aviso = document.querySelector("#aviso");
  const texto =
    `Olá, RGRTEC! Meu nome é ${dados.get("nome")}.\n` +
    `Setor: ${dados.get("setor")}\n\n` +
    dados.get("mensagem");

  if (evento.submitter?.value === "email") {
    const assunto = encodeURIComponent("Contato pelo site");
    window.location.href = `mailto:${CONTATO.email}?subject=${assunto}&body=${encodeURIComponent(texto)}`;
    aviso.textContent = `Abrindo seu programa de e-mail. Se nada abrir, escreva para ${CONTATO.email}.`;
  } else {
    window.open(`https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
    aviso.textContent = "Abrimos o WhatsApp. Confirme o envio por lá.";
  }
});

if (CONTATO.email) {
  const item = document.querySelector("#contato-email");
  const link = item.querySelector("a");
  link.href = `mailto:${CONTATO.email}`;
  link.textContent = CONTATO.email;
  item.hidden = false;
  document.querySelector("#botao-email").hidden = false;
}

document.querySelector("#ano").textContent = new Date().getFullYear();
