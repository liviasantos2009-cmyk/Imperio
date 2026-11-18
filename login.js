const form = document.getElementById("auth-form");
const feedback = document.getElementById("auth-feedback");
const nextPage = new URLSearchParams(location.search).get("next");
const destination = nextPage && /^[a-z0-9_-]+\.html$/i.test(nextPage) ? nextPage : "perfil.html";

form.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    event.preventDefault();
    if (!window.db?.ready) { feedback.textContent = window.db?.message || "Supabase ainda não está configurado."; return; }
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const name = form.elements.name.value.trim();
    const action = button.dataset.action;
    if (!email || (action !== "reset" && !password)) { feedback.textContent = "Preencha e-mail e senha."; return; }
    button.disabled = true;
    try {
        let result;
        if (action === "login") result = await window.db.client.auth.signInWithPassword({ email, password });
        else if (action === "signup") result = await window.db.client.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: new URL(destination, location.href).href } });
        else result = await window.db.client.auth.resetPasswordForEmail(email, { redirectTo: new URL("login.html", location.href).href });
        if (result.error) throw result.error;
        if (action === "login") location.href = destination;
        else if (action === "signup") feedback.textContent = result.data.session ? "Conta criada. Você já pode continuar." : "Conta criada. Confira seu e-mail para confirmar o cadastro.";
        else feedback.textContent = "Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.";
    } catch (error) {
        feedback.textContent = `Não foi possível concluir: ${error.message}`;
    } finally { button.disabled = false; }
});
