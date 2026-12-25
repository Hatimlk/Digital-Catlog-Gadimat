const profiles = { AGT: [], GIZIR: [] };
const brands = document.querySelectorAll("[data-brand]");
const find = selector => document.querySelector(selector);
const list = find(".product-list");
const detailPage = find(".detail-page");
const catalogTitle = document.title;
let products = [];
let current = 0;
let loading = true;
let loadFailed = false;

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
  products = profiles[brand];
  current = 0;
  const empty = products.length === 0;
  find(".products-layout").hidden = empty;
  find("#export").disabled = empty;
  const status = find("#catalog-status");
  status.hidden = !empty;
  status.textContent = loading ? "Chargement des profilés…" : loadFailed
    ? "Impossible de charger les profilés. Actualisez la page pour réessayer."
    : "Aucun profilé disponible pour cette marque.";
  list.replaceChildren(...products.map(productCard));
  if (!empty) selectProduct(0);
}

for (const button of brands) {
  button.onclick = () => selectBrand(button.dataset.brand);
}
find(".product-preview__nav:first-child").onclick = () => selectProduct(current - 1);
find(".product-preview__nav:last-child").onclick = () => selectProduct(current + 1);
function renderRoute() {
  const [, brand, code] = location.hash.match(/^#produit\/(AGT|GIZIR)\/([^/]+)$/) || [];
  const index = brand ? profiles[brand].findIndex(p => encodeURIComponent(p.code) === code) : -1;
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
  if (products[current]?.brand !== brand) selectBrand(brand);
  selectProduct(index);
  const p = products[current];
  document.title = `${p.brand} – ${p.title} | Gadimat`;
  find(".detail-page .section-tag").textContent = p.brand + " / Profile";
  find("#product-title").textContent = p.title;
  find(".detail-page__text").textContent = p.name;
  find("#detail-code").textContent = p.code;
  find("#detail-model").textContent = p.model;
  find("#detail-brand").textContent = p.brand;
  find("#detail-thickness").textContent = p.thickness || "";
  find("#detail-thickness").parentElement.hidden = !p.thickness;
  find("#product-photo").src = p.photo;
  find("#product-photo").alt = "Profilé " + p.model + " " + p.name;
  find("#application").src = p.application;
  find("#application").alt = p.name + " en situation";
  find(".detail-page__back").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
}

find("#detail").onclick = () => {
  const p = products[current];
  history.pushState({ fromCatalog: true }, "", `#produit/${p.brand}/${encodeURIComponent(p.code)}`);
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
  if (!products.length) return;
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
async function loadProfiles() {
  try {
    const url = new URL("/rest/v1/products", SUPABASE_URL);
    url.search = new URLSearchParams({
      select: "brand,code,label,finition,epaisseur,surface_image_url,preview_image_url",
      type: "eq.PROFILE", brand: "in.(AGT,GIZIR)", is_hidden: "not.is.true", order: "code.asc",
    });
    const response = await fetch(url, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SUPABASE_ANON_KEY },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Supabase HTTP " + response.status);
    for (const row of await response.json()) {
      if (!Object.hasOwn(profiles, row.brand) || !row.code || !row.label) continue;
      profiles[row.brand].push({
        brand: row.brand, code: row.code, name: row.label, model: row.finition || "—",
        thickness: row.epaisseur, title: row.code + " - " + row.label.toUpperCase(),
        photo: row.surface_image_url, application: row.preview_image_url || row.surface_image_url,
      });
    }
    for (const items of Object.values(profiles)) {
      items.sort((a, b) => a.brand === "AGT"
        ? a.model.localeCompare(b.model, "fr", { numeric: true })
        : a.code.localeCompare(b.code, "fr", { numeric: true }));
    }
  } catch (error) {
    console.error("Chargement des profilés", error);
    loadFailed = true;
  }
  loading = false;
  selectBrand(find(".brand-card.is-active").dataset.brand);
  renderRoute();
}

selectBrand("AGT");
loadProfiles();
