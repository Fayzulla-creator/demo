// Подставляет данные салона из ссылки: ?n=Название&a=Адрес&p=Телефон&r=4.9&k=120&h=Часы&m=ссылка-2ГИС
(() => {
  const q = new URLSearchParams(location.search);
  const name = q.get("n"), addr = q.get("a"), phone = q.get("p"), rating = q.get("r"),
        reviews = q.get("k"), hours = q.get("h"), map = q.get("m");
  const set = (key, fn) => document.querySelectorAll(`[data-f="${key}"]`).forEach(fn);
  const nb = s => s.replace(/ (в|на|с|к|у|о|и|а|но|из|за|по|до|от) /g, " $1\u00a0");

  if (name) { set("name", el => el.textContent = name); document.title = `${name}, барбершоп`; }
  if (addr) set("address", el => el.textContent = nb(addr));
  if (rating) set("rating", el => el.textContent = rating.replace(".", ","));
  if (reviews) set("reviews", el => el.textContent = reviews);
  if (rating && reviews) set("ratingline", el => el.textContent = `Рейтинг ${rating.replace(".", ",")} в\u00a02ГИС, ${reviews} отзывов.`);
  if (hours) set("hours", el => el.textContent = hours);
  if (phone) {
    const digits = phone.replace(/[^\d+]/g, "").replace(/^8(\d{10})$/, "+7$1");
    set("phone", el => { el.textContent = phone; el.href = "tel:" + digits; });
  }
  const city = q.get("c") || "";
  if (city && addr) set("address", el => el.textContent = nb(`${city}, ${addr}`));
  if (map && /^https:\/\/(www\.)?2gis\./.test(map)) set("map", el => el.href = map);
  else if (name) set("map", el => el.href = `https://2gis.ru/search/${encodeURIComponent([name, city, addr].filter(Boolean).join(" "))}`);

  // вход блоков с размытием
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { threshold: .15 });
  document.querySelectorAll(".rise").forEach(el => io.observe(el));
  requestAnimationFrame(() => document.querySelector(".hero").classList.add("is-in"));

  // прайс: фото меняется под услугу (наведение на ПК, касание на телефоне)
  const imgs = document.querySelectorAll(".price__media img");
  const show = (li) => {
    document.querySelectorAll(".price li").forEach(x => x.classList.toggle("is-on", x === li));
    imgs.forEach(img => img.classList.toggle("is-on", img.dataset.img === li.dataset.show));
  };
  document.querySelectorAll(".price li").forEach(li => {
    li.addEventListener("mouseenter", () => show(li));
    li.addEventListener("click", () => show(li));
  });

  document.getElementById("form").addEventListener("submit", e => {
    e.preventDefault();
    document.getElementById("done").hidden = false;
  });
})();
