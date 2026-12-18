{
/* ====== À MODIFIER : vos infos ====== */
const CONFIG = {
  whatsapp: "21652036076",           // numéro WhatsApp sans + ni espaces (216 = Tunisie)
  devise: "DT",
  // horaires : 0 = dimanche … 6 = samedi ; [ouverture, fermeture] en heures
  horaires: {0:[11,22],1:[11,22],2:[11,22],3:[11,22],4:[11,22],5:[11,22],6:[11,22]}
};

const MENU = [
  {cat:"Entrées",  nom:"Brick à l'œuf",       desc:"Feuille malsouka, œuf coulant, thon, persil, câpres.",        prix:3.5},
  {cat:"Entrées",  nom:"Salade méchouia",     desc:"Poivrons et tomates grillés, ail, huile d'olive, thon, œuf.",  prix:6},
  {cat:"Entrées",  nom:"Chorba au poisson",   desc:"Soupe épicée au frik et morceaux de poisson.",                prix:7},
  {cat:"Plats",    nom:"Couscous au mérou",   desc:"Semoule fine, sauce rouge, légumes et mérou du jour.",        prix:28, tag:"Spécialité"},
  {cat:"Plats",    nom:"Ojja aux fruits de mer", desc:"Tomate, harissa, œufs, crevettes et calamars.",            prix:22},
  {cat:"Plats",    nom:"Makarouna sauce rouge", desc:"Pâtes à la tunisienne, sauce tomate épicée, viande ou poisson.", prix:12, tag:"Maison"},
  {cat:"Plats",    nom:"Kafteji",             desc:"Légumes frits hachés, œuf, harissa maison.",                  prix:9},
  {cat:"Grillades",nom:"Poisson du jour grillé", desc:"Daurade ou loup selon arrivage, salade et frites.",        prix:32, tag:"Du port"},
  {cat:"Grillades",nom:"Crevettes royales grillées", desc:"Crevettes entières grillées, citron, salade et tomates.", prix:35, tag:"Du port"},
  {cat:"Grillades",nom:"Mixte grillé",        desc:"Agneau, merguez, poulet, salade et frites.",                  prix:26},
  {cat:"Snack",    nom:"Makloub",             desc:"Pâte pizza roulée, poulet ou thon, fromage, harissa.",        prix:8},
  {cat:"Snack",    nom:"Chapati",             desc:"Pain grillé garni de thon, œuf, fromage et pommes de terre.", prix:6},
  {cat:"Snack",    nom:"Pizza fruits de mer", desc:"Sauce tomate, mozzarella, crevettes, calamars.",              prix:18},
  {cat:"Desserts", nom:"Bambalouni",          desc:"Beignet tunisien au sucre, servi chaud.",                     prix:2.5},
  {cat:"Desserts", nom:"Assida zgougou",      desc:"Crème de pin d'Alep, garnie de fruits secs.",                 prix:7},
  {cat:"Boissons", nom:"Citronnade",          desc:"Citron pressé, menthe fraîche.",                              prix:4},
  {cat:"Boissons", nom:"Thé aux pignons",     desc:"Thé vert à la menthe et pignons.",                            prix:3.5}
];
/* ==================================== */

const $ = id => document.getElementById(id);
const fmt = n => n.toFixed(3).replace(".", ",") + " " + CONFIG.devise;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wa = text => "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(text);

/* --- Menu mobile --- */
const nav = $("nav"), burger = $("burger");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", e => { if (e.target.tagName === "A") nav.classList.remove("open"); });

/* --- Carte + filtres --- */
const cats = ["Tout", ...new Set(MENU.map(d => d.cat))];
let current = "Tout";

function renderFilters() {
  $("filters").innerHTML = cats.map(c =>
    `<button role="tab" aria-selected="${c === current}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
}
function renderMenu() {
  const list = MENU.map((d, i) => ({...d, i})).filter(d => current === "Tout" || d.cat === current);
  $("menu").innerHTML = list.map(d => `
    <article class="dish">
      ${d.tag ? `<span class="tag">${esc(d.tag)}</span>` : ""}
      <h3>${esc(d.nom)}</h3>
      <p>${esc(d.desc)}</p>
      <div class="foot-d">
        <span class="price">${fmt(d.prix)}</span>
        <button class="add" data-i="${d.i}" aria-label="Ajouter ${esc(d.nom)}">+</button>
      </div>
    </article>`).join("");
}
$("filters").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  current = b.dataset.cat; renderFilters(); renderMenu();
});

/* --- Panier --- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem("tcz-cart")) || {}; } catch (e) {}

function save() { try { localStorage.setItem("tcz-cart", JSON.stringify(cart)); } catch (e) {} }
function renderCart() {
  const items = Object.entries(cart).filter(([, q]) => q > 0);
  let total = 0;
  $("cart-list").innerHTML = items.map(([i, q]) => {
    const d = MENU[i]; if (!d) return "";
    total += d.prix * q;
    return `<li><span>${q} × ${esc(d.nom)}</span>
      <button data-i="${i}" data-d="-1" aria-label="Retirer">−</button>
      <button data-i="${i}" data-d="1" aria-label="Ajouter">+</button></li>`;
  }).join("");
  $("cart-total").textContent = fmt(total);
  $("cart").classList.toggle("show", items.length > 0);
  const lines = items.map(([i, q]) => `- ${q} x ${MENU[i].nom}`).join("\n");
  $("cart-send").href = wa(`Bonjour Top Chef Mejai, je voudrais commander :\n${lines}\nTotal : ${fmt(total)}`);
}
function change(i, d) {
  cart[i] = Math.max(0, (cart[i] || 0) + d);
  if (!cart[i]) delete cart[i];
  save(); renderCart();
}
$("menu").addEventListener("click", e => { const b = e.target.closest(".add"); if (b) change(b.dataset.i, 1); });
$("cart-list").addEventListener("click", e => { const b = e.target.closest("button"); if (b) change(b.dataset.i, +b.dataset.d); });
$("cart-clear").addEventListener("click", () => { cart = {}; save(); renderCart(); });

/* --- Horaires + statut ouvert/fermé --- */
const jours = ["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
const hh = h => String(h % 24).padStart(2, "0") + "h";
$("hours").innerHTML = [1,2,3,4,5,6,0].map(j => {
  const h = CONFIG.horaires[j];
  return `<li><span>${jours[j]}</span><span>${h ? hh(h[0]) + " – " + hh(h[1]) : "Fermé"}</span></li>`;
}).join("");

function updateStatus() {
  const now = new Date(), h = CONFIG.horaires[now.getDay()], t = now.getHours() + now.getMinutes() / 60;
  const open = h && t >= h[0] && t < h[1];
  const s = $("status");
  s.textContent = open ? `Ouvert maintenant · jusqu'à ${hh(h[1])}` : "Fermé pour le moment";
  s.className = "status " + (open ? "open" : "closed");
}

/* --- Réservation via WhatsApp --- */
const today = new Date();
$("r-date").min = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
$("resa").addEventListener("submit", e => {
  e.preventDefault();
  const msg = `Bonjour, je souhaite réserver une table.\nNom : ${$("r-nom").value}\nTél : ${$("r-tel").value}\nDate : ${$("r-date").value} à ${$("r-heure").value}\nPersonnes : ${$("r-pers").value}` +
    ($("r-msg").value ? `\nMessage : ${$("r-msg").value}` : "");
  const out = $("resa-out");
  out.innerHTML = "";
  const a = document.createElement("a");
  a.href = wa(msg); a.target = "_blank"; a.rel = "noopener";
  a.textContent = "Ouvrir WhatsApp pour envoyer la demande →";
  out.append(a);
});

/* --- Démarrage --- */
$("phone-text").textContent = "+" + CONFIG.whatsapp;
$("year").textContent = today.getFullYear();
renderFilters(); renderMenu(); renderCart(); updateStatus();
setInterval(updateStatus, 60000);
}
