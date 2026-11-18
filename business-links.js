// Configure os destinos oficiais da loja aqui.
// Instagram: URL completa do perfil (ex.: https://www.instagram.com/seuperfil/)
// WhatsApp: somente números, com DDI e DDD (ex.: 5511999999999)
window.BUSINESS_CONTACTS = {
    instagram: "https://www.instagram.com/_reall.santos7/",
    whatsapp: "5589994051826",
};

document.querySelectorAll('[data-business-contact="instagram"]').forEach((link) => {
    const profileUrl = window.BUSINESS_CONTACTS.instagram.trim();
    if (profileUrl) {
        link.href = profileUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    } else {
        link.href = "#";
        link.title = "Configure o perfil oficial no arquivo business-links.js";
        link.setAttribute("aria-disabled", "true");
        link.addEventListener("click", (event) => event.preventDefault());
    }
});

document.querySelectorAll('[data-business-contact="whatsapp"]').forEach((link) => {
    const number = window.BUSINESS_CONTACTS.whatsapp.replace(/\D/g, "");
    if (number) {
        link.href = `https://wa.me/${number}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    } else {
        link.href = "#";
        link.title = "Configure o WhatsApp oficial no arquivo business-links.js";
        link.setAttribute("aria-disabled", "true");
        link.addEventListener("click", (event) => event.preventDefault());
    }
});

document.querySelectorAll("[data-service-message]").forEach((link) => {
    const number = window.BUSINESS_CONTACTS.whatsapp.replace(/\D/g, "");
    if (number) {
        link.href = `https://wa.me/${number}?text=${encodeURIComponent(link.dataset.serviceMessage)}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    } else {
        link.href = "#";
        link.title = "Configure o WhatsApp oficial no arquivo business-links.js";
        link.setAttribute("aria-disabled", "true");
        link.addEventListener("click", (event) => event.preventDefault());
    }
});
