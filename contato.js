const WHATSAPP_NUMBER = window.BUSINESS_CONTACTS?.whatsapp || "";
const whatsappLink = document.getElementById("whatsapp-link");
const contactForm = document.getElementById("contact-form");
const feedback = document.getElementById("contact-feedback");

function whatsappUrl(message) {
    const recipient = WHATSAPP_NUMBER ? `/${WHATSAPP_NUMBER}` : "/";
    return `https://wa.me${recipient}?text=${encodeURIComponent(message)}`;
}

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const data = new FormData(contactForm);
    const message = [
        "Olá, The Beef House! Gostaria de entrar em contato.",
        `Nome: ${data.get("name")}`,
        `E-mail: ${data.get("email")}`,
        `Telefone: ${data.get("phone")}`,
        `Mensagem: ${data.get("message")}`,
    ].join("\n");

    if (!WHATSAPP_NUMBER) {
        feedback.textContent = "O WhatsApp da loja ainda não foi configurado. Informe o número oficial em business-links.js.";
        return;
    }

    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
    feedback.textContent = WHATSAPP_NUMBER
        ? "Sua mensagem foi preparada no WhatsApp. Revise e toque em enviar para concluir."
        : "Sua mensagem foi preparada. Selecione o contato do restaurante no WhatsApp; o número oficial ainda precisa ser configurado.";
});
