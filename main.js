const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");
const menuBtnIcon = menuBtn.querySelector ("i");

menuBtn.addEventListener("click", (e) => {
    navLinks.classList.toggle ("open");

    const isOpen = navLinks.classList.contains("open");
    menuBtnIcon.setAttribute(
        "class",
        isOpen ? "ri-close-line" : "ri-menu-3-line"
    );
});

navLinks.addEventListener("click", (e) => {
    navLinks.classList.remove("open");
    menuBtnIcon.setAttribute("class", "ri-menu-3-line");
});

const scrollRevealOpition = {
    distance: "50px",
    origin: "bottom",
    duration: 1000,
};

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
