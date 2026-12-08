/* ===========================================================
   KVK MOTORSPORTS — sales inventory
   =========================================================== */

const STOCK = FLEET.filter(c => c.forSale);

/* ---- headline figures ---- */
document.getElementById("statCount").textContent = STOCK.length;
document.getElementById("statLow").textContent = usd(Math.min(...STOCK.map(c => c.sale)));
document.getElementById("statMiles").textContent =
  Math.round(STOCK.reduce((t,c) => t + c.miles, 0) / STOCK.length / 100) * 100 + "";

/* ---- listings ---- */
const listings = document.getElementById("listings");

function render(list){
  listings.innerHTML = list.map((c,i) => `
  <article class="listing" style="animation-delay:${i*60}ms">
    <div class="listing-photo">
      <img src="${c.img}" alt="${c.year} ${c.marque} ${c.model}" loading="lazy" decoding="async" />
      <span class="listing-badge">${c.tag}</span>
    </div>
    <div class="listing-body">
      <div class="listing-head">
        <div>
          <p class="card-marque">${c.year} · ${c.marque}</p>
          <h3 class="listing-model">${c.model}</h3>
        </div>
        <p class="listing-price">${usd(c.sale)}</p>
      </div>

      <dl class="listing-specs">
        <div><dt>Mileage</dt><dd>${c.miles.toLocaleString("en-US")} mi</dd></div>
        <div><dt>Power</dt><dd>${c.hp} bhp</dd></div>
        <div><dt>0–60</dt><dd>${c.s60} s</dd></div>
        <div><dt>Top speed</dt><dd>${c.top} mph</dd></div>
        <div><dt>Gearbox</dt><dd>${c.trans}</dd></div>
        <div><dt>Finish</dt><dd>${c.color}</dd></div>
      </dl>

      <p class="listing-note">${c.note}</p>

      <div class="listing-foot">
        <p class="listing-credit">Rent at <b>${usd(c.day)}</b>/day — credited if you buy within seven days</p>
        <div class="listing-actions">
          <a class="btn btn-ghost btn-sm" href="index.html#reserve">Rent it first</a>
          <button class="btn btn-solid btn-sm" type="button" data-ask="${c.marque} ${c.model}">Request the file</button>
        </div>
      </div>
    </div>
  </article>`).join("");
}

/* ---- sorting ---- */
const SORTS = {
  "price-asc":  (a,b) => a.sale - b.sale,
  "price-desc": (a,b) => b.sale - a.sale,
  "miles":      (a,b) => a.miles - b.miles,
  "power":      (a,b) => parseInt(b.hp) - parseInt(a.hp)
};
const chips = [...document.querySelectorAll(".chip")];
chips.forEach(chip => chip.addEventListener("click", () => {
  chips.forEach(c => { c.classList.toggle("is-on", c === chip); c.setAttribute("aria-selected", c === chip); });
  render([...STOCK].sort(SORTS[chip.dataset.sort]));
}));
render([...STOCK].sort(SORTS["price-asc"]));

/* ---- form ---- */
const scar = document.getElementById("scar");
STOCK.forEach(c => {
  const o = document.createElement("option");
  o.value = `${c.year} ${c.marque} ${c.model}`;
  o.textContent = `${c.year} ${c.marque} ${c.model} — ${usd(c.sale)}`;
  o.dataset.sale = c.sale;
  scar.appendChild(o);
});
const sPrice = document.getElementById("sPrice");
const showPrice = () => {
  const o = scar.selectedOptions[0];
  sPrice.textContent = o ? usd(Number(o.dataset.sale)) : "—";
};
scar.addEventListener("change", showPrice);
showPrice();

document.getElementById("salesEmail").textContent = KVK_CONTACT.email;

/* "Request the file" on a card jumps to the form with the car chosen */
listings.addEventListener("click", e => {
  const btn = e.target.closest("[data-ask]");
  if(!btn) return;
  const match = [...scar.options].find(o => o.value.includes(btn.dataset.ask));
  if(match) scar.value = match.value;
  showPrice();
  document.getElementById("enquire").scrollIntoView({ behavior:"smooth" });
  setTimeout(() => document.getElementById("sname").focus(), 600);
});

const sForm = document.getElementById("salesForm");
const sNote = document.getElementById("sNote");
sForm.addEventListener("submit", e => {
  e.preventDefault();
  if(!sForm.checkValidity()){
    sNote.classList.remove("is-good");
    sNote.textContent = "A name and an email, and the file is on its way.";
    return;
  }
  const car = scar.value;
  kvkSend(`Sales enquiry — ${car}`, {
    Name: document.getElementById("sname").value.trim(),
    Email: document.getElementById("semail").value.trim(),
    Telephone: document.getElementById("sphone").value.trim(),
    Car: car,
    Interest: document.getElementById("sintent").value,
    "Trade-in": document.getElementById("strade").value.trim(),
    Notes: document.getElementById("snotes").value.trim()
  });
  sNote.classList.add("is-good");
  sNote.textContent = `Sending to ${KVK_CONTACT.email}. Sales will reply with the history file on the ${car}.`;
  sForm.querySelector("button[type=submit]").textContent = "Request sent";
});

kvkInit();
