// Language, the list of streets and the sounds.
(() => {
  const all = (q) => [...document.querySelectorAll(q)];
  const byId = (id) => document.getElementById(id);
  for (const el of all("[data-t]")) WORDS.en[el.dataset.t] ??= el.textContent;
  for (const el of all("[data-alt]")) WORDS.en[el.dataset.alt] ??= el.alt;
  const canvas = byId("tray");
  if (canvas) WORDS.en.stageLabel = canvas.getAttribute("aria-label");
  const form = byId("form");
  if (form) WORDS.en.contactForm = form.title;

  let lang = "en";
  window.say = (key, n) => WORDS[lang][key].replace("{n}", n === undefined ? "" : number(n));
  window.number = (n) => n.toLocaleString(lang === "bn" ? "bn-BD" : "en");

  function kept() { try { return localStorage.getItem("lang"); } catch { return null; } }
  function speak(next, keep) {
    lang = next;
    if (keep) try { localStorage.setItem("lang", lang); } catch { /* private window */ }
    document.documentElement.lang = lang;
    for (const el of all("[data-t]")) el.textContent = WORDS[lang][el.dataset.t];
    for (const el of all("[data-label]")) el.setAttribute("aria-label", WORDS[lang][el.dataset.label]);
    for (const el of all("[data-alt]")) el.alt = WORDS[lang][el.dataset.alt];
    for (const el of all("[data-pic]")) {
      const src = `assets/img/${el.dataset.pic.replace("{}", lang)}`;
      if (el.getAttribute("src") !== src) el.src = src;
    }
    for (const el of all("[data-n]")) el.textContent = `${number(+el.dataset.n)} ${WORDS[lang].coins}`;
    for (const b of all("[data-lang]")) b.setAttribute("aria-pressed", b.dataset.lang === lang);
    if (form) {      // the form keeps what was typed when it opens again in the other language
      const src = `https://contact.advancedinventorybd.com/?app=balancedbazaar&lang=${lang}`;
      if (form.src !== src) form.src = src;
    }
    const date = byId("date");
    if (date) date.textContent = new Date("2027-01-01T12:00:00").toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
    listStreets();
    nameMore();
    document.dispatchEvent(new Event("spoken"));
  }

  // Here every street is open to see. In the game they are won one by one.
  function listStreets() {
    const signs = byId("signs");
    if (!signs) return;
    signs.replaceChildren(...WORDS[lang].streets.map((name, i) => {
      const li = document.createElement("li"), sign = document.createElement("button");
      sign.type = "button";
      sign.dataset.street = i;
      sign.setAttribute("aria-haspopup", "dialog");
      sign.textContent = `${number(i + 1)}. ${name}`;
      li.append(sign);
      return li;
    }));
  }

  // On a phone the shelf is long: at first it shows the first 15 goods.
  const more = byId("more"), shelf = byId("shelf");
  function nameMore() {
    if (more) more.textContent = shelf.classList.contains("short") ? say("more", shelf.children.length - 15) : say("fewer");
  }
  if (more) {
    more.hidden = false;
    shelf.classList.add("short");
    more.addEventListener("click", () => {
      const short = shelf.classList.toggle("short");
      more.setAttribute("aria-expanded", !short);
      nameMore();
      if (short) more.scrollIntoView({ block: "center" });
    });
  }

  let playing;
  for (const b of all("[data-sound]")) b.addEventListener("click", () => {
    if (playing) { playing.pause(); playing.done(); }
    const sound = new Audio(`assets/audio/${b.dataset.sound}.mp3`);
    sound.done = () => b.classList.remove("on");
    sound.onended = sound.onerror = sound.done;
    playing = sound;
    b.classList.add("on");
    sound.play().catch(sound.done);
  });

  for (const b of all("[data-lang]")) b.addEventListener("click", () => {
    speak(b.dataset.lang, true);
    history.replaceState(null, "", location.pathname + location.hash);      // a ?lang= in the address would win after a reload
  });
  const asked = new URLSearchParams(location.search).get("lang") || kept() || (navigator.language || "").slice(0, 2);
  speak(asked === "bn" ? "bn" : "en", false);
})();
