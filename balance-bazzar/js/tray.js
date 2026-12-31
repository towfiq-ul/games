// The vendor at the top, who balances by himself. The stack follows the rules of the app (game/src/core/stack.gd, data/tuning.json).
(() => {
  const RULES = { grow: 1.6, perItem: 0.42, tilt: 90, damp: 4, mango: 0.1, calm: 0.75 };
  const TALL = 0.2;                        // metres: a cup, a dish of mangoes, a basket of eggs
  const ITEMS = ["cup", "mango", "cup", "eggs", "cup"];
  const GROW = RULES.grow * (1 + RULES.perItem * (ITEMS.length - 1) + RULES.mango) * RULES.calm;
  const WIDE = 1280, HIGH = 720, METRE = 142.4;
  const MAN = { x: 573.5, y: 368.5, w: 133.5, h: 272, fw: 267, fh: 544, steps: 12, cycle: 0.624 };
  // Where the middle of the tray is in each picture of the walk.
  const TRAY = [[644.1, 384.5], [644.6, 385.9], [643.9, 388.6], [642.2, 390], [639.8, 388.6], [637.6, 385.9], [635.9, 384.5], [635.4, 385.9], [636.1, 388.6], [637.8, 390], [640.2, 388.6], [642.4, 385.9]];

  const byId = (id) => document.getElementById(id);
  const stage = byId("stage"), canvas = byId("tray"), video = byId("street"), still = byId("still"), pen = canvas.getContext("2d");
  const art = {};
  for (const name of ["vendor", ...new Set(ITEMS)]) { art[name] = new Image(); art[name].onload = draw; art[name].src = `assets/img/${name}.webp`; }

  let lean = 4, speed = 0, hand = 0, clock = 0, seen = true;
  let quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Like a person, a little late and a little too much.
  function step() {
    const want = Math.max(-1, Math.min(1, -lean * 0.07 - speed * 0.02 + Math.sin(clock * 1.7) * 0.16 + Math.sin(clock * 0.73) * 0.12));
    hand += (want - hand) * 0.4;
    speed += (GROW * lean + RULES.tilt * hand - RULES.damp * speed) / 60;
    lean += speed / 60;
  }

  function draw() {
    const ratio = Math.min(devicePixelRatio || 1, 2), w = stage.clientWidth, h = stage.clientHeight;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    const s = Math.max(w / WIDE, h / HIGH) * ratio;        // as object-fit: cover does with the street
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.setTransform(s, 0, 0, s, (canvas.width - WIDE * s) / 2, (canvas.height - HIGH * s) / 2);
    const shade = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, "rgba(41,20,10,.55)"); shade.addColorStop(1, "rgba(41,20,10,0)");
    pen.save(); pen.translate(662, 622); pen.scale(78, 17); pen.fillStyle = shade; pen.fillRect(-1, -1, 2, 2); pen.restore();
    const frame = Math.floor(clock / MAN.cycle * MAN.steps) % MAN.steps;
    pen.drawImage(art.vendor, frame * MAN.fw, 0, MAN.fw, MAN.fh, MAN.x, MAN.y, MAN.w, MAN.h);
    let [x, y] = TRAY[frame];
    ITEMS.forEach((good, i) => {
      const turn = lean * Math.PI / 180 * (0.45 + 0.75 * (i + 1) / ITEMS.length), big = METRE / 800;
      pen.save(); pen.translate(x, y); pen.rotate(turn);
      pen.drawImage(art[good], -225 * big, -317 * big, 450 * big, 450 * big);
      pen.restore();
      x += Math.sin(turn) * TALL * METRE;
      y -= Math.cos(turn) * TALL * METRE;
    });
  }

  function run() {
    if (quiet || !seen) video.pause(); else video.play().catch(() => {});
    still.setAttribute("aria-pressed", quiet);
    still.firstElementChild.textContent = say(quiet ? "go" : "pause");
  }
  still.addEventListener("click", () => { quiet = !quiet; run(); });
  document.addEventListener("spoken", run);
  addEventListener("resize", draw);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(stage);

  let last = 0, over = 0;
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    if (quiet || !seen || document.hidden) return;
    clock += dt;
    for (over += dt; over >= 1 / 60; over -= 1 / 60) step();
    draw();
  });
})();
