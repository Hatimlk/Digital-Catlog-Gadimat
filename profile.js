const profiles = {
  AGT: [
    "LB-2050_726_Soft_Touch_Storm_Gray",
    "LB-2200-Y_3041_Peru_Oak",
    "LB-3771_248_Teak",
    "LB-3783_728_Stone_Grey",
    "LB-5014_3037_Texas_Oak",
  ],
  GIZIR: [
    "1070_Light_Walnut_WP13",
    "1080_Dark_Walnut_WP05",
    "2060_New_Oak_WP01",
    "7080_Tobacco_WP18",
    "S028_Light_Grey_WP07",
    "S034_Winter_Grey_WP02",
    "S036_Dark_Grey_WP02",
    "S038_Dust_Grey_WP02",
  ],
};

const brands = document.querySelectorAll("[data-brand]");
const find = selector => document.querySelector(selector);
const list = find(".product-list");
const types = find(".type-switch");
const dialog = find("dialog");
let products = [];
let current = 0;

function parseProduct(brand, folder) {
  const parts = folder.split("_");
  const model = brand === "AGT" ? parts.shift() : parts.pop();
  const code = parts.shift();
  const name = parts.join(" ");
  const path = `Assets/${brand}_Profile/${folder}/${brand}_${folder}_`;
  return {
    brand, model, code, name,
    title: `${code} - ${name.toUpperCase()}`,
    photo: path + "Produit_HD.png",
    application: path + "Application_HD.png",
  };
}

function markSelected(button, active) {
  button.classList.toggle("is-active", active);
  button.setAttribute("aria-pressed", String(active));
}

function selectProduct(index) {
  current = (index + products.length) % products.length;
  const p = products[current];
  const variants = products.filter(item => item.model === p.model);
  Array.from(list.children).forEach((card, i) => markSelected(card, i === current));
  for (const tab of types.children) markSelected(tab, tab.textContent === p.model);

  find("#model").textContent = p.model;
  find(".type-showcase__size").textContent = p.brand + " · " + p.name;
  find("#type-description").textContent = variants.length === 1
    ? "Décor disponible pour ce profilé"
    : "Décors disponibles pour ce profilé";
  find(".feature-list").replaceChildren(...variants.map(item => {
    const li = document.createElement("li");
    li.textContent = item.code + " — " + item.name;
    return li;
  }));
  find(".type-showcase__image").src = p.application;
  find(".type-showcase__image").alt = p.name + " en situation";
  find(".product-preview__hero-image").src = p.application;
  find(".preview-badge").textContent = p.model;
  find(".product-preview__reference").textContent = p.code;
  find("#preview-title").textContent = p.title;
  find("#preview-model").textContent = p.model;
  find("#preview-code").textContent = p.code;
  find(".product-preview__counter").textContent = `${current + 1} / ${products.length}`;
}

function productCard(p, index) {
  const card = find("#card").content.firstElementChild.cloneNode(true);
  card.querySelector(".product-card__brand").textContent = p.brand;
  card.querySelector(".product-card__type").textContent = p.model;
  card.querySelector("h3").textContent = p.title;
  card.querySelector(".product-card__thumb").src = p.photo;
  card.querySelector(".print-photo").src = p.application;
  card.querySelector(".product-card__code").textContent = p.code;
  card.onclick = () => {
    selectProduct(index);
    if (matchMedia("(max-width: 1080px)").matches) {
      find(".product-preview").scrollIntoView({block: "center"});
    }
  };
  return card;
}

function selectBrand(brand) {
  for (const button of brands) {
    markSelected(button, button.dataset.brand === brand);
  }
  const logo = find(".brand-card.is-active img");
  find(".product-preview__brand-logo").src = logo.src;
  find(".product-preview__brand-logo").alt = brand;
  products = profiles[brand].map(folder => parseProduct(brand, folder));
  const models = [...new Set(products.map(p => p.model))];
  types.replaceChildren(...models.map(model => {
    const button = document.createElement("button");
    button.className = "type-pill";
    button.textContent = model;
    button.onclick = () => selectProduct(products.findIndex(p => p.model === model));
    return button;
  }));
  list.replaceChildren(...products.map(productCard));
  selectProduct(0);
}

for (const button of brands) {
  button.onclick = () => selectBrand(button.dataset.brand);
}
find(".product-preview__nav:first-child").onclick = () => selectProduct(current - 1);
find(".product-preview__nav:last-child").onclick = () => selectProduct(current + 1);
find("#detail").onclick = () => {
  const p = products[current];
  find("#product-title").textContent = `${p.brand} ${p.model} · ${p.title}`;
  find("#product-photo").src = p.photo;
  find("#application").src = p.application;
  dialog.showModal();
  dialog.scrollTop = 0;
};
find("#export").onclick = async () => {
  await Promise.all(Array.from(list.querySelectorAll("img"), image => image.decode()));
  window.print();
};
selectBrand("AGT");
