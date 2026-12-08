/* ===========================================================
   KVK MOTORSPORTS — shared data for every page
   =========================================================== */

/* Where enquiries go. Forms POST straight to the inbox through FormSubmit —
   no account, no key. Clear ENDPOINT and they fall back to the mail client. */
const KVK_CONTACT = {
  email: "kvkmotorsportsdmv@gmail.com",
  dispatch: "(202) 555-0147",
  ENDPOINT: "https://formsubmit.co/ajax/kvkmotorsportsdmv@gmail.com"
};

const FLEET = [
  { marque:"Ferrari", model:"296 GTB", img:"img/ferrari-296.jpg",
    tag:"Track", cat:["track"], hp:"830", s60:"2.8", top:"205",
    day:1850, sale:329500, forSale:true,
    year:2023, miles:6400, color:"Giallo Modena over Nero", trans:"8-speed DCT",
    note:"Assetto Fiorano pack, lifter, carbon wheels. Two services with us, paint protection from new." },

  { marque:"Lamborghini", model:"Revuelto", img:"img/lamborghini-revuelto.jpg",
    tag:"Flagship", cat:["track","grand"], hp:"1015", s60:"2.4", top:"217",
    day:2750, sale:648000, forSale:true,
    year:2024, miles:2100, color:"Arancio Apodis over Nero Ade", trans:"8-speed DCT",
    note:"Full carbon package, lift axle, Sensonum audio. Delivery mileage, never trailered to a show." },

  { marque:"McLaren", model:"750S Spider", img:"img/mclaren-750s.jpg",
    tag:"Open Top", cat:["open","track"], hp:"750", s60:"2.7", top:"206",
    day:2150, sale:392000, forSale:true,
    year:2024, miles:4800, color:"Volcano Yellow over Carbon Black", trans:"7-speed SSG",
    note:"Vehicle lift, Bowers & Wilkins, MSO stripe delete. Balance of factory warranty to 2027." },

  { marque:"Porsche", model:"911 GT3 RS", img:"img/porsche-gt3rs.jpg",
    tag:"Circuit", cat:["track"], hp:"518", s60:"3.0", top:"184",
    day:1450, sale:298500, forSale:true,
    year:2023, miles:3900, color:"Arctic Grey over Black/Red", trans:"7-speed PDK",
    note:"Weissach pack, magnesium wheels, front axle lift. Track days logged, corner-balanced in-house." },

  { marque:"Aston Martin", model:"DB12 Volante", img:"img/aston-db12.jpg",
    tag:"Grand Touring", cat:["grand","open"], hp:"671", s60:"3.6", top:"202",
    day:1600, sale:276000, forSale:true,
    year:2024, miles:7300, color:"Podium Green over Spicy Red", trans:"8-speed auto",
    note:"Q-specification interior, carbon-ceramic brakes, 15-speaker Bowers. One owner, ours." },

  { marque:"Bentley", model:"Continental GT Speed", img:"img/bentley-continental.jpg",
    tag:"Grand Touring", cat:["grand"], hp:"771", s60:"3.1", top:"208",
    day:1400, sale:289000, forSale:true,
    year:2025, miles:5200, color:"Anthracite Satin over Linen", trans:"8-speed DCT",
    note:"Mulliner driving specification, rotating display, night vision. Hybrid, so the quiet is real." },

  { marque:"Rolls-Royce", model:"Spectre", img:"img/rolls-spectre.jpg",
    tag:"Electric", cat:["electric","grand"], hp:"577", s60:"4.1", top:"155",
    day:1950, sale:445000, forSale:true,
    year:2024, miles:3100, color:"Salamanca Blue over Grace White", trans:"Single-speed",
    note:"Starlight doors, bespoke fascia, 23-inch wheels. Charged on-site, delivered at 100 percent." },

  { marque:"Porsche", model:"Taycan Turbo GT", img:"img/taycan-turbogt.jpg",
    tag:"Electric", cat:["electric","track"], hp:"1092", s60:"2.1", top:"180",
    day:1100, sale:231000, forSale:true,
    year:2025, miles:8600, color:"Pale Blue Metallic over Black", trans:"2-speed",
    note:"Weissach package, ceramic brakes, carbon roof. The quickest thing in the building, by some margin." },

  { marque:"Chevrolet", model:"Corvette Z06", img:"img/corvette-z06.jpg",
    tag:"Track", cat:["track","open"], hp:"670", s60:"2.6", top:"189",
    day:1150, sale:142500, forSale:true,
    year:2025, miles:9400, color:"Sebring Orange over Adrenaline Red", trans:"8-speed DCT",
    note:"Z07 performance package, carbon aero, FE7 suspension. Flat-plane crank to nine thousand." }
];

/* Metro areas we quote transport between — straight-line miles, uplifted for roads. */
const CITIES = [
  { name:"Washington, D.C.",   lat:38.90, lon:-77.04 },
  { name:"Arlington, VA",      lat:38.88, lon:-77.10 },
  { name:"Bethesda, MD",       lat:38.98, lon:-77.10 },
  { name:"Baltimore, MD",      lat:39.29, lon:-76.61 },
  { name:"Richmond, VA",       lat:37.54, lon:-77.44 },
  { name:"Philadelphia, PA",   lat:39.95, lon:-75.17 },
  { name:"New York, NY",       lat:40.71, lon:-74.01 },
  { name:"Boston, MA",         lat:42.36, lon:-71.06 },
  { name:"Charlotte, NC",      lat:35.23, lon:-80.84 },
  { name:"Atlanta, GA",        lat:33.75, lon:-84.39 },
  { name:"Miami, FL",          lat:25.76, lon:-80.19 },
  { name:"Nashville, TN",      lat:36.16, lon:-86.78 },
  { name:"Chicago, IL",        lat:41.88, lon:-87.63 },
  { name:"Dallas, TX",         lat:32.78, lon:-96.80 },
  { name:"Denver, CO",         lat:39.74, lon:-104.99 },
  { name:"Scottsdale, AZ",     lat:33.49, lon:-111.93 },
  { name:"Las Vegas, NV",      lat:36.17, lon:-115.14 },
  { name:"Los Angeles, CA",    lat:34.05, lon:-118.24 },
  { name:"Monterey, CA",       lat:36.60, lon:-121.89 },
  { name:"Seattle, WA",        lat:47.61, lon:-122.33 }
];

const usd = n => "$" + Math.round(n).toLocaleString("en-US");

/* road miles ≈ great-circle × 1.18 */
function roadMiles(a, b){
  const R = 3958.8, rad = d => d * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat/2)**2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon/2)**2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.18);
}

/* ---- shared behaviour: reveals, sticky nav ---- */
function kvkInit(){
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if(e.isIntersecting){ e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold:.1, rootMargin:"0px 0px -6% 0px" });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  kvkMenu();

  const nav = document.getElementById("nav");
  if(nav){
    const onScroll = () => nav.classList.toggle("is-stuck", window.scrollY > 40);
    addEventListener("scroll", onScroll, { passive:true });
    onScroll();
  }
}

/* ---- shared behaviour: send an enquiry ---- */
function kvkMailto(subject, body){
  window.location.href = `mailto:${KVK_CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function kvkSend(subject, fields){
  const clean = Object.fromEntries(
    Object.entries(fields).filter(([,v]) => v !== "" && v != null)
  );
  const body = Object.entries(clean).map(([k,v]) => k + ": " + v).join("\n");

  if(!KVK_CONTACT.ENDPOINT){
    kvkMailto(subject, body);
    return Promise.resolve(true);
  }

  return fetch(KVK_CONTACT.ENDPOINT, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Accept":"application/json" },
    body: JSON.stringify({
      _subject: subject,
      _template: "table",
      _captcha: "false",
      ...clean
    })
  })
  .then(r => r.json())
  .then(r => {
    if(String(r.success) !== "true") throw new Error(r.message || "rejected");
    return true;
  })
  .catch(() => { kvkMailto(subject, body); return false; });
}

/* ---- mobile menu, shared by every page ---- */
function kvkMenu(){
  const burger = document.getElementById("burger");
  const links = document.querySelector(".links");
  if(!burger || !links) return;
  const close = () => { document.body.classList.remove("menu-open"); burger.setAttribute("aria-expanded","false"); };
  burger.addEventListener("click", () => {
    const open = !document.body.classList.contains("menu-open");
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", close));
  addEventListener("keydown", e => { if(e.key === "Escape") close(); });
}
