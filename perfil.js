const profileForm = document.getElementById("profile-form");
const profileHeading = document.getElementById("profile-name-heading");
const avatar = document.getElementById("profile-avatar");
const feedback = document.getElementById("profile-feedback");

function updateProfileHeader(name) {
    const cleanName = name.trim();
    profileHeading.textContent = cleanName ? `Olá, ${cleanName.split(/\s+/)[0]}!` : "Olá! 👋";
    avatar.textContent = cleanName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toLocaleUpperCase("pt-BR")).join("") || "TH";
}

async function loadProfile() {
    if (!window.db?.ready) { feedback.textContent = window.db?.message || "Supabase ainda não está configurado."; return; }
    const { data: { user } } = await window.db.client.auth.getUser();
    if (!user) { window.location.href = "login.html?next=perfil.html"; return; }
    profileForm.elements.email.value = user.email || "";
    const { data, error } = await window.db.client.from("profiles").select("name,phone,address").eq("id", user.id).maybeSingle();
    if (error) { feedback.textContent = `Não foi possível carregar o perfil: ${error.message}`; return; }
    if (data) for (const key of ["name", "phone", "address"]) profileForm.elements[key].value = data[key] || "";
    updateProfileHeader(data?.name || "");
}

profileForm.addEventListener("input", (event) => {
    if (event.target.name === "name") updateProfileHeader(event.target.value);
    feedback.textContent = "";
});

profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!profileForm.reportValidity()) return;
    if (!window.db?.ready) { feedback.textContent = window.db?.message || "Supabase ainda não está configurado."; return; }
    const { data: { user } } = await window.db.client.auth.getUser();
    if (!user) { window.location.href = "login.html?next=perfil.html"; return; }
    const profile = Object.fromEntries(new FormData(profileForm).entries());
    const { error } = await window.db.client.from("profiles").upsert({ id: user.id, name: profile.name, phone: profile.phone || "", address: profile.address || "", updated_at: new Date().toISOString() });
    feedback.textContent = error ? `Não foi possível salvar: ${error.message}` : "Perfil sincronizado com sucesso.";
    if (!error) updateProfileHeader(profile.name);
});

loadProfile();
