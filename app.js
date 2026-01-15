// Recetario — app.js (modo oscuro + i18n + búsqueda ES/EN)
const state = { query: "", meals: [], favorites: [], sort: "az", favsOnly: false };

const el = {
  inpQuery: document.getElementById("inpQuery"),
  btnSearch: document.getElementById("btnSearch"),
  selSort: document.getElementById("selSort"),
  chkFavsOnly: document.getElementById("chkFavsOnly"),
  grid: document.getElementById("grid"),
  empty: document.getElementById("empty"),
  loading: document.getElementById("loading"),
  favList: document.getElementById("favList"),
  btnClearFavs: document.getElementById("btnClearFavs"),
};

const LS = { FAVS: "mealFavs", LAST: "mealLastQuery" };

/* ---------- I18N mínimo para etiquetas ---------- */
const I18N = {
  category: {
    Beef: "Carne de res",
    Chicken: "Pollo",
    Dessert: "Postre",
    Pasta: "Pasta",
    Pork: "Cerdo",
    Seafood: "Mariscos",
    Breakfast: "Desayuno",
    Vegetarian: "Vegetariano",
    Vegan: "Vegano",
    Miscellaneous: "Varios",
  },
  area: {
    American: "Estadounidense",
    British: "Británica",
    Canadian: "Canadiense",
    Chinese: "China",
    Croatian: "Croata",
    Dutch: "Neerlandesa",
    Egyptian: "Egipcia",
    Filipino: "Filipina",
    French: "Francesa",
    Greek: "Griega",
    Indian: "India",
    Irish: "Irlandesa",
    Italian: "Italiana",
    Jamaican: "Jamaiquina",
    Japanese: "Japonesa",
    Kenyan: "Kenia",
    Malaysian: "Malasia",
    Mexican: "Mexicana",
    Moroccan: "Marroquí",
    Russian: "Rusa",
    Spanish: "Española",
    Thai: "Tailandesa",
    Tunisian: "Tunecina",
    Turkish: "Turca",
    Vietnamese: "Vietnamita",
  },
};
const tCat = (v) => I18N.category[v] || v || "";
const tArea = (v) => I18N.area[v] || v || "";

/* =========================================================
   BÚSQUEDA EN ESPAÑOL — TRADUCCIÓN LIGERA
   ========================================================= */
const ES_EN = {
  categorias: {
    "carne de res":"Beef","res":"Beef",
    "carne":"Beef",
    "pollo":"Chicken",
    "cerdo":"Pork",
    "pasta":"Pasta",
    "pescado":"Seafood","mariscos":"Seafood",
    "ensalada":"Salad","ensaladas":"Salad",
    "postre":"Dessert","postres":"Dessert","dulce":"Dessert",
    "helado":"Dessert","pastel":"Dessert","tarta":"Dessert",
    "sopa":"Soup","sopas":"Soup",
    "pan":"Bread","bocadillo":"Sandwich","sandwich":"Sandwich","sándwich":"Sandwich",
    "pizza":"Pizza",
    "desayuno":"Breakfast",
    "bebida":"Drink","bebidas":"Drink",
    "vegetariano":"Vegetarian","verdura":"Vegetarian","verduras":"Vegetarian",
    "vegano":"Vegan",
    "varios":"Miscellaneous"
  },
  regiones: {
    "estadounidense":"American","americana":"American","americano":"American",
    "británica":"British","britanica":"British",
    "canadiense":"Canadian",
    "china":"Chinese",
    "croata":"Croatian",
    "neerlandesa":"Dutch","holandesa":"Dutch",
    "egipcia":"Egyptian",
    "filipina":"Filipino",
    "francesa":"French",
    "griega":"Greek",
    "india":"Indian",
    "irlandesa":"Irish",
    "italiana":"Italian",
    "jamaiquina":"Jamaican",
    "japonesa":"Japanese",
    "keniana":"Kenyan","kenia":"Kenyan",
    "malasia":"Malaysian",
    "mexicana":"Mexican",
    "marroquí":"Moroccan","marroqui":"Moroccan",
    "rusa":"Russian",
    "española":"Spanish","espanola":"Spanish",
    "tailandesa":"Thai",
    "tunecina":"Tunisian",
    "turca":"Turkish",
    "vietnamita":"Vietnamese",
    "argentina":"Argentinian","peruana":"Peruvian","chilena":"Chilean","colombiana":"Colombian"
  },
  ingredientes: {
    "pollo":"chicken",
    "carne":"beef","res":"beef",
    "cerdo":"pork",
    "pescado":"fish","atun":"tuna","bacalao":"cod","salmon":"salmon",
    "mariscos":"seafood","camaron":"shrimp","camarón":"shrimp","gamba":"shrimp",
    "arroz":"rice","pasta":"pasta",
    "ensalada":"salad","lechuga":"lettuce","tomate":"tomato","pepino":"cucumber",
    "huevo":"egg","huevos":"egg",
    "queso":"cheese","cebolla":"onion","ajo":"garlic",
    "patata":"potato","papa":"potato","zanahoria":"carrot",
    "fruta":"fruit","frutas":"fruit","manzana":"apple","banana":"banana","naranja":"orange","fresa":"strawberry",
    "chocolate":"chocolate","vainilla":"vanilla",
    "helado":"ice cream","postre":"dessert","tarta":"cake","pastel":"cake",
    "pan":"bread","sopa":"soup","pizza":"pizza",
    "bebida":"drink","cafe":"coffee","té":"tea","jugo":"juice","zumo":"juice",
    "lentejas":"lentils","garbanzos":"chickpeas","frijoles":"beans",
    "chile":"chili","picante":"spicy","salsa":"sauce"
  }
};


function normalizeES(s){
  return (s||"")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g,""); // quita acentos
}

function translateQuery(q){
  const nq = normalizeES(q);
  if(ES_EN.categorias[nq]) return { type:"category", value: ES_EN.categorias[nq], shown:q };
  if(ES_EN.regiones[nq])  return { type:"area",     value: ES_EN.regiones[nq],  shown:q };
  if(ES_EN.ingredientes[nq]) return { type:"ingredient", value: ES_EN.ingredientes[nq], shown:q };
  // Frase libre → traducimos tokens de ingredientes si existen
  const tokens = nq.split(/\s+/).filter(Boolean);
  const mapped = tokens.map(t => ES_EN.ingredientes[t] || t).join(" ");
  return { type:"text", value: mapped, shown:q };
}

/* ---------- Llamadas API de bajo nivel (no modifican estado) ---------- */
async function fetchByName(q){
  const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`);
  const data = await res.json();
  return Array.isArray(data.meals) ? data.meals : [];
}
async function fetchIdsByFilter(url){
  const res = await fetch(url);
  const data = await res.json();
  return Array.isArray(data.meals) ? data.meals.map(m=>m.idMeal) : [];
}
async function fetchMealsByIds(ids){
  const chunks = ids.slice(0,20).map(id =>
    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`)
      .then(r=>r.json()).then(d=>(d.meals && d.meals[0])||null).catch(()=>null)
  );
  const out = await Promise.all(chunks);
  return out.filter(Boolean);
}

/* ---------- searchMeals (ES/EN) ---------- */
async function searchMeals(q){
  state.query = (q||"").trim();
  saveQuery();

  el.grid.innerHTML = "";
  el.empty.hidden = true;

  if(!state.query){
    state.meals = [];
    el.empty.hidden = false;
    el.empty.textContent = "Escribe algo en el buscador para empezar.";
    return;
  }

  el.loading.hidden = false;
  showSkeleton();

  const hint = translateQuery(state.query);
  try{
    let results = [];
    if(hint.type === "category"){
      const ids = await fetchIdsByFilter(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(hint.value)}`);
      results = await fetchMealsByIds(ids);
    }else if(hint.type === "area"){
      const ids = await fetchIdsByFilter(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(hint.value)}`);
      results = await fetchMealsByIds(ids);
    }else if(hint.type === "ingredient"){
      const ids = await fetchIdsByFilter(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(hint.value)}`);
      results = await fetchMealsByIds(ids);
    }else{
      // texto libre: fusiona original + traducido
      const [a,b] = await Promise.all([fetchByName(hint.value), fetchByName(state.query)]);
      const map = new Map();
      a.forEach(m=>map.set(m.idMeal,m));
      b.forEach(m=>map.set(m.idMeal,m));
      results = [...map.values()];
    }
    state.meals = results;
  }catch(e){
    console.error(e);
    state.meals = [];
    el.empty.hidden = false;
    el.empty.textContent = "No se pudo cargar. Revisa tu conexión.";
  }finally{
    el.loading.hidden = true;
    renderCards();
  }
}

/* ---------- Render ---------- */
function renderCards() {
  let list = getVisibleMeals();
  el.grid.innerHTML = "";

  if (list.length === 0) {
    el.empty.hidden = false;
    el.empty.textContent = state.query
      ? "No encontramos recetas para esa búsqueda."
      : "Busca una receta para comenzar.";
    return;
  }
  el.empty.hidden = true;

  const frag = document.createDocumentFragment();
  list.forEach((m) => {
    const card = document.createElement("article");
    card.className = "card";
    
    // Usamos textContent para los nombres para evitar XSS
    const img = document.createElement("img");
    img.src = m.strMealThumb;
    img.alt = m.strMeal;
    img.loading = "lazy";

    const body = document.createElement("div");
    body.className = "body";

    const h3 = document.createElement("h3");
    h3.textContent = m.strMeal;

    const tags = document.createElement("div");
    tags.className = "tags";
    if (m.strCategory) {
      const span = document.createElement("span");
      span.className = "badge";
      span.textContent = tCat(m.strCategory);
      tags.appendChild(span);
    }
    if (m.strArea) {
      const span = document.createElement("span");
      span.className = "badge";
      span.textContent = tArea(m.strArea);
      tags.appendChild(span);
    }

    const actions = document.createElement("div");
    actions.className = "actions";
    
    const link = document.createElement("a");
    link.className = "ghost small";
    link.href = m.strSource || `https://www.google.com/search?q=${encodeURIComponent(m.strMeal)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Ver receta";

    const btn = document.createElement("button");
    btn.className = "fav-btn small";
    btn.setAttribute("data-id", m.idMeal);
    btn.innerHTML = `<span class="fav-icon">${state.favorites.includes(String(m.idMeal)) ? "★" : "☆"}</span> Favorito`;
    if (state.favorites.includes(String(m.idMeal))) btn.classList.add("active");
    btn.onclick = () => toggleFavorite(m.idMeal);

    actions.append(link, btn);
    body.append(h3, tags, actions);
    card.append(img, body);
    frag.appendChild(card);
  });
  el.grid.appendChild(frag);
}

/* ---------- Helpers de UI ---------- */
function showSkeleton(count = 6) {
  el.grid.innerHTML = "";
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="skeleton" style="height: var(--card-img-h); width: 100%"></div>
      <div class="body">
        <div class="skeleton" style="height: 20px; width: 70%"></div>
        <div class="skeleton" style="height: 16px; width: 40%; margin-top:6px"></div>
        <div class="skeleton" style="height: 32px; width: 100%; margin-top:8px"></div>
      </div>`;
    frag.appendChild(card);
  }
  el.grid.appendChild(frag);
}

function getVisibleMeals() {
  let list = [...state.meals];
  if (state.favsOnly) {
    const set = new Set(state.favorites);
    list = list.filter((m) => set.has(String(m.idMeal)));
  }
  list = sortByName(list);
  return list;
}

function sortByName(list) {
  const dir = state.sort === "za" ? -1 : 1;
  return list.sort((a, b) => (a.strMeal || "").localeCompare(b.strMeal || "") * dir);
}

/* ---------- Favoritos ---------- */
function loadStorage() {
  state.favorites = JSON.parse(localStorage.getItem(LS.FAVS) || "[]");
  state.query = localStorage.getItem(LS.LAST) || "";
  el.inpQuery.value = state.query;
  el.selSort.value = state.sort;
  el.chkFavsOnly.checked = state.favsOnly;
}
function saveFavs() { localStorage.setItem(LS.FAVS, JSON.stringify(state.favorites)); }
function saveQuery(){ localStorage.setItem(LS.LAST, state.query); }

function toggleFavorite(id) {
  const key = String(id);
  const i = state.favorites.indexOf(key);
  if (i >= 0) state.favorites.splice(i, 1);
  else state.favorites.push(key);
  saveFavs();
  renderFavs();
  renderCards();
}

function renderFavs() {
  el.favList.innerHTML = "";
  if (state.favorites.length === 0) {
    el.favList.innerHTML = `<li><span>Sin favoritos.</span></li>`;
    return;
  }
  const frag = document.createDocumentFragment();
  state.favorites.forEach((id) => {
    const meal = state.meals.find((m) => String(m.idMeal) === String(id));
    const name = meal ? meal.strMeal : `Receta ${id}`;
    
    const li = document.createElement("li");
    
    const a = document.createElement("a");
    a.href = "#";
    a.textContent = name;
    a.onclick = (e) => {
      e.preventDefault();
      el.inpQuery.value = name;
      searchMeals(name);
    };

    const btn = document.createElement("button");
    btn.className = "small";
    btn.textContent = "Quitar";
    btn.onclick = () => toggleFavorite(id);

    li.append(a, btn);
    frag.appendChild(li);
  });
  el.favList.appendChild(frag);
}

/* ---------- Eventos ---------- */
function debounce(fn, ms) {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}
const doSearch = () => searchMeals(el.inpQuery.value);
el.btnSearch.addEventListener("click", doSearch);
el.inpQuery.addEventListener("keydown", (e)=>{ if(e.key==="Enter") doSearch(); });
el.inpQuery.addEventListener("input", debounce(doSearch, 400));

el.selSort.addEventListener("change", () => { state.sort = el.selSort.value; renderCards(); });
el.chkFavsOnly.addEventListener("change", () => { state.favsOnly = el.chkFavsOnly.checked; renderCards(); });
el.btnClearFavs.addEventListener("click", () => { state.favorites = []; saveFavs(); renderFavs(); renderCards(); });

/* ---------- Boot ---------- */
loadStorage();
renderFavs();
if (state.query) searchMeals(state.query);
