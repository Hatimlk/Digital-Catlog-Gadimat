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
const detailPage = find(".detail-page");
const catalogTitle = document.title;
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

const brandIntros = {
  AGT: {
    title: "AGT – L’élégance des lignes",
    description: "Sublimez vos espaces avec les profilés décoratifs AGT. Entre courbes raffinées, textures authentiques et finitions contemporaines, donnez du caractère à vos murs et à vos projets d’agencement intérieur.",
  },
  GIZIR: {
    title: "GIZIR – Le design sous toutes ses formes",
    description: "Explorez de nouvelles possibilités d’aménagement avec les profilés décoratifs GIZIR. Une diversité de formes, de décors bois et de finitions modernes pour créer des espaces uniques, élégants et chaleureux.",
  },
};

function selectProduct(index) {
  current = (index + products.length) % products.length;
  const p = products[current];
  Array.from(list.children).forEach((card, i) => markSelected(card, i === current));

  find(".product-preview__hero-image").src = p.application;
  find(".preview-badge").textContent = p.brand;
  const swatch = find(".product-preview__color-dot");
  swatch.src = p.photo;
  swatch.alt = swatch.title = "Couleur du profilé " + p.name;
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
  find("#selected-brand").textContent = brandIntros[brand].title;
  find("#type-description").textContent = brandIntros[brand].description;
  const image = find(".type-showcase__image");
  image.src = `Assets/${brand}-Profile.jpeg`;
  image.alt = "Profilés décoratifs " + brand;
  for (const button of brands) {
    markSelected(button, button.dataset.brand === brand);
  }
  const logo = find(".brand-card.is-active img");
  find(".product-preview__brand-logo").src = logo.src;
  find(".product-preview__brand-logo").alt = brand;
  products = profiles[brand].map(folder => parseProduct(brand, folder));
  list.replaceChildren(...products.map(productCard));
  selectProduct(0);
}

for (const button of brands) {
  button.onclick = () => selectBrand(button.dataset.brand);
}
find(".product-preview__nav:first-child").onclick = () => selectProduct(current - 1);
find(".product-preview__nav:last-child").onclick = () => selectProduct(current + 1);
function renderRoute() {
  const [, brand, code] = location.hash.match(/^#produit\/(AGT|GIZIR)\/([A-Z0-9]+)$/) || [];
  const index = brand ? profiles[brand].findIndex(folder => parseProduct(brand, folder).code === code) : -1;
  const wasOpen = !detailPage.hidden;
  detailPage.hidden = index < 0;
  find("#catalog").hidden = !detailPage.hidden;
  if (detailPage.hidden) {
    document.title = catalogTitle;
    if (wasOpen) {
      find("#detail").focus({ preventScroll: true });
      find(".product-preview").scrollIntoView({ block: "center", behavior: "instant" });
    }
    return;
  }
  if (products[current].brand !== brand) selectBrand(brand);
  selectProduct(index);
  const p = products[current];
  document.title = `${p.brand} – ${p.title} | Gadimat`;
  find(".detail-page .section-tag").textContent = p.brand + " / Profile";
  find("#product-title").textContent = p.title;
  find(".detail-page__text").textContent = p.name;
  find("#detail-code").textContent = p.code;
  find("#detail-model").textContent = p.model;
  find("#detail-brand").textContent = p.brand;
  find("#product-photo").src = p.photo;
  find("#product-photo").alt = "Profilé " + p.model + " " + p.name;
  find("#application").src = p.application;
  find("#application").alt = p.name + " en situation";
  find(".detail-page__back").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
}

find("#detail").onclick = () => {
  const p = products[current];
  history.pushState({ fromCatalog: true }, "", `#produit/${p.brand}/${p.code}`);
  renderRoute();
};
find(".detail-page__back").onclick = () => {
  if (history.state?.fromCatalog) return history.back();
  history.replaceState(null, "", location.pathname + location.search);
  renderRoute();
};
window.addEventListener("hashchange", renderRoute);
const printCatalog = find("#print-catalog");
function preparePrint() {
  const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const summary = `${products[0].brand} - Profile — ${products.length} produit(s)`;
  printCatalog.replaceChildren();
  let page;
  products.forEach((product, index) => {
    if (index % 3 === 0) {
      page = document.createElement("section");
      page.className = "print-page";
      const header = find("#print-header").content.cloneNode(true);
      header.querySelector("time").textContent = date;
      header.querySelector("time + span").textContent = summary;
      page.append(header);
      printCatalog.append(page);
    }
    const card = document.createElement("article");
    card.className = "print-product";
    const title = document.createElement("h3");
    title.textContent = product.model + " · " + product.title;
    const photos = document.createElement("div");
    for (const src of [product.photo, product.application]) {
      const image = new Image();
      image.src = src;
      photos.append(image);
    }
    card.append(title, photos);
    page.append(card);
  });
}
window.addEventListener("beforeprint", () => {
  if (!printCatalog.childElementCount) preparePrint();
});
window.addEventListener("afterprint", () => printCatalog.replaceChildren());
find("#export").onclick = async event => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    preparePrint();
    await Promise.all(Array.from(printCatalog.querySelectorAll("img"), image => image.decode()));
    window.print();
  } catch {
    printCatalog.replaceChildren();
    alert("Une image du catalogue n’a pas pu être chargée. Veuillez réessayer.");
  } finally {
    button.disabled = false;
  }
};
selectBrand("AGT");
renderRoute();
