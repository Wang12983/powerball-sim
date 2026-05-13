const WHITE_MAX = 69;
const WHITE_PICK = 5;
const RED_MAX = 26;

/** Simulated jackpot ~US $900M (± about $25M). */
function drawJackpotAmount() {
  return Math.floor(885_000_000 + Math.random() * 31_000_000);
}

/** Base prize before Power Play (jackpot uses drawJackpotAmount()) */
const BASE_PRIZES = {
  "5+1": { label: "Jackpot", amount: "Jackpot (simulated ~$900M)" },
  "5+0": { label: "5 white", amount: "$1,000,000" },
  "4+1": { label: "4 white + PB", amount: "$50,000" },
  "4+0": { label: "4 white", amount: "$100" },
  "3+1": { label: "3 white + PB", amount: "$100" },
  "3+0": { label: "3 white", amount: "$7" },
  "2+1": { label: "2 white + PB", amount: "$7" },
  "1+1": { label: "1 white + PB", amount: "$4" },
  "0+1": { label: "PB only", amount: "$4" },
  "0+0": { label: "Nothing", amount: "$0" },
};

const SNARK = {
  "5+1": [
    "Statistically, you should buy a meteor shield next — lightning already used its strike.",
    "The simulator is as shocked as you are. So is math.",
    "Congratulations. The demo RNG apologizes for the unrealistic optimism.",
    "You won the pretend jackpot. Real life still wants a word about your posture.",
    "Jackpot in a toy universe. Treat yourself to a real sandwich — you earned fiction.",
    "The odds just filed for unemployment because you broke their streak.",
  ],
  "5+0": [
    "You nailed the hard part and whiffed the easy red one. That's almost art.",
    "One ball away from a fairytale. Instead, you get a very expensive story.",
    "Five whites, no red — like acing the written exam and tripping on the doormat.",
    "So close the simulator needs a restraining order.",
  ],
  "4+1": [
    "Close enough to taste it, far enough to still pay for your own coffee.",
    "The universe said: 'Nice try,' then charged you interest in emotional pain.",
    "You almost mattered. Almost is the theme song of this entire hobby.",
    "Four plus red: the lottery equivalent of a slow clap that stops mid-clap.",
  ],
  "4+0": [
    "Four whites. Impressive. Your wallet still files this under comedy.",
    "Four matches — enough to brag, not enough to matter. Schrödinger's flex.",
    "The red ball ghosted you. Respectfully.",
  ],
  "3+1": [
    "You found the Powerball's attention but not its allowance.",
    "Three whites and the red — the participation trophy of numerology.",
    "That's a 'technically you showed up' tier if ever there was one.",
  ],
  "3+0": [
    "Three matches. That's not a win; that's the lottery flirting with you.",
    "Three whites, zero drama from the red ball. Tragicomic efficiency.",
  ],
  "2+1": [
    "Two whites plus Powerball — enough to brag at a party nobody invites you to.",
    "Two whites and the red: the 'I tried sticker' of probability.",
  ],
  "1+1": [
    "One lonely white ball and the red. You basically paid for a vivid shrug.",
    "One white plus Powerball — the universe handed you crumbs with a straight face.",
  ],
  "0+1": [
    "Only the Powerball. The simulator awards you the title of 'Almost Didn't Play.'",
    "You caught the red herring. Your bank account still feels the bite.",
    "Powerball only — like tipping the valet with thoughts and prayers.",
  ],
  "2+0": [
    "Two whites, no red. That's not a near-miss; that's a precision miss.",
    "Two matches: the odds noticed you, then kept walking.",
  ],
  "1+0": [
    "One white ball. The odds file that under 'statistical noise' and 'your $2.'",
    "One hit — the RNG equivalent of a pity like on social media.",
  ],
  "0+0": [
    "Another flawless donation to the void. The void says thanks and keeps the change.",
    "You just funded a very short story titled 'Hope: A Tragedy in One Act.'",
    "Zero matches. Even randomness looked away out of secondhand embarrassment.",
    "Two dollars well spent — if your goal was to make spreadsheets laugh at you.",
    "You threw away another $2. Statistically, that's on brand.",
    "Three dollars with Power Play? Bold. The outcome stayed cheap anyway.",
    "The good news: no taxes on imaginary winnings. The bad news: that's all you have.",
    "Your numbers and the winning numbers agreed on one thing: staying strangers.",
    "Another round, another masterpiece titled 'Nothing Happened, Again.'",
    "If losing were cardio, you'd be an Olympian by now.",
    "The balls called a meeting. You weren't invited.",
  ],
};

const PP_WEIGHTS = [
  { m: 2, w: 24 },
  { m: 3, w: 13 },
  { m: 4, w: 8 },
  { m: 5, w: 4 },
  { m: 10, w: 1 },
];

function pickWeighted() {
  const total = PP_WEIGHTS.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * total;
  for (const { m, w } of PP_WEIGHTS) {
    r -= w;
    if (r <= 0) return m;
  }
  return 2;
}

function pickRandomDistinct(count, max) {
  const pool = Array.from({ length: max }, (_, i) => i + 1);
  const out = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out.sort((a, b) => a - b);
}

function tierKey(whiteHits, redHit) {
  if (whiteHits === 5 && redHit) return "5+1";
  if (whiteHits === 5) return "5+0";
  if (whiteHits === 4 && redHit) return "4+1";
  if (whiteHits === 4) return "4+0";
  if (whiteHits === 3 && redHit) return "3+1";
  if (whiteHits === 3) return "3+0";
  if (whiteHits === 2 && redHit) return "2+1";
  if (whiteHits === 1 && redHit) return "1+1";
  if (whiteHits === 0 && redHit) return "0+1";
  if (whiteHits === 2) return "2+0";
  if (whiteHits === 1) return "1+0";
  return "0+0";
}

function parseMoney(s) {
  if (s.startsWith("$")) {
    const n = s.replace(/[$,]/g, "");
    if (!Number.isNaN(Number(n))) return Number(n);
  }
  return 0;
}

function formatMoney(n) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

/** Current advertised pool for the next draw (hero banner at top). */
let displayedJackpotPool = drawJackpotAmount();

function updateJackpotPoolDisplay() {
  const el = document.getElementById("jackpot-pool-display");
  if (el) el.textContent = formatMoney(displayedJackpotPool);
}

function randomSnark(key) {
  const list = SNARK[key] || SNARK["0+0"];
  return list[Math.floor(Math.random() * list.length)];
}

const STORAGE_KEY = "powerballSimLedgerV1";

function loadLedger() {
  const empty = { spent: 0, won: 0, draws: 0, jackpots: 0 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...empty };
    const o = JSON.parse(raw);
    return {
      spent: Number(o.spent) || 0,
      won: Number(o.won) || 0,
      draws: Number(o.draws) || 0,
      jackpots: Number(o.jackpots) || 0,
    };
  } catch {
    return { ...empty };
  }
}

function saveLedger(L) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(L));
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Mock dollars credited this round (non-jackpot tiers only). */
function getRoundPayoutDollars(key, baseAmt, ppOn, ppMult) {
  if (key === "5+1") return 0;
  if (key === "0+0" || baseAmt <= 0) return 0;
  return boostedPrize(baseAmt, ppOn ? ppMult : null, key);
}

function pickLifetimeRoast(L) {
  const net = L.won - L.spent;
  const s = L.spent;
  const w = L.won;
  const d = L.draws;
  const j = L.jackpots;
  const f = formatMoney;

  if (j >= 1) {
    return pick([
      `Career ledger: ${j} simulated jackpot(s), ${f(s)} mock-spent, ${f(w)} mock prizes — that's nine-figure fantasy money on a three-dollar attitude.`,
      `You've hit the toy jackpot ${j} time(s). Cumulative prizes: ${f(w)}. The IRS sent a sticker that says "cute."`,
    ]);
  }

  if (s >= 20 && w <= 2) {
    return pick([
      `You've pumped ${f(s)} into this racket and scraped together ${f(w)} lifetime. Congratulations — keep going; the void loves a subscription customer.`,
      `All-time: ${f(s)} out, ${f(w)} back. That's not a return; that's a rounding error with commitment issues.`,
      `Mock invested ${f(s)}, mock earned ${f(w)}. If perseverance were currency, you'd still be broke — but what spirit!`,
    ]);
  }

  if (s >= 18 && w <= 4 && net <= -14) {
    return pick([
      `Running totals: ${f(s)} donated to probability, ${f(w)} recovered like crumbs from a couch. Keep going — the house already bought popcorn.`,
      `${f(s)} in mock tickets, ${f(w)} in mock prizes. You're not "due" — you're consistent.`,
    ]);
  }

  if (d >= 1 && w === 0 && s >= 12) {
    return pick([
      `Lifetime mock prizes still ${f(w)} after ${f(s)} spent across ${d} draws. Statistically brave. Financially imaginary.`,
      `${d} draws, ${f(s)} burned, ${f(w)} prizes — a clean sweep of nothing. Minimalism at its finest.`,
    ]);
  }

  if (d >= 8 && net <= -40) {
    return pick([
      `${d} draws deep: ${f(s)} mock-spent vs ${f(w)} mock-won (${f(net)} net). You're farming content for your future memoir titled 'Oops, All Odds'.`,
      `Long-term net ${f(net)} on ${d} tries. If this were a startup pitch, investors would leave politely.`,
    ]);
  }

  if (s >= 15 && w > 0 && w < s * 0.12) {
    return pick([
      `${f(s)} in vs ${f(w)} out — under 12% clawback. The lottery sends its regards and a coupon for coping skills.`,
      `You've recaptured roughly pocket lint relative to ${f(s)} spent. The simulator respects the hustle; math does not.`,
    ]);
  }

  if (net > 0 && d >= 2) {
    return pick([
      `Net mock profit ${f(net)} after ${d} draws. Suspicious. The RNG has been notified.`,
      `Somehow you're up ${f(net)} on paper. Don't let it go to your head — paper tears easily.`,
    ]);
  }

  if (d === 1) {
    return pick([
      `First draw logged: ${f(s)} spent, ${f(w)} prizes. Every dynasty starts with one awkward step into the void.`,
      `Career stats begin: ${f(net)} net. Pace yourself — delusion is a marathon.`,
    ]);
  }

  return pick([
    `Career totals: ${f(s)} mock-spent, ${f(w)} mock-won (${f(net)} net). Same energy as investing in clouds.`,
    `${d} draws on record. You're either researching probability or emotionally cosplaying a spreadsheet.`,
    `All-time P&L: ${f(net)}. If that were a Yelp review, stars wouldn't be involved.`,
    `Running score: house ${f(s - w)}, you ${f(w)}. Spoiler: the house doesn't sweat mock dollars — neither should you, but here we are.`,
  ]);
}

function pickPostDrawCoach(L) {
  const net = L.won - L.spent;
  const s = L.spent;
  const f = formatMoney;
  if (s <= 0) return { text: "", tone: "neutral" };

  if (net > 0) {
    return {
      tone: "reject",
      text: pick([
        `You've put ${f(s)} into this simulator and you're now up ${f(net)}. I'm certain that you are not our target client — you are not welcome.`,
        `All-time you've invested ${f(s)} and you're ahead by ${f(net)}. Congratulations on breaking the toy model; I'm certain that you are not our target client, you are not welcome.`,
        `Mock ledger: ${f(s)} in, ${f(L.won)} prizes, net ${f(net)}. You're winning wrong. I'm certain that you are not our target client — you are not welcome.`,
      ]),
    };
  }

  if (net < 0) {
    const down = Math.abs(net);
    return {
      tone: "encourage",
      text: pick([
        `You've put ${f(s)} in so far and you're only down ${f(down)}. Keep going — that's practically a rounding error with good branding.`,
        `Career spend ${f(s)}, net ${f(net)} — so you're only light by ${f(down)}. Chin up, wallet slightly bruised: keep pushing.`,
        `You've invested ${f(s)} total and you're down just ${f(down)}. That's not dignity loss; that's a discount on a life lesson — keep going!`,
      ]),
    };
  }

  return {
    tone: "neutral",
    text: pick([
      `You're perfectly flat: ${f(s)} spent, ${f(L.won)} won. Neat bookkeeping; suspicious luck.`,
      `${f(s)} in, ${f(L.won)} back — net zero. The universe cleared its throat and said "no comment."`,
    ]),
  };
}

function updateLedgerUI() {
  const L = loadLedger();
  const net = L.won - L.spent;
  document.getElementById("ledger-spent").textContent = formatMoney(L.spent);
  document.getElementById("ledger-won").textContent = formatMoney(L.won);
  const netEl = document.getElementById("ledger-net");
  netEl.textContent = formatMoney(net);
  netEl.classList.toggle("bad", net < 0);
  netEl.classList.toggle("good", net > 0);
  document.getElementById("ledger-draws").textContent = String(L.draws);
  document.getElementById("ledger-jackpots").textContent = String(L.jackpots);
}

const whiteGrid = document.getElementById("white-grid");
const redGrid = document.getElementById("red-grid");
const powerPlayEl = document.getElementById("power-play");
const drawBtn = document.getElementById("draw-btn");
const resultPanel = document.getElementById("result-panel");
const winWhitesEl = document.getElementById("win-whites");
const winRedEl = document.getElementById("win-red");
const ppDrawRow = document.getElementById("pp-draw-row");
const ppMultiplierEl = document.getElementById("pp-multiplier");
const snarkLine = document.getElementById("snark-line");
const matchDetail = document.getElementById("match-detail");
const prizeLine = document.getElementById("prize-line");
const quickPickBtn = document.getElementById("quick-pick");
const clearBtn = document.getElementById("clear-pick");
const playAgainBtn = document.getElementById("play-again");
const lifetimeSnarkEl = document.getElementById("lifetime-snark");
const coachLineEl = document.getElementById("coach-line");
const resetLedgerBtn = document.getElementById("reset-ledger");

const selectedWhites = new Set();
let selectedRed = null;

function buildGrid(container, max, isRed) {
  for (let n = 1; n <= max; n++) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ball-btn";
    b.textContent = n;
    b.dataset.n = String(n);
    b.addEventListener("click", () => {
      if (isRed) {
        redGrid.querySelectorAll(".ball-btn").forEach((x) => x.classList.remove("selected"));
        b.classList.add("selected");
        selectedRed = n;
      } else {
        if (b.classList.contains("selected")) {
          b.classList.remove("selected");
          selectedWhites.delete(n);
        } else if (selectedWhites.size < WHITE_PICK) {
          b.classList.add("selected");
          selectedWhites.add(n);
        }
      }
      syncDrawButton();
    });
    container.appendChild(b);
  }
}

function syncDrawButton() {
  drawBtn.disabled = !(selectedWhites.size === WHITE_PICK && selectedRed != null);
}

function quickPick() {
  selectedWhites.clear();
  whiteGrid.querySelectorAll(".ball-btn").forEach((x) => x.classList.remove("selected"));
  redGrid.querySelectorAll(".ball-btn").forEach((x) => x.classList.remove("selected"));
  const nums = pickRandomDistinct(WHITE_PICK, WHITE_MAX);
  nums.forEach((n) => {
    const b = whiteGrid.querySelector(`[data-n="${n}"]`);
    b.classList.add("selected");
    selectedWhites.add(n);
  });
  selectedRed = Math.floor(Math.random() * RED_MAX) + 1;
  redGrid.querySelector(`[data-n="${selectedRed}"]`).classList.add("selected");
  syncDrawButton();
}

function clearPick() {
  selectedWhites.clear();
  selectedRed = null;
  whiteGrid.querySelectorAll(".ball-btn").forEach((x) => x.classList.remove("selected"));
  redGrid.querySelectorAll(".ball-btn").forEach((x) => x.classList.remove("selected"));
  syncDrawButton();
}

function renderBalls(container, numbers, hitsSet, isRed) {
  container.innerHTML = "";
  for (const n of numbers) {
    const el = document.createElement("span");
    el.className = `ball-display ${isRed ? "red" : "white"}`;
    el.textContent = n;
    const hit = isRed ? hitsSet.has(n) : hitsSet.has(n);
    el.classList.add(hit ? "match" : "miss");
    container.appendChild(el);
  }
}

function boostedPrize(baseAmt, ppMult, key) {
  if (!ppMult || baseAmt <= 0) return baseAmt;
  if (key === "5+1") return baseAmt;
  if (key === "5+0") return Math.min(baseAmt * ppMult, 2_000_000);
  return baseAmt * ppMult;
}

function runDraw() {
  const userWhites = [...selectedWhites].sort((a, b) => a - b);
  const userRed = selectedRed;
  const winWhites = pickRandomDistinct(WHITE_PICK, WHITE_MAX);
  const winRed = Math.floor(Math.random() * RED_MAX) + 1;
  const jackpotThisDraw = displayedJackpotPool;

  const whiteHits = userWhites.filter((n) => winWhites.includes(n)).length;
  const redHit = userRed === winRed;
  const key = tierKey(whiteHits, redHit);
  const base = BASE_PRIZES[key] || BASE_PRIZES["0+0"];

  const ppOn = powerPlayEl.checked;
  const ppMult = ppOn ? pickWeighted() : null;
  const ticketCost = 2 + (ppOn ? 1 : 0);
  const baseAmt = parseMoney(base.amount);

  prizeLine.classList.remove("zilch");

  let prizeText = "";
  const isZilch = key === "0+0" || baseAmt === 0;

  if (key === "5+1") {
    prizeText = `Jackpot (simulated): ${formatMoney(jackpotThisDraw)}. Power Play never touches the jackpot — reality's smallest mercy.`;
    if (ppOn && ppMult) {
      prizeText += ` (Your Power Play still rolled ${ppMult}× — purely decorative, like a trophy for showing up.)`;
    }
  } else if (isZilch) {
    prizeText = `Prize: ${base.amount}. Mock ticket cost: ${formatMoney(ticketCost)} — so yes, you metaphorically threw that into a shredder labeled "odds."`;
    prizeLine.classList.add("zilch");
  } else {
    const afterPP = boostedPrize(baseAmt, ppMult, key);
    let core = "";
    if (!ppOn || !ppMult) {
      core = `Simulated payout tier: ${base.amount}.`;
    } else if (key === "5+0") {
      core = `Base ${base.amount} × ${ppMult}× Power Play → ${formatMoney(afterPP)} (capped like the real game at $2M).`;
    } else {
      core = `Base ${base.amount} × ${ppMult}× Power Play → ${formatMoney(afterPP)} (simulated).`;
    }
    const net = afterPP - ticketCost;
    const tail =
      net >= 0
        ? `After your mock ${formatMoney(ticketCost)} ticket: still "up" in this fake economy. Don't quit your day job.`
        : `Even with Power Play cosplay, the house called — it wants its punchline back.`;
    prizeText = `${core} ${tail}`;
  }

  renderBalls(winWhitesEl, winWhites, new Set(userWhites.filter((n) => winWhites.includes(n))), false);
  renderBalls(winRedEl, [winRed], new Set(redHit ? [winRed] : []), true);

  if (ppOn) {
    ppDrawRow.hidden = false;
    ppMultiplierEl.textContent = `${ppMult}×`;
  } else {
    ppDrawRow.hidden = true;
    ppMultiplierEl.textContent = "—";
  }

  snarkLine.textContent = randomSnark(key);

  matchDetail.textContent = `You matched ${whiteHits} of 5 white balls${redHit ? " and the Powerball" : " — Powerball: nope"}. Winning numbers: ${winWhites.join(", ")} + ${winRed}. Your picks: ${userWhites.join(", ")} + ${userRed}.`;

  prizeLine.textContent = prizeText;

  const roundWin =
    key === "5+1" ? jackpotThisDraw : getRoundPayoutDollars(key, baseAmt, ppOn, ppMult);
  const ledger = loadLedger();
  ledger.spent += ticketCost;
  ledger.won += roundWin;
  ledger.draws += 1;
  if (key === "5+1") ledger.jackpots += 1;
  saveLedger(ledger);
  updateLedgerUI();

  lifetimeSnarkEl.textContent = pickLifetimeRoast(ledger);
  lifetimeSnarkEl.hidden = false;

  const coach = pickPostDrawCoach(ledger);
  coachLineEl.textContent = coach.text;
  coachLineEl.classList.remove("encourage", "reject", "neutral");
  coachLineEl.hidden = !coach.text;
  if (coach.text) coachLineEl.classList.add(coach.tone);

  displayedJackpotPool = drawJackpotAmount();
  updateJackpotPoolDisplay();

  resultPanel.hidden = false;
  resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function resetRound() {
  resultPanel.hidden = true;
  coachLineEl.hidden = true;
  coachLineEl.textContent = "";
  clearPick();
}

buildGrid(whiteGrid, WHITE_MAX, false);
buildGrid(redGrid, RED_MAX, true);

quickPickBtn.addEventListener("click", quickPick);
clearBtn.addEventListener("click", clearPick);
drawBtn.addEventListener("click", runDraw);
playAgainBtn.addEventListener("click", resetRound);

resetLedgerBtn.addEventListener("click", () => {
  if (!confirm("Erase all mock career stats saved in this browser?")) return;
  localStorage.removeItem(STORAGE_KEY);
  updateLedgerUI();
});

updateLedgerUI();
updateJackpotPoolDisplay();
