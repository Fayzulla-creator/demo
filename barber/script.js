// Данные салона из ссылки: ?n=Название&c=Город&a=Адрес&p=Телефон&r=4.9&k=120&h=Часы
(() => {
  const q = new URLSearchParams(location.search);
  const name = q.get("n"), city = q.get("c"), addr = q.get("a"), phone = q.get("p"),
        rating = q.get("r"), reviews = q.get("k"), hours = q.get("h"), map = q.get("m");
  const set = (key, fn) => document.querySelectorAll(`[data-f="${key}"]`).forEach(fn);
  const nb = s => s.replace(/ (в|на|с|к|у|о|и|а|но|из|за|по|до|от) /g, " $1\u00a0");
  const translit = s => s.toLowerCase().replace(/[а-яё]/g, ch => ({а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"e",ж:"zh",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"c",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya"}[ch] ?? "")).replace(/[^a-z0-9]+/g, "");

  if (name) {
    set("name", el => el.textContent = name);
    document.title = `${name}, демо-сайт`;
    const slug = translit(name);
    if (slug.length > 2) set("domain", el => el.textContent = `${slug}.ru`);
  }
  const fullAddr = [city, addr].filter(Boolean).join(", ");
  if (fullAddr) set("address", el => el.textContent = nb(fullAddr));
  if (rating && reviews) set("ratingline", el => { el.textContent = `Рейтинг ${rating.replace(".", ",")} в\u00a02ГИС, ${reviews} отзывов`; el.hidden = false; });
  if (hours) set("hours", el => el.textContent = hours);
  if (phone) {
    const digits = phone.replace(/[^\d+]/g, "").replace(/^8(\d{10})$/, "+7$1");
    set("phone", el => { el.textContent = phone; el.href = "tel:" + digits; });
  }
  if (map && /^https:\/\/(www\.)?2gis\./.test(map)) set("map", el => el.href = map);
  else if (name) set("map", el => el.href = `https://2gis.ru/search/${encodeURIComponent([name, city, addr].filter(Boolean).join(" "))}`);

  // название на первом экране: самый большой размер, при котором слово не ломается
  const h1 = document.querySelector(".hero h1");
  const fit = () => {
    h1.style.fontSize = "";
    let size = parseFloat(getComputedStyle(h1).fontSize);
    const box = h1.parentElement.clientWidth;
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:inherit";
    h1.appendChild(probe);
    probe.textContent = h1.firstChild.textContent.split(/\s+/).sort((a, b) => b.length - a.length)[0] || "";
    while (probe.offsetWidth > box && size > 28) { size -= 2; h1.style.fontSize = size + "px"; }
    probe.remove();
  };
  document.fonts.ready.then(fit);
  addEventListener("resize", fit);

  const book = document.getElementById("book");
  const select = document.getElementById("service");
  const when = document.getElementById("when");

  // карточка услуги -> выбрана в форме
  document.querySelectorAll(".card").forEach(card => card.addEventListener("click", () => {
    select.value = card.dataset.service;
    book.scrollIntoView({ behavior: "smooth" });
  }));

  // свободное время на сегодня
  document.querySelectorAll("#slots button:not(:disabled)").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll("#slots .is-mine").forEach(b => b !== btn && b.classList.remove("is-mine"));
    const on = btn.classList.toggle("is-mine");
    when.value = on ? `Сегодня, ${btn.textContent}` : "";
  }));

  // отзывы: смена каждые 6 секунд и по точкам
  const quotes = [...document.querySelectorAll("#quotes blockquote")];
  const dots = [...document.querySelectorAll("#dots button")];
  let cur = 0, timer;
  const go = i => {
    cur = i;
    quotes.forEach((x, k) => x.classList.toggle("is-on", k === i));
    dots.forEach((x, k) => x.classList.toggle("is-on", k === i));
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => go((cur + 1) % quotes.length), 6000); };
  dots.forEach((d, i) => d.addEventListener("click", () => { go(i); auto(); }));
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) auto();

  // плавающая кнопка записи: появляется после первого экрана, прячется у формы
  const fb = document.querySelector(".float-book");
  const hero = document.querySelector(".hero");
  const tick = () => {
    const past = hero.getBoundingClientRect().bottom < 0;
    const r = book.getBoundingClientRect();
    fb.classList.toggle("is-on", past && !(r.top < innerHeight && r.bottom > 0));
  };
  addEventListener("scroll", tick, { passive: true }); tick();

  document.getElementById("form").addEventListener("submit", e => {
    e.preventDefault();
    document.getElementById("done").hidden = false;
  });
})();
