/* ===========================================================
   KVK MOTORSPORTS — transport quote calculator
   =========================================================== */

const RATE = {
  dispatch: 185,        // fixed cost of putting a rig on the road
  enclosed: { short:2.40, mid:1.35, long:0.95 },   // $ per mile, by distance band
  open:     { short:1.45, mid:0.85, long:0.62 },
  secondCar: 0.62,      // a second car costs 62% of the first
  minimum:   450
};

const origin = document.getElementById("origin");
const dest   = document.getElementById("dest");
CITIES.forEach((c,i) => {
  origin.add(new Option(c.name, String(i)));
  dest.add(new Option(c.name, String(i)));
});
origin.value = "0";                         // Washington, D.C.
dest.value   = String(CITIES.findIndex(c => c.name === "Miami, FL"));

let trailer = "enclosed";
const segs = [...document.querySelectorAll("#trailerSeg .seg")];
segs.forEach(b => b.addEventListener("click", () => {
  trailer = b.dataset.trailer;
  segs.forEach(s => s.classList.toggle("is-on", s === b));
  quote();
}));

const carsSel  = document.getElementById("cars");
const speedSel = document.getElementById("speed");
const inopSel  = document.getElementById("inop");

const qRoute   = document.getElementById("qRoute");
const qTotal   = document.getElementById("qTotal");
const qPerMile = document.getElementById("qPerMile");
const qLines   = document.getElementById("qLines");
const qBar     = document.getElementById("qBar");

function bandRate(miles){
  const t = RATE[trailer];
  return miles < 300 ? t.short : miles < 1200 ? t.mid : t.long;
}

function quote(){
  const a = CITIES[Number(origin.value)];
  const b = CITIES[Number(dest.value)];
  const miles = roadMiles(a, b);

  if(a === b || miles < 10){
    qRoute.textContent = "Choose two different cities";
    qTotal.textContent = "—";
    qPerMile.textContent = "—";
    qLines.innerHTML = "";
    qBar.style.setProperty("--v", 0);
    return { miles:0, total:0, a, b };
  }

  const cars   = Number(carsSel.value);
  const rate   = bandRate(miles);
  const linehaul = miles * rate * (1 + (cars - 1) * RATE.secondCar);
  const speedMul = Number(speedSel.value);
  const inopMul  = Number(inopSel.value);

  const base    = RATE.dispatch + linehaul;
  const priority = base * (speedMul - 1);
  const nonrun   = (base + priority) * (inopMul - 1);
  const total    = Math.max(RATE.minimum, Math.round((base + priority + nonrun) / 5) * 5);

  qRoute.textContent = `${a.name} → ${b.name} · ${miles.toLocaleString("en-US")} miles`;
  qTotal.textContent = usd(total);
  qPerMile.textContent = `${usd(total / miles)} per mile · ${cars === 2 ? "two cars" : "one car"} · ${trailer}`;

  const days = Math.max(1, Math.ceil(miles / 480 / (speedMul > 1.3 ? 1.8 : 1))) + (speedMul === 1 ? 1 : 0);
  qLines.innerHTML = `
    <div><dt>Dispatch</dt><dd>${usd(RATE.dispatch)}</dd></div>
    <div><dt>Line haul · ${miles.toLocaleString("en-US")} mi at ${usd(rate)}/mi</dt><dd>${usd(linehaul)}</dd></div>
    ${priority > 1 ? `<div><dt>${speedSel.selectedOptions[0].text.split("—")[0].trim()}</dt><dd>${usd(priority)}</dd></div>` : ""}
    ${nonrun > 1 ? `<div><dt>Non-running handling</dt><dd>${usd(nonrun)}</dd></div>` : ""}
    <div><dt>In-transit insurance</dt><dd>Included</dd></div>
    <div class="is-total"><dt>Estimated total</dt><dd>${usd(total)}</dd></div>
    <div><dt>Transit time</dt><dd>${days} ${days === 1 ? "day" : "days"}</dd></div>`;

  qBar.style.setProperty("--v", Math.min(1, miles / 2800).toFixed(2));
  return { miles, total, a, b };
}

[origin, dest, carsSel, speedSel, inopSel].forEach(el => el.addEventListener("change", quote));
quote();

document.getElementById("tdate").min = new Date().toISOString().slice(0,10);

/* ---- submit ---- */
const tForm = document.getElementById("quoteForm");
const tNote = document.getElementById("tNote");
tForm.addEventListener("submit", e => {
  e.preventDefault();
  if(!tForm.checkValidity()){
    tNote.classList.remove("is-good");
    tNote.textContent = "A name and an email, and dispatch will take it from there.";
    return;
  }
  const q = quote();
  kvkSend(`Transport — ${q.a.name} to ${q.b.name}`, {
    Name: document.getElementById("tname").value.trim(),
    Email: document.getElementById("temail").value.trim(),
    Telephone: document.getElementById("tphone").value.trim(),
    Collection: q.a.name,
    Delivery: q.b.name,
    Distance: q.miles + " miles",
    Trailer: trailer,
    Vehicles: carsSel.value,
    Service: speedSel.selectedOptions[0].text,
    Condition: inopSel.selectedOptions[0].text,
    Date: document.getElementById("tdate").value,
    Estimate: usd(q.total),
    Notes: document.getElementById("tnotes").value.trim()
  });
  tNote.classList.add("is-good");
  tNote.textContent = `Sending to ${KVK_CONTACT.email}. Dispatch will confirm a driver and a window for ${q.a.name} to ${q.b.name}.`;
  tForm.querySelector("button[type=submit]").textContent = "Booking requested";
});

kvkInit();
