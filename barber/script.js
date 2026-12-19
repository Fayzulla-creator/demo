// Демо онлайн-записи. Данные салона из ссылки: ?n=Название&c=Город&a=Адрес&p=Телефон&r=4.9&k=120&h=Часы&m=2gis-ссылка
(() => {
  const q = new URLSearchParams(location.search);
  const name = q.get("n"), city = q.get("c"), addr = q.get("a"), phone = q.get("p"),
        rating = q.get("r"), reviews = q.get("k"), hours = q.get("h"), map = q.get("m");
  const $ = s => document.querySelector(s);
  const set = (key, fn) => document.querySelectorAll(`[data-f="${key}"]`).forEach(fn);
  const nb = s => s.replace(/ (в|на|с|к|у|о|и|а|по|до|от|за|из) /g, " $1\u00a0");
  const rub = n => n.toLocaleString("ru-RU") + "\u00a0₽";
  const translit = s => s.toLowerCase().replace(/[а-яё]/g, ch => ({а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"e",ж:"zh",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"c",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya"}[ch] ?? "")).replace(/[^a-z0-9]+/g, "");

  // --- данные салона ---
  if (name) {
    set("name", el => el.textContent = name);
    set("initial", el => el.textContent = name.replace(/[^A-Za-zА-Яа-яЁё0-9]/g, "").charAt(0).toUpperCase() || "Б");
    document.title = `${name}: онлайн-запись (демо)`;
    const slug = translit(name);
    if (slug.length > 2) set("domain", el => el.textContent = `${slug}.ru`);
  }
  const fullAddr = [city, addr].filter(Boolean).join(", ");
  if (fullAddr) set("address", el => el.textContent = nb(fullAddr));
  if (rating) set("ratingline", el => { el.textContent = `${rating.replace(".", ",")}${reviews ? ` · ${reviews} отзывов в\u00a02ГИС` : ""}`; el.hidden = false; });
  if (hours) set("hours", el => el.textContent = hours);
  if (phone) {
    const digits = phone.replace(/[^\d+]/g, "").replace(/^8(\d{10})$/, "+7$1");
    set("phone", el => el.href = "tel:" + digits);
    set("phonetext", el => el.textContent = phone);
  }
  const mapUrl = map && /^https:\/\/(www\.)?2gis\./.test(map) ? map
    : `https://2gis.ru/search/${encodeURIComponent([name || "барбершоп", city, addr].filter(Boolean).join(" "))}`;
  set("map", el => el.href = mapUrl);

  // --- примерный прайс и мастера ---
  const CATS = ["Стрижки", "Борода и бритьё", "Уход", "Дети"];
  const SVC = [
    { id: 1, cat: 0, n: "Мужская стрижка", d: "1 ч", p: 1500, img: "cut" },
    { id: 2, cat: 0, n: "Стрижка машинкой", d: "30 мин", p: 900, img: "s2" },
    { id: 3, cat: 0, n: "Стрижка и борода", d: "1 ч 30 мин", p: 2200, img: "razor" },
    { id: 4, cat: 0, n: "Укладка", d: "15 мин", p: 600, img: "g3" },
    { id: 5, cat: 1, n: "Оформление бороды", d: "30 мин", p: 900, img: "s3" },
    { id: 6, cat: 1, n: "Королевское бритьё", d: "45 мин", p: 1800, img: "s4" },
    { id: 7, cat: 1, n: "Окантовка", d: "20 мин", p: 500, img: "g4" },
    { id: 8, cat: 2, n: "Камуфляж седины", d: "30 мин", p: 1000, img: "s7" },
    { id: 9, cat: 2, n: "Уход за лицом", d: "30 мин", p: 1300, img: "g1" },
    { id: 10, cat: 3, n: "Детская стрижка", d: "45 мин", p: 1100, img: "s6" },
  ];
  const MASTERS = [
    { n: "Артём", r: "Старший мастер", rev: 214, k: 1.2, img: "m3" },
    { n: "Ильдар", r: "Барбер, бороды и бритьё", rev: 131, k: 1, img: "c3" },
    { n: "Руслан", r: "Барбер", rev: 87, k: 1, img: "c1" },
    { n: "Тимур", r: "Барбер", rev: 46, k: .9, img: "m2" },
  ];

  const st = { svc: new Set(), master: null, day: 0, time: null, cat: 0 };
  const sum = () => Math.round([...st.svc].reduce((a, id) => a + SVC.find(s => s.id === id).p, 0) * (st.master ? st.master.k : 1) / 50) * 50;
  const word = n => n % 10 === 1 && n % 100 !== 11 ? "услуга" : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "услуги" : "услуг");

  // --- навигация как в приложении ---
  const history_ = ["menu"];
  const show = (id, push = true) => {
    document.querySelectorAll(".screen").forEach(s => s.classList.toggle("is-on", s.dataset.screen === id));
    if (push && history_[history_.length - 1] !== id) history_.push(id);
    if (id === "services") drawServices();
    if (id === "masters") drawMasters();
    if (id === "time") drawDays();
    if (id === "confirm") drawSummary();
    scrollTo(0, 0);
    syncDocks();
  };
  document.addEventListener("click", e => {
    const go = e.target.closest("[data-go]");
    if (go) { e.preventDefault(); show(go.dataset.go); return; }
    if (e.target.closest("[data-back]")) { history_.pop(); show(history_[history_.length - 1] || "menu", false); return; }
    if (e.target.closest("[data-home]")) { st.svc.clear(); st.master = null; st.time = null; history_.length = 1; show("menu", false); }
  });

  // --- услуги ---
  const cats = $("#cats");
  cats.innerHTML = CATS.map((c, i) => `<button class="chip${i === 0 ? " is-on" : ""}" data-cat="${i}">${c}</button>`).join("");
  cats.addEventListener("click", e => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    cats.querySelectorAll(".chip").forEach(x => x.classList.toggle("is-on", x === b));
    document.getElementById("g" + b.dataset.cat)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  function drawServices() {
    const f = ($("#q").value || "").toLowerCase();
    $("#svcList").innerHTML = CATS.map((c, i) => {
      const items = SVC.filter(s => s.cat === i && s.n.toLowerCase().includes(f));
      if (!items.length) return "";
      return `<h3 class="group" id="g${i}">${c}</h3>` + items.map(s => `
        <button class="svc${st.svc.has(s.id) ? " is-on" : ""}" data-svc="${s.id}">
          <img src="assets/${s.img}.jpg" alt="" loading="lazy">
          <span><b>${s.n}</b><small>${s.d}</small><em>${rub(s.p)}</em></span>
          <span class="box"></span>
        </button>`).join("");
    }).join("") || `<p class="note" style="margin-top:20px">Ничего не нашлось</p>`;
  }
  $("#q").addEventListener("input", drawServices);
  $("#svcList").addEventListener("click", e => {
    const b = e.target.closest("[data-svc]"); if (!b) return;
    const id = +b.dataset.svc;
    st.svc.has(id) ? st.svc.delete(id) : st.svc.add(id);
    b.classList.toggle("is-on");
    syncDocks();
  });

  // --- мастера ---
  const nearTimes = ["11:00", "12:30", "15:00", "17:30", "19:00"];
  function drawMasters() {
    const base = st.svc.size ? [...st.svc].reduce((a, id) => a + SVC.find(s => s.id === id).p, 0) : 1500;
    const any = `<button class="master${st.master === null && st.anyPicked ? " is-on" : ""}" data-m="-1">
        <span class="any"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14c2.4.2 4 1.7 4.5 4.5"/></svg></span>
        <span><b>Любой специалист</b><small>Запишем к&nbsp;тому, кто свободен</small></span><span class="radio"></span></button>`;
    $("#mList").innerHTML = any + MASTERS.map((m, i) => `
      <div class="master${st.master === m ? " is-on" : ""}" data-m="${i}" role="button" tabindex="0">
        <img src="assets/${m.img}.jpg" alt="">
        <span><b>${m.n}</b><small>${m.r}</small><span class="stars">★★★★★<span>${m.rev} отзывов</span></span><em>${rub(Math.round(base * m.k / 50) * 50)}</em></span>
        <span class="radio"></span>
        <div class="near"><p>Ближайшее время: <b>${dayLabel(1 + i % 2)}</b></p>
          <div class="times">${nearTimes.slice(i % 2, i % 2 + 4).map(t => `<button class="t" data-quick="${i}|${t}">${t}</button>`).join("")}</div></div>
      </div>`).join("");
  }
  $("#mList").addEventListener("click", e => {
    const quick = e.target.closest("[data-quick]");
    if (quick) {
      const [i, t] = quick.dataset.quick.split("|");
      st.master = MASTERS[+i]; st.day = 1 + +i % 2; st.time = t; show("confirm"); return;
    }
    const row = e.target.closest("[data-m]"); if (!row) return;
    const i = +row.dataset.m;
    st.master = i < 0 ? null : MASTERS[i]; st.anyPicked = true;
    drawMasters(); syncDocks();
  });

  // --- дата и время ---
  const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
  function dayLabel(i) {
    const d = days[i];
    return (i === 0 ? "сегодня, " : i === 1 ? "завтра, " : "") + d.toLocaleDateString("ru-RU", { weekday: "short", day: "numeric", month: "long" });
  }
  function drawDays() {
    $("#month").textContent = days[st.day].toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
    $("#days").innerHTML = days.map((d, i) => `<button class="day${i === st.day ? " is-on" : ""}${d.getDay() === 1 && i > 2 ? " is-off" : ""}" data-day="${i}" ${d.getDay() === 1 && i > 2 ? "disabled" : ""}>
      <small>${d.toLocaleDateString("ru-RU", { weekday: "short" })}</small><b>${d.getDate()}</b></button>`).join("");
    const all = { "Утро": ["10:00", "10:30", "11:00", "11:30"], "День": ["12:30", "13:00", "14:00", "15:00", "15:30", "16:00"], "Вечер": ["17:30", "18:00", "18:30", "19:00", "19:30", "20:00"] };
    const now = new Date(), busy = new Set(["11:00", "14:00", "18:30"].map(t => t + st.day));
    $("#slots").innerHTML = Object.entries(all).map(([part, list]) => {
      const free = list.filter(t => !busy.has(t + st.day) && !(st.day === 0 && +t.slice(0, 2) <= now.getHours()));
      return free.length ? `<p class="part">${part}</p><div class="slots">${free.map(t => `<button class="t${st.time === t ? " is-on" : ""}" data-time="${t}">${t}</button>`).join("")}</div>` : "";
    }).join("") || `<p class="note" style="margin-top:16px">На этот день всё занято, выберите другой</p>`;
  }
  $("#days").addEventListener("click", e => { const b = e.target.closest("[data-day]"); if (!b) return; st.day = +b.dataset.day; st.time = null; drawDays(); syncDocks(); });
  $("#slots").addEventListener("click", e => { const b = e.target.closest("[data-time]"); if (!b) return; st.time = b.dataset.time; drawDays(); syncDocks(); });

  // --- плашки снизу ---
  function syncDocks() {
    const n = st.svc.size, on = id => document.querySelector(`[data-screen="${id}"]`).classList.contains("is-on");
    $("#svcDock").hidden = !(on("services") && n);
    $("#svcCount").textContent = `${n} ${word(n)}`;
    $("#svcSum").textContent = rub(sum());
    $("#mDock").hidden = !(on("masters") && (st.master || st.anyPicked));
    $("#mName").textContent = st.master ? st.master.n : "Любой специалист";
    $("#mSum").textContent = n ? rub(sum()) : "";
    $("#tDock").hidden = !(on("time") && st.time);
    $("#tWhen").textContent = st.time ? `${dayLabel(st.day)}, ${st.time}` : "";
    $("#tSum").textContent = n ? rub(sum()) : "";
  }

  // --- подтверждение ---
  function drawSummary() {
    if (!st.svc.size) st.svc.add(1);
    if (!st.time) st.time = "18:00";
    const list = [...st.svc].map(id => SVC.find(s => s.id === id).n).join(", ");
    $("#summary").innerHTML = `
      <div><span>Услуги</span><b>${list}</b></div>
      <div><span>Мастер</span><b>${st.master ? st.master.n : "Любой свободный"}</b></div>
      <div><span>Когда</span><b>${dayLabel(st.day)}, ${st.time}</b></div>
      <div class="total"><span>Итого</span><b>${rub(sum())}</b></div>`;
  }
  $("#form").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const who = (f.get("name") || "Клиент").toString().slice(0, 40);
    const tel = (f.get("phone") || "").toString().replace(/</g, "").slice(0, 20);
    const list = [...st.svc].map(id => SVC.find(s => s.id === id).n).join(", ");
    $("#doneText").textContent = `${dayLabel(st.day)}, ${st.time}. ${st.master ? "Мастер " + st.master.n + "." : ""}`;
    $("#tgMsg").innerHTML = `<div class="msg"><b>Новая запись</b><br>${name ? name.replace(/</g, "") + "<br>" : ""}Клиент: ${who.replace(/</g, "")}${tel ? ", " + tel : ""}<br>Услуги: ${list}<br>Мастер: ${st.master ? st.master.n : "любой"}<br>Когда: ${dayLabel(st.day)}, ${st.time}<br>Сумма: ${rub(sum())}</div>`;
    show("done");
  });
})();
