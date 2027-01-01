// A street to explore: click its sign, and a map shows what is sold and what is in the way, from the start to the customer.
(() => {
  const box = document.getElementById("street-view");
  if (!box) return;
  const part = (name) => box.querySelector(`[data-part=${name}]`);
  const SECOND = 54;          // pixels of map for one second of walking
  const LONG = 60;            // seconds from the start to the customer
  const PICTURES = 6;         // the first streets have a picture taken in the game
  let at = 0;

  function make(tag, look, text) {
    const el = document.createElement(tag);
    if (look) el.className = look;
    if (text) el.textContent = text;
    return el;
  }
  function image(kind, what) {
    const img = make("img");
    img.src = `assets/img/${kind === "stall" ? "goods" : "road"}/${kind === "stall" ? what : kind}.svg`;
    img.alt = "";
    return img;
  }
  // The goods have their words on the shelf already.
  const nameOf = (kind, what) => say(kind === "stall" ? what : `r_${kind}`);
  function about(kind, what) {
    if (kind !== "stall") return say(`r_${kind}B`);
    return `${number(PAY[what])} ${say("coins")}. ${say(what + "B")}`;
  }
  const PAY = {};
  for (const li of document.querySelectorAll("#shelf li")) PAY[li.querySelector("h3").dataset.t] = +li.querySelector(".tag").dataset.n;

  function tell(button, kind, what) {
    for (const b of box.querySelectorAll("[aria-pressed=true]")) b.setAttribute("aria-pressed", false);
    button.setAttribute("aria-pressed", true);
    part("told").replaceChildren(make("b", "", nameOf(kind, what)), ` ${about(kind, what)}`);
  }

  function show(i) {
    at = i;
    const street = STREETS[i];
    part("name").textContent = `${number(i + 1)}. ${WORDS[document.documentElement.lang].streets[i]}`;
    part("hour").textContent = say(`hour${street.hour}`);
    part("stars").replaceChildren(...street.stars.map((pay, n) => {
      const li = make("li", "", `${number(pay)} ${say("coins")}`);
      li.dataset.stars = n + 1;
      li.prepend(make("span", "unseen", `${say("starsN", n + 1)}: `));
      return li;
    }));

    const map = part("map");
    map.style.width = `${(LONG + 3) * SECOND}px`;
    map.replaceChildren(...street.things.map(([second, lane, kind, more]) => {
      const li = make("li", kind === "rain" ? "wet" : kind === "stall" ? "sold" : "");
      li.style.left = `${(second + 1) * SECOND}px`;
      if (lane >= 0) li.style.setProperty("--lane", lane);
      const button = make("button");
      button.type = "button";
      button.setAttribute("aria-pressed", false);
      button.setAttribute("aria-label", lane < 0 ? nameOf(kind) : `${nameOf(kind, more)}, ${say(`lane${lane}`)}`);
      const img = image(kind, more);
      if (more === -1) img.className = "turned";
      button.append(img);
      button.addEventListener("click", () => tell(button, kind, more));
      li.append(button);
      return li;
    }));
    part("told").textContent = say("tapMap");
    part("road").scrollLeft = 0;

    const sold = [...new Set(street.things.filter((t) => t[2] === "stall").map((t) => t[3]))].sort((a, b) => PAY[a] - PAY[b]);
    part("sold").replaceChildren(...sold.map((good) => {
      const li = make("li");
      li.append(image("stall", good), make("span", "", say(good)), make("b", "", `${number(PAY[good])} ${say("coins")}`));
      return li;
    }));
    const met = {};
    for (const t of street.things) if (t[2] !== "stall") met[t[2]] = (met[t[2]] || 0) + 1;
    part("met").replaceChildren(...Object.entries(met).map(([kind, n]) => {
      const li = make("li");
      li.append(image(kind), make("span", "", say(`r_${kind}`)), make("b", "", `× ${number(n)}`));
      return li;
    }));
    part("quiet").hidden = Object.keys(met).length > 0;

    const picture = part("picture");
    picture.hidden = i >= PICTURES;
    if (i < PICTURES) picture.src = `assets/img/street-${i + 1}.webp`;
    else picture.removeAttribute("src");
    part("back").disabled = i === 0;
    part("next").disabled = i === STREETS.length - 1;
    box.scrollTop = 0;
  }

  // page.js writes the signs again when the language changes, so the list itself listens.
  document.getElementById("signs").addEventListener("click", (e) => {
    const sign = e.target.closest("button");
    if (!sign) return;
    show(+sign.dataset.street);
    box.showModal();
  });
  part("back").addEventListener("click", () => show(at - 1));
  part("next").addEventListener("click", () => show(at + 1));
  part("close").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });      // beside the board
})();
