const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");
const menuBtnIcon = menuBtn?.querySelector("i");

menuBtn?.addEventListener("click", () => {
    navLinks.classList.toggle ("open");

    const isOpen = navLinks.classList.contains("open");
    menuBtnIcon.setAttribute(
        "class",
        isOpen ? "ri-close-line" : "ri-menu-3-line"
    );
});

navLinks?.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtnIcon.setAttribute("class", "ri-menu-3-line");
});

const products = {
    picanha: { name: "Picanha", price: 54, image: "picanha-grill.png" },
    alcatra: { name: "Alcatra", price: 45, image: "alcatra.png" },
    contrafile: { name: "Contra-filé", price: 50, image: "contrafile.png" },
    tabua: { name: "Tábua Suprema da Brasa", price: 45, image: "picanhamolhos.jpg" },
    combo: { name: "Combo Espetinho Supremo", price: 55, image: "picanha_completo-removebg-preview.png" },
    festival: { name: "Festival de Picanha na Chapa", price: 49.99, image: "2.png" },
};
const cartStorageKey = "the-beef-house-cart";
let cart = {};
try {
    const savedCart = JSON.parse(localStorage.getItem(cartStorageKey) || "{}");
    if (savedCart && typeof savedCart === "object") {
        cart = Object.fromEntries(Object.entries(savedCart).filter(([id, qty]) => products[id] && Number.isInteger(qty) && qty > 0));
    }
} catch { cart = {}; }

const cartDialog = document.getElementById("cart-dialog");
const orderDialog = document.getElementById("order-dialog");
const cartCount = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function saveCart() {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
}

function renderCart() {
    const entries = Object.entries(cart);
    const count = entries.reduce((sum, [, qty]) => sum + qty, 0);
    const total = entries.reduce((sum, [id, qty]) => sum + products[id].price * qty, 0);
    cartCount.textContent = count;
    cartCount.hidden = count === 0;
    cartItems.replaceChildren();
    document.getElementById("cart-empty").hidden = count > 0;
    document.getElementById("cart-summary").hidden = count === 0;

    entries.forEach(([id, qty]) => {
        const product = products[id];
        const row = document.createElement("article");
        row.className = "cart-item";
        row.innerHTML = `<img src="${product.image}" alt=""><div class="cart-item-info"><h3></h3><span class="cart-item-price"></span><div class="quantity-control"><button type="button" data-action="decrease" aria-label="Diminuir quantidade">−</button><span>${qty}</span><button type="button" data-action="increase" aria-label="Aumentar quantidade">+</button></div></div><button class="remove-item" type="button" data-action="remove" aria-label="Remover produto"><i class="ri-delete-bin-line" aria-hidden="true"></i></button>`;
        row.querySelector("h3").textContent = product.name;
        row.querySelector(".cart-item-price").textContent = money.format(product.price * qty);
        row.querySelector('[data-action="increase"]').dataset.productId = id;
        row.querySelector('[data-action="decrease"]').dataset.productId = id;
        row.querySelector('[data-action="remove"]').dataset.productId = id;
        cartItems.append(row);
    });
    document.getElementById("cart-subtotal").textContent = money.format(total);
    document.getElementById("cart-total").textContent = money.format(total);
    saveCart();
}

document.querySelectorAll(".add-to-cart").forEach((button) => button.addEventListener("click", () => {
    const id = button.dataset.productId;
    if (!products[id]) return;
    cart[id] = (cart[id] || 0) + 1;
    renderCart();
    button.textContent = "Adicionado!";
    window.setTimeout(() => { button.textContent = "Adicionar à sacola"; }, 1200);
}));

document.getElementById("cart-toggle").addEventListener("click", () => cartDialog.showModal());
document.querySelector("[data-close-cart]").addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => { if (event.target === cartDialog) cartDialog.close(); });
cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const { productId, action } = button.dataset;
    if (action === "remove" || (action === "decrease" && cart[productId] === 1)) delete cart[productId];
    else if (action === "decrease") cart[productId] -= 1;
    else if (action === "increase") cart[productId] += 1;
    renderCart();
});

document.getElementById("checkout-btn").addEventListener("click", () => {
    const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
    if (!count) return;
    if (!window.db?.ready) { alert(window.db?.message || "Supabase ainda não está configurado."); return; }
    window.db.client.auth.getUser().then(async ({ data: { user } }) => {
        if (!user) { window.location.href = "login.html?next=index.html"; return; }
        const items = Object.entries(cart).map(([id, qty]) => ({ id, qty }));
        const { data, error } = await window.db.client.rpc("place_order", { p_items: items });
        if (error) { alert(`Não foi possível registrar o pedido: ${error.message}`); return; }
        const order = data[0];
        document.getElementById("order-message").textContent = `Seu pedido #${order.order_id} foi registrado com ${count} ${count === 1 ? "item" : "itens"}, no total de ${money.format(order.order_total)}.`;
        cart = {};
        renderCart();
        cartDialog.close();
        orderDialog.showModal();
    });
});
document.querySelector("[data-close-order]").addEventListener("click", () => orderDialog.close());
orderDialog.addEventListener("click", (event) => { if (event.target === orderDialog) orderDialog.close(); });
renderCart();

const feedbackForm = document.getElementById("feedback-form");
feedbackForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!feedbackForm.reportValidity()) return;
    const status = document.getElementById("feedback-status");
    if (!window.db?.ready) {
        status.textContent = "O envio de avaliações ainda não está disponível. Tente novamente mais tarde.";
        return;
    }

    const formData = new FormData(feedbackForm);
    const rating = Number(formData.get("rating"));
    const message = String(formData.get("message") || "").trim();
    const submitButton = feedbackForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    status.textContent = "Enviando sua avaliação...";
    try {
        const { error } = await window.db.client.from("site_feedback").insert({ rating, message });
        if (error) throw error;
        status.textContent = "Obrigado! Sua avaliação foi enviada.";
        feedbackForm.reset();
    } catch {
        status.textContent = "Não foi possível enviar agora. Tente novamente mais tarde.";
    } finally {
        submitButton.disabled = false;
    }
});

const newsletterForm = document.getElementById("newsletter-form");
newsletterForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!newsletterForm.reportValidity()) return;

    const email = new FormData(newsletterForm).get("email").trim().toLowerCase();
    const feedback = document.getElementById("newsletter-feedback");
    if (!window.db?.ready) { feedback.textContent = window.db?.message || "Supabase ainda não está configurado."; return; }
    window.db.client.from("newsletter_subscribers").insert({ email }).then(({ error }) => {
        if (error?.code === "23505") feedback.textContent = "Este e-mail já está cadastrado.";
        else if (error) feedback.textContent = `Não foi possível registrar: ${error.message}`;
        else { feedback.textContent = "Inscrição registrada. Obrigado por acompanhar o The Beef House!"; newsletterForm.reset(); }
    });
    /*
    try {
        const savedEmails = JSON.parse(localStorage.getItem("the-beef-house-newsletter") || "[]");
        const subscribers = Array.isArray(savedEmails) ? savedEmails : [];
        if (subscribers.includes(email)) {
            feedback.textContent = "Este e-mail já está cadastrado neste navegador.";
            return;
        }
        subscribers.push(email);
        localStorage.setItem("the-beef-house-newsletter", JSON.stringify(subscribers));
        feedback.textContent = "Inscrição registrada neste navegador. Obrigado por acompanhar o The Beef House!";
        newsletterForm.reset();
    } catch {
        feedback.textContent = "Não foi possível registrar sua inscrição neste navegador.";
    }
    */
});

const scrollRevealOpition = {
    distance: "50px",
    origin: "bottom",
    duration: 1000,
};

if (typeof scrollReveal === "function") {
scrollReveal().reveal(".header__image img", {
    duration:1000,
});
scrollReveal().reveal("header__content h1", {
    ...scrollRevealOpition,
    delay: 500,
});

scrollReveal().reveal("header__content .section__description", {
    ...scrollRevealOpition,
    delay: 500,
});
scrollReveal().reveal("header__btn" , {
    ...scrollRevealOpition,
    delay: 1500,
});
scrollReveal().reveal("header__content .socials", {
    ...scrollRevealOpition,
    delay: 2000,
});

scrollReveal().reveal(".popular__card", {
    ...scrollRevealOpition,
    interval: 500,
});

scrollReveal().reveal(".discover__card img", {
    ...scrollRevealOpition,
    origin:"left",
});
scrollReveal().reveal(".discover__card:nth-child(2) img", {
    ...scrollRevealOpition,
    origin:"right",
});
scrollReveal().reveal(".discover__cardcontent h4", {
    ...scrollRevealOpition,
    delay:500,
});
scrollReveal().reveal(".discover__card__content .section__description", {
    ...scrollRevealOpition,
    delay:1000,
});
scrollReveal().reveal(".discover__card__content h3", {
    ...scrollRevealOpition,
    delay:1500,
});
scrollReveal().reveal(".discover__card__btn", {
    ...scrollRevealOpition,
    delay:2000,
});
scrollReveal().reveal(".banner__content .section__header", {
    ...scrollRevealOpition,
});
scrollReveal().reveal(".banner__content .section__description", {
    ...scrollRevealOpition,
    delay:500,
});
scrollReveal().reveal(".banner__card", {
    ...scrollRevealOpition,
    delay: 1000,
    interval: 500,
});

scrollReveal().reveal(".subscribe__content .section__header", {
    ...scrollRevealOpition,
});
scrollReveal().reveal(".subscribe__content .section__description", {
    ...scrollRevealOpition,
    delay:500,
});
scrollReveal().reveal(".subscribe__content form", {
    ...scrollRevealOpition,
    delay:1000,
});
}
