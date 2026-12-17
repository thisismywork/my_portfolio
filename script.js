/* ====== EDIT THIS BLOCK: put your real links here ====== */
const CONFIG = {
  email: "briannjoroge7788@gmail.com",
  linkedin: "https://www.linkedin.com/in/brian-njoroge-b6498137b",
  github: "https://github.com/thisismywork/my_portfolio",
  whatsapp: "254797915496",                 // country code + number, no + or spaces
  instagram: "https://www.instagram.com/brianballers254",
  formspreeId: "",                          // e.g. "xyzabcde" from formspree.io. Leave empty to use email fallback
   resume: "resume.pdf/BRIAN%20NJOROGE.pdf",
  links: {
    safebeaconRepo: "", safebeaconDemo: "",
    expenseRepo: "", expenseDemo: "",
    soilRepo: "", soilDemo: ""
  }
};
/* ======================================================= */

const $ = s => document.querySelector(s);

/* Wire links. Project links with no URL are hidden instead of pointing nowhere. */
const map = {
  email: "mailto:" + CONFIG.email, linkedin: CONFIG.linkedin, github: CONFIG.github, instagram: CONFIG.instagram,
  whatsapp: "https://wa.me/" + CONFIG.whatsapp, ...CONFIG.links
};
document.querySelectorAll("[data-link]").forEach(a => {
  const url = map[a.dataset.link];
  if (url) { a.href = url; if (url.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; } }
  else a.remove();
});
document.querySelectorAll('[data-text="email"]').forEach(el => el.textContent = CONFIG.email);
document.querySelectorAll("[data-resume]").forEach(a => a.href = CONFIG.resume);

/* Theme */
const root = document.documentElement, themeBtn = $("#theme");
function setTheme(t){
  root.dataset.theme = t;
  themeBtn.textContent = t === "dark" ? "☀️" : "🌙";
  themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
  try { localStorage.setItem("theme", t); } catch(e){}
}
let saved = null; try { saved = localStorage.getItem("theme"); } catch(e){}
setTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeBtn.onclick = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");

/* Mobile menu */
const burger = $("#burger"), links = $("#links");
burger.onclick = () => { const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
links.querySelectorAll("a").forEach(a => a.onclick = () => { links.classList.remove("open"); burger.setAttribute("aria-expanded", false); });

/* Active nav link */
const navObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.querySelectorAll("a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
["about","projects","skills","contact"].forEach(id => navObs.observe(document.getElementById(id)));

/* Back to top */
const topBtn = $("#top");
addEventListener("scroll", () => topBtn.classList.toggle("visible", scrollY > 400), { passive: true });
topBtn.onclick = () => scrollTo({ top: 0 });

/* ---- Hero device demo ---- */
const readout = $("#readout"), device = $("#device"), hold = $("#hold"), fill = $("#fill"), label = $("#holdLabel");
let t0 = Date.now(), sos = false, holdTimer = null, raf = null, started = 0, sats = 4;
const pad = n => String(n).padStart(2, "0");
function render(){
  const up = Math.floor((Date.now() - t0) / 1000);
  $("#clock").textContent = pad(Math.floor(up/3600)) + ":" + pad(Math.floor(up%3600/60)) + ":" + pad(up%60);
  const state = sos ? '<span class="t">true</span>' : '<span class="s">false</span>';
  readout.innerHTML =
`{
  <span class="k">"device"</span>: <span class="s">"safebeacon"</span>,
  <span class="k">"sos"</span>: ${state},
  <span class="k">"satellites"</span>: <span class="s">${sats}</span>,
  <span class="k">"uptime_s"</span>: <span class="s">${up}</span>
}`;
}
setInterval(() => { sats = 4 + Math.floor(Math.random()*3); render(); }, 1000);
render();

function startHold(){
  if (holdTimer || sos) return;
  started = performance.now();
  const step = () => { fill.style.width = Math.min(100, (performance.now()-started)/10) + "%"; raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
  holdTimer = setTimeout(() => {
    sos = true; device.classList.add("alert"); label.textContent = "SOS sent. Alert received by dashboard."; render();
    cancelAnimationFrame(raf);
    setTimeout(() => { sos = false; device.classList.remove("alert"); fill.style.width = "0"; label.textContent = "Hold 1 second to send SOS"; render(); }, 3500);
  }, 1000);
}
function endHold(){
  if (sos) return;
  clearTimeout(holdTimer); holdTimer = null; cancelAnimationFrame(raf); fill.style.width = "0";
}
hold.addEventListener("pointerdown", startHold);
["pointerup","pointerleave","pointercancel"].forEach(e => hold.addEventListener(e, () => { holdTimer && !sos && endHold(); }));
hold.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); startHold(); } });
hold.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") endHold(); });

/* ---- Contact form ---- */
const form = $("#form"), msg = $("#msg"), send = $("#send");
form.addEventListener("submit", async e => {
  e.preventDefault();
  msg.className = "msg";
  const d = Object.fromEntries(new FormData(form));
  if (d._gotcha) return;
  if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email) || !d.message.trim()) {
    msg.textContent = "Please enter your name, a valid email and a message."; msg.classList.add("err"); return;
  }
  if (!CONFIG.formspreeId) {
    const body = encodeURIComponent(d.message + "\n\nFrom: " + d.name + " (" + d.email + ")");
    location.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent("Portfolio message from " + d.name) + "&body=" + body;
    msg.textContent = "Opening your email app to send this message."; msg.classList.add("ok"); return;
  }
  send.disabled = true; send.textContent = "Sending...";
  try {
    const r = await fetch("https://formspree.io/f/" + CONFIG.formspreeId, {
      method: "POST", headers: { "Accept": "application/json", "Content-Type": "application/json" }, body: JSON.stringify(d)
    });
    if (!r.ok) throw 0;
    form.reset(); msg.textContent = "Message sent. I'll reply within two days."; msg.classList.add("ok");
  } catch (_) {
    msg.textContent = "The message didn't send. Please email me directly at " + CONFIG.email + "."; msg.classList.add("err");
  }
  send.disabled = false; send.textContent = "Send message";
});
