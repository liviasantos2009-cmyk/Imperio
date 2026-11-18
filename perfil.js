const PROFILE_KEY = "the-beef-house-customer-profile";
const profileForm = document.getElementById("profile-form");
const profileHeading = document.getElementById("profile-name-heading");
const avatar = document.getElementById("profile-avatar");
const feedback = document.getElementById("profile-feedback");

function updateProfileHeader(name) {
    const cleanName = name.trim();
    profileHeading.textContent = cleanName ? `Olá, ${cleanName.split(/\s+/)[0]}!` : "Olá! 👋";
    const initials = cleanName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toLocaleUpperCase("pt-BR")).join("");
    avatar.textContent = initials || "TH";
}

try {
    const savedProfile = JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}");
    for (const field of profileForm.elements) {
        if (field.name && typeof savedProfile[field.name] === "string") field.value = savedProfile[field.name];
    }
    updateProfileHeader(savedProfile.name || "");
} catch {
    updateProfileHeader("");
}

profileForm.addEventListener("input", (event) => {
    if (event.target.name === "name") updateProfileHeader(event.target.value);
    feedback.textContent = "";
});

profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!profileForm.reportValidity()) return;
    const profile = Object.fromEntries(new FormData(profileForm).entries());
    try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        updateProfileHeader(profile.name);
        feedback.textContent = "Perfil salvo com sucesso.";
    } catch {
        feedback.textContent = "Não foi possível salvar neste navegador. Verifique as configurações de armazenamento.";
    }
});
