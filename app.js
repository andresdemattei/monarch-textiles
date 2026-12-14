const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
$(".burger").onclick = () =>
  $(".burger").setAttribute("aria-expanded", $("nav").classList.toggle("show"));
$("nav").onclick = () => {
  $("nav").classList.remove("show");
  $(".burger").setAttribute("aria-expanded", false);
};
all("dialog").forEach((d) => {
  d.addEventListener("click", (e) => {
    if (
      e.target.closest(".close") ||
      (e.target === d && e.clientX < d.getBoundingClientRect().left)
    )
      d.close();
  });
});
async function copyNote(el, btn) {
  try {
    await navigator.clipboard.writeText(el.value);
    btn.textContent = "Mensaje copiado";
  } catch {
    el.focus();
    el.select();
    btn.textContent = "Copiá el texto seleccionado";
  }
}
const catalog = [
  ["Mantel flores", 0, 0],
  ["Bandeja de líneas negras", 25, 1],
  ["Florero con espigas", 19, 2],
  ["Mantel rosa", 3, 0],
  ["Bandeja de fibras", 20, 1],
  ["Set de mate", 23, 2],
  ["Mantel botánico", 5, 0],
  ["Bandeja para baño", 27, 1],
  ["Rincón de aromas", 30, 2],
];
const pic = (n) => "assets/mon" + String(n).padStart(2, "0") + ".jpg";
let current = 0,
  filter = 0,
  favs = JSON.parse(localStorage.monarchFavs || "[]"),
  measure = "";
function slide(delta) {
  current = (current + delta + 4) % 4;
  const [title, n] = catalog[[1, 0, 4, 5][current]];
  $(".scene").src = pic(n);
  $(".scene").alt = title;
  $(".controls span").textContent = title;
}
slide(0);
all(".controls button").forEach(
  (b, i) => (b.onclick = () => slide(i ? 1 : -1)),
);
const toggle = (i) => {
  favs = favs.includes(i) ? favs.filter((x) => x !== i) : [...favs, i];
  localStorage.monarchFavs = JSON.stringify(favs);
  render();
};
function render() {
  $(".saved b").textContent = favs.length;
  $(".grid").innerHTML = catalog
    .map(([title, n, cat], i) =>
      filter && filter !== cat + 1
        ? ""
        : `<article><button data-id="${i}"><div class="zoom"><img loading="lazy" alt="${title}" src="${pic(n)}"></div><h3>${title}</h3><p>${["A medida", "Bandejas", "Deco"][cat]}</p></button><button aria-label="Favorito: ${title}" aria-pressed="${favs.includes(i)}" class="heart ${favs.includes(i) ? "active" : ""}" data-fav="${i}"><svg aria-hidden="true" class="lucide lucide-heart"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
</svg></button></article>`,
    )
    .join("");
  all("[data-fav]").forEach((b) => (b.onclick = () => toggle(+b.dataset.fav)));
  all("[data-id]").forEach((b) => (b.onclick = () => detail(+b.dataset.id)));
  all(".filters button").forEach((b, i) => {
    b.classList.toggle("on", filter === i);
    b.onclick = () => {
      filter = i;
      render();
    };
  });
}
function detail(i) {
  const [title, n, cat] = catalog[i];
  $("#detail div").innerHTML =
    `<img src="${pic(n)}" alt="${title}"><h2>${title}</h2><p>${cat ? "Ambientación de referencia. Consultá por cada pieza por separado." : "Mantel personalizado. Calculá el tamaño de tu mantel según la forma de tu mesa."}</p><button class="btn">${favs.includes(i) ? "Quitar de favoritos" : "Guardar en favoritos"}</button>${cat ? "" : '<p><a href="#medidas">Calcular medidas</a></p>'}`;
  $("#detail .btn").onclick = () => {
    toggle(i);
    $("#detail").close();
  };
  if (!cat) $("#detail a").onclick = () => $("#detail").close();
  $("#detail").showModal();
}
function wish() {
  let items = favs.map((i) => catalog[i][0]);
  $(".contact").hidden = !items.length && !measure;
  $(".summary").innerHTML =
    favs
      .map(
        (
          i,
        ) => `<div class="row between"><img src="${pic(catalog[i][1])}" alt="">${catalog[i][0]}<button data-remove="${i}" aria-label="Quitar ${catalog[i][0]}"><svg aria-hidden="true" class="lucide lucide-x"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M18 6 6 18" />
  <path d="m6 6 12 12" />
</svg></button></div>`,
      )
      .join("") +
      (measure
        ? `<div class="row between">${measure}<button data-remove="-1" aria-label="Quitar medida"><svg aria-hidden="true" class="lucide lucide-x"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M18 6 6 18" />
  <path d="m6 6 12 12" />
</svg></button></div>`
        : "") ||
    '<p>Guardá tus piezas preferidas con el corazón y prepará una consulta.</p><a class="btn" href="#coleccion">Ver colección</a>';
  if ($(".summary a")) $(".summary a").onclick = () => $("#wish").close();
  all("[data-remove]").forEach(
    (b) =>
      (b.onclick = () => {
        if (+b.dataset.remove < 0) measure = "";
        else toggle(+b.dataset.remove);
        wish();
      }),
  );
  $(".copy").textContent = "Copiar consulta";
  $("textarea").value =
    "¡Hola, Euge! ¿Me pasás precio y disponibilidad? " +
    [...items, measure].filter(Boolean).join(", ");
  if (!$("#wish").open) $("#wish").showModal();
}
$(".saved").onclick = wish;
$(".copy").onclick = (e) => copyNote($("textarea"), e.currentTarget);
function calc() {
  const round = $("select").selectedIndex,
    [a, b, c] = all("input");
  b.disabled = !!round;
  b.parentNode.hidden = !!round;
  $("#dim").textContent = round ? "Diámetro (cm)" : "Largo (cm)";
  let x = +a.value,
    y = round ? x : +b.value,
    d = +c.value,
    w = x + 2 * d,
    h = y + 2 * d;
  if (!$("form").checkValidity()) {
    $("output").textContent = "Revisá las medidas";
    $("#cloth").hidden = true;
    return;
  }
  $("#cloth").hidden = false;
  $("output").textContent =
    "Mantel de " + (round ? w + " cm de diámetro" : w + " × " + h + " cm");
  const scale = 95 / Math.max(w, h);
  Object.assign($("#cloth").style, {
    width: w * scale + "%",
    aspectRatio: w + "/" + h,
    borderRadius: round ? "50%" : "0",
  });
  Object.assign($("#cloth div").style, {
    width: (100 * x) / w + "%",
    height: (100 * y) / h + "%",
  });
}
$("form").oninput = calc;
$("form").onsubmit = (e) => {
  e.preventDefault();
  calc();
  measure = $("output").textContent;
  wish();
};
calc();
render();
