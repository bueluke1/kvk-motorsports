/* ===========================================================
   KVK MOTORSPORTS — fleet, services, filters, reveals, estimate
   =========================================================== */

let mode = "rental";   // rental | sale | transport
const money = usd;

/* ---- render fleet ---- */
const grid = document.getElementById("fleetGrid");
grid.innerHTML = FLEET.map((c,i) => `
  <article class="card" data-cat="${c.cat.join(" ")}" style="animation-delay:${i*70}ms">
    <div class="card-top">
      <div>
        <p class="card-marque">${c.marque}</p>
        <h3 class="card-model">${c.model}</h3>
      </div>
      <span class="card-tag">${c.tag}</span>
    </div>
    <div class="card-art">
      <img src="${c.img}" alt="${c.marque} ${c.model}" loading="lazy" decoding="async" />
    </div>
    <div class="card-specs">
      <div><b>${c.hp}</b><span>bhp</span></div>
      <div><b>${c.s60}s</b><span>0–60 mph</span></div>
      <div><b>${c.top}</b><span>mph</span></div>
    </div>
    <div class="card-foot">
      <p class="price"><b>${money(c.day)}</b><span>/ day</span></p>
      <a class="card-link" href="#reserve" data-pick="${c.marque} ${c.model}">Reserve</a>
    </div>
    <p class="card-sale">For sale <b>${usd(c.sale)}</b> — <a href="sales.html">details</a></p>
  </article>`).join("");

/* ---- populate the form's machine list ---- */
const carSelect = document.getElementById("car");
FLEET.forEach(c => {
  const o = document.createElement("option");
  o.value = `${c.marque} ${c.model}`;
  o.textContent = `${c.marque} ${c.model} — ${money(c.day)}/day`;
  o.dataset.day = c.day;
  o.dataset.sale = c.sale;
  carSelect.appendChild(o);
});

/* ---- "Reserve" on a card preselects it ---- */
grid.addEventListener("click", e => {
  const link = e.target.closest("[data-pick]");
  if(!link) return;
  carSelect.value = link.dataset.pick;
  updateEstimate();
});

/* ---- filters ---- */
const chips = [...document.querySelectorAll(".chip")];
chips.forEach(chip => chip.addEventListener("click", () => {
  chips.forEach(c => { c.classList.toggle("is-on", c === chip); c.setAttribute("aria-selected", c === chip); });
  const f = chip.dataset.filter;
  document.querySelectorAll(".card").forEach((card,i) => {
    const show = f === "all" || card.dataset.cat.includes(f);
    card.classList.toggle("is-hidden", !show);
    if(show){ card.style.animation = "none"; void card.offsetWidth;
      card.style.animation = `cardin .6s cubic-bezier(.2,.8,.2,1) ${i*45}ms forwards`; }
  });
}));

/* ---- estimate ---- */
const daysSel = document.getElementById("days");
const estValue = document.getElementById("estValue");
function updateEstimate(){
  const opt = carSelect.selectedOptions[0];
  const rate = Number(opt && opt.dataset.day);
  const sale = opt && opt.dataset.sale;
  const days = Number(daysSel.value);
  if(mode === "sale"){
    estValue.textContent = sale ? usd(Number(sale)) : "On request";
    return;
  }
  if(mode === "transport"){
    estValue.textContent = "From $495";
    return;
  }
  if(!rate){ estValue.textContent = "On request"; return; }
  // longer bookings earn their discount
  const factor = days >= 30 ? 0.62 : days >= 14 ? 0.72 : days >= 7 ? 0.82 : days >= 3 ? 0.9 : 1;
  estValue.textContent = money(Math.round(rate * days * factor / 50) * 50);
}
carSelect.addEventListener("change", updateEstimate);
daysSel.addEventListener("change", updateEstimate);
updateEstimate();

/* ---- date floor: today ---- */
const from = document.getElementById("from");
from.min = new Date().toISOString().slice(0,10);

/* ---- submit ---- */
const form = document.getElementById("bookingForm");
const note = document.getElementById("formNote");
form.addEventListener("submit", e => {
  e.preventDefault();
  [...form.querySelectorAll("input")].forEach(i => i.classList.add("touched"));
  if(!form.checkValidity()){
    note.classList.remove("is-good");
    note.textContent = "A name, an email and a date, and it is done.";
    return;
  }
  const name = document.getElementById("name").value.trim().split(" ")[0];
  const car = carSelect.value.startsWith("No preference") ? "a machine" : carSelect.value;
  const how = document.getElementById("tel").value.trim() ? "telephone" : "email";
  const line = mode === "sale"
    ? `Thank you, ${name}. Sales will send the history file on ${car} by ${how} today.`
    : mode === "transport"
      ? `Thank you, ${name}. Dispatch is pricing the route and will reply by ${how} within the hour.`
      : `Thank you, ${name}. A curator is checking ${car} and will reply by ${how} within the hour.`;
  kvkSend(`${mode === "sale" ? "Purchase" : mode === "transport" ? "Transport" : "Rental"} enquiry — ${car}`, {
    Name: document.getElementById("name").value.trim(),
    Email: document.getElementById("email").value.trim(),
    Telephone: document.getElementById("tel").value.trim(),
    Service: mode,
    City: document.getElementById("city").value,
    Car: carSelect.value,
    From: document.getElementById("from").value,
    Duration: daysSel.options[daysSel.selectedIndex].text,
    "Collection from": (document.getElementById("pickup") || {}).value,
    "Delivery to": (document.getElementById("dropoff") || {}).value,
    Estimate: estValue.textContent,
    Notes: document.getElementById("notes").value.trim()
  });
  note.classList.add("is-good");
  note.textContent = line;
  form.querySelector("button[type=submit]").textContent = "Request received";
});

/* ---- parallax on the hero silhouette ---- */
const heroCar = document.querySelector(".hero-photo");
addEventListener("scroll", () => {
  if(!heroCar) return;
  const y = Math.min(window.scrollY, 800);
  heroCar.style.translate = `0 ${y * 0.1}px`;
  heroCar.style.opacity = String(Math.max(0, 1 - y / 900));
}, { passive:true });

/* ---- service switch: rental / purchase / transport ---- */
const segs = [...document.querySelectorAll(".seg")];
const serviceInput = document.getElementById("service");
const routeRow = document.getElementById("routeRow");
const daysField = document.getElementById("daysField");
const fromLabel = document.getElementById("fromLabel");
const estLabel = document.querySelector("#estimate span");
const submitBtn = form.querySelector("button[type=submit]");

const MODES = {
  rental:    { label:"Indicative total", btn:"Request the car",   from:"From",            route:false, days:true  },
  sale:      { label:"Asking price",     btn:"Request the list",  from:"Viewing date",    route:false, days:false },
  transport: { label:"Transport quote",  btn:"Quote this route",  from:"Collection date", route:true,  days:false }
};
function setMode(next){
  mode = next;
  const m = MODES[mode];
  segs.forEach(b => b.classList.toggle("is-on", b.dataset.service === mode));
  serviceInput.value = mode;
  routeRow.hidden = !m.route;
  daysField.hidden = !m.days;
  fromLabel.textContent = m.from;
  estLabel.textContent = m.label;
  submitBtn.textContent = m.btn;
  updateEstimate();
}
segs.forEach(b => b.addEventListener("click", () => setMode(b.dataset.service)));
setMode("rental");

kvkInit();

/* ---- mini transport calculator on the home page ---- */
(function miniQuote(){
  const o = document.getElementById("mOrigin"), d = document.getElementById("mDest");
  if(!o || !d) return;
  const tr = document.getElementById("mTrailer"), cars = document.getElementById("mCars");
  const route = document.getElementById("mRoute"), total = document.getElementById("mTotal"), detail = document.getElementById("mDetail");
  const RATE = { dispatch:185, enclosed:{short:2.40,mid:1.35,long:0.95}, open:{short:1.45,mid:0.85,long:0.62}, secondCar:0.62, minimum:450 };

  CITIES.forEach((c,i) => { o.add(new Option(c.name, String(i))); d.add(new Option(c.name, String(i))); });
  o.value = "0";
  d.value = String(CITIES.findIndex(c => c.name === "Miami, FL"));

  function run(){
    const a = CITIES[+o.value], b = CITIES[+d.value];
    const miles = roadMiles(a, b);
    if(a === b || miles < 10){
      route.textContent = "Choose two different cities"; total.textContent = "—"; detail.textContent = "—"; return;
    }
    const t = RATE[tr.value];
    const rate = miles < 300 ? t.short : miles < 1200 ? t.mid : t.long;
    const n = +cars.value;
    const sum = Math.max(RATE.minimum, Math.round((RATE.dispatch + miles * rate * (1 + (n-1) * RATE.secondCar)) / 5) * 5);
    route.textContent = `${a.name} → ${b.name}`;
    total.textContent = usd(sum);
    detail.textContent = `${miles.toLocaleString("en-US")} miles · ${n === 2 ? "two cars" : "one car"} · ${tr.value} · insured in transit`;
  }
  [o,d,tr,cars].forEach(el => el.addEventListener("change", run));
  run();
})();
