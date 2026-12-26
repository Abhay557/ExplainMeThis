import { Breakdown, SectionId } from "./types";

function sec(
  id: SectionId,
  title: string,
  intro: string,
  points: string[],
  extra?: { pros?: string[]; cons?: string[] },
) {
  return { id, title, intro, points, ...(extra || {}) };
}

const PHOTOSYNTHESIS: Breakdown["sections"] = [
  sec(
    "core",
    "Core Answer",
    "Photosynthesis is how green plants make their own food. A plant takes sunlight, water from the soil, and carbon dioxide from the air, and — using chlorophyll, the green pigment in leaves — turns them into glucose (sugar) for energy, releasing oxygen as a by-product.",
    [
      "In one line: sunlight + water + carbon dioxide → glucose + oxygen.",
      "It is the reason nearly all life on Earth has food and oxygen — almost every food chain starts here.",
    ],
  ),
  sec(
    "types",
    "Types & Categories",
    "Scientists group photosynthesis mainly by how plants handle the first CO₂-fixation step.",
    [
      "C3 plants (most plants, incl. rice and wheat) — make a 3-carbon first product; simple but wasteful in hot, dry air.",
      "C4 plants (maize, sugarcane) — concentrate CO₂ first, so they lose far less water and grow fast in heat.",
      "CAM plants (cactus, pineapple) — open their pores at night to save water, and fix carbon during the day.",
      "Oxygenic vs anoxygenic — plants/algae produce oxygen; some bacteria photosynthesise without releasing oxygen.",
    ],
  ),
  sec(
    "examples",
    "Worked Examples",
    "Think of a leaf as a tiny solar-powered bakery.",
    [
      "Example 1 — a mango tree in summer: sunlight energises chlorophyll, water splits (releasing O₂), and the plant builds glucose, storing extra sugar as starch in trunk and fruit.",
      "Example 2 — why a plant kept in a dark cupboard starves: no light means no energy to make food, even with plenty of water — growth slows and stops.",
      "Example 3 — a farmer's field: a C4 crop like maize out-yields a C3 crop in hot, dry weather because it wastes less water per gram of sugar made.",
    ],
  ),
  sec(
    "proscons",
    "Advantages vs Disadvantages",
    "Photosynthesis powers the biosphere — but it is not perfectly efficient.",
    [],
    {
      pros: [
        "Produces oxygen and food for almost all life on Earth.",
        "Removes CO₂ from the atmosphere, slowing climate change.",
        "Runs entirely on free sunlight, water and air.",
      ],
      cons: [
        "Inefficient: plants convert only ~1–2% of sunlight into stored energy.",
        "Needs light — growth stops at night and in deep shade.",
        "Loses water through leaf pores while collecting CO₂ (transpiration).",
      ],
    },
  ),
  sec(
    "usecases",
    "Use Cases & Applications",
    "Beyond the leaf, photosynthesis quietly underpins daily life.",
    [
      "Food & farming — every crop, fruit and vegetable is stored sunlight.",
      "Oxygen supply — ocean phytoplankton alone produce roughly half of Earth's oxygen.",
      "Climate tech — forests and algae farms are used to capture CO₂ at scale.",
      "Biofuels — sugarcane, algae and oilseeds turn sunlight into fuel.",
    ],
  ),
  sec(
    "how",
    "How It Works",
    "Two stages: the light reactions (sunlight stage) and the Calvin cycle (sugar-building stage).",
    [
      "Step 1 — Absorb: chlorophyll in chloroplasts absorbs sunlight, mainly blue and red light (that's why leaves look green).",
      "Step 2 — Split water: light energy splits water molecules, releasing oxygen and energised electrons.",
      "Step 3 — Make energy carriers: ATP and NADPH are produced — like charged batteries.",
      "Step 4 — Build sugar: in the Calvin cycle, CO₂ is fixed using that stored energy to build glucose.",
      "Step 5 — Store & use: glucose is burned for energy, or stored as starch, cellulose (wood!) and fruit sugar.",
    ],
  ),
  sec(
    "history",
    "History",
    "The idea took ~150 years to nail down — one careful experiment at a time.",
    [
      "1640s — Jan Baptist van Helmont: a willow gained ~74 kg while the soil lost almost nothing → plants don't eat soil.",
      "1771 — Joseph Priestley: a mint plant 'restored' air in a sealed jar that a candle/mouse had spoiled → plants release oxygen.",
      "1796 — Jan Ingenhousz: only green parts in sunlight do this → light is essential.",
      "1862 — Julius von Sachs: identified starch as the first visible product inside leaves.",
      "1905–1950s — Calvin, Benson & Bassham mapped the full carbon-fixation cycle (Nobel Prize 1961).",
    ],
  ),
  sec(
    "niche",
    "Niche Knowledge",
    "The details most textbooks skip.",
    [
      "Ocean phytoplankton (Prochlorococcus) may produce up to ~20% of Earth's oxygen — and it was only described in 1988.",
      "Rubisco, the enzyme that grabs CO₂, is probably the most abundant protein on the planet — and it's famously slow and error-prone.",
      "Trees can link to fungi ('wood wide web') and share sugars/resources with neighbours through root networks.",
      "Some sea slugs steal chloroplasts from algae and photosynthesise themselves for months — 'kleptoplasty'.",
    ],
  ),
  sec(
    "summary",
    "Revision Summary",
    "Photosynthesis = sunlight + water + CO₂ → glucose + oxygen, using chlorophyll. C3/C4/CAM are strategies for handling CO₂ and water. It feeds the planet, makes our oxygen, and removes CO₂ — but slowly (~1–2% efficient).",
    [
      "One-line formula: 6CO₂ + 6H₂O + sunlight → C₆H₁₂O₆ + 6O₂.",
      "Remember: light reactions make ATP/NADPH; the Calvin cycle makes sugar.",
    ],
  ),
];

const UPI: Breakdown["sections"] = [
  sec(
    "core",
    "Core Answer",
    "UPI (Unified Payments Interface) is India's instant payment system that lets you send money from one bank account to another using just a phone — any time, in seconds, usually for free. Think of it as one common language that connects all banks and payment apps (GPay, PhonePe, Paytm…) so they can talk to each other.",
    [
      "It moved ₹20+ lakh crore worth of payments in a single month (2024–25 scale) — the world's largest real-time payment system by volume.",
      "You never pay a middleman again: money goes bank-to-bank directly.",
    ],
  ),
  sec(
    "types",
    "Types & Categories",
    "You can pay in four main ways, depending on what you have handy.",
    [
      "QR code — scan the shop's code and pay (most common for small purchases).",
      "UPI ID (VPA) — a name like yourname@okaxis; share it to receive money.",
      "Phone number — pay any contact linked to their bank.",
      "UPI Lite / Lite X — on-device wallet for tiny payments (₹500 and below) that works even offline-ish, no PIN per payment.",
    ],
  ),
  sec(
    "examples",
    "Worked Examples",
    "Three everyday situations:",
    [
      "Example 1 — chai for ₹20: scan the tapri's QR, enter 20, confirm with UPI PIN → done in ~3 seconds, no cash/change needed.",
      "Example 2 — splitting rent: send ₹7,500 to a roommate's UPI ID at 11pm on a Sunday — it lands instantly, banks don't sleep.",
      "Example 3 — no smartphone? A RuPay card with tap-and-pay (NFC) settles over UPI rails at a metro gate.",
    ],
  ),
  sec(
    "proscons",
    "Advantages vs Disadvantages",
    "UPI changed how India pays — but instant and free has trade-offs.",
    [],
    {
      pros: [
        "Instant, 24×7, bank-to-bank — no waiting for clearing days.",
        "Free for person-to-person payments; works on any app/bank (interoperable).",
        "Inclusive: a ₹10 payment works exactly like a ₹1 lakh payment.",
      ],
      cons: [
        "Fraud risk: social-engineering scams trick users into revealing PIN/QR approvals (receiving money never needs a PIN).",
        "Downtime & limits: bank servers occasionally fail; per-transaction caps apply.",
        "Privacy: transaction trails are detailed and permanent.",
      ],
    },
  ),
  sec(
    "usecases",
    "Use Cases & Applications",
    "UPI is rails, and apps build on top of it.",
    [
      "Retail & kirana stores — QR acceptance replaced card machines.",
      "Transit — FASTag tolls, metro & bus payments.",
      "Credit on UPI — RuPay credit cards linked to UPI for rewards + credit line.",
      "Global — UPI accepted in several countries (UAE, Singapore, France…) for Indian travellers.",
      "Government — direct benefit transfers, subsidies, fees without cash handling.",
    ],
  ),
  sec(
    "how",
    "How It Works",
    "Behind the 3-second payment, five systems shake hands:",
    [
      "Step 1 — App creates a Intent/collect request with your UPI ID or scanned QR details.",
      "Step 2 — Your PSP app (GPay/PhonePe) asks your bank (via NPCI) to verify payee + balance.",
      "Step 3 — NPCI routes the message to the receiver's bank through UPI's switch.",
      "Step 4 — Receiver's bank credits the account; both sides get instant confirmation.",
      "Step 5 — Settlement happens between banks later; IMPS rails/batch netting keep banks whole.",
    ],
  ),
  sec(
    "history",
    "History",
    "From idea to world's biggest payment network in under a decade.",
    [
      "2016 — NPCI launches UPI (Aug 2016) with 21 banks; early growth is slow.",
      "2017–18 — Platform wars: GPay, PhonePe, Paytm scale QR payments massively.",
      "2020 — UPI crosses 1 billion transactions/month; COVID pushes everyone digital.",
      "2022 — Cross-border linkages begin (PayNow, Singapore); 10 billion/month by 2023–24.",
      "2024+ — UPI Lite, credit-line-on-UPI, and offline payments extend reach.",
    ],
  ),
  sec(
    "niche",
    "Niche Knowledge",
    "Operator-grade details most users never hear.",
    [
      "NPCI is a non-profit owned by 56 banks — unlike Visa/Mastercard, UPI's switch is a public utility.",
      "UPI numbers are routed by Virtual Payment Address (VPA) — the @handle maps to a real account privately.",
      "Zero MDR on person-to-person: the government absorbs ecosystem costs to keep it free — models elsewhere charge 1–3%.",
      "Success rates hover ~99% — measured per attempt across banks, apps and NPCI switch, an engineering feat at 10B+ txns/month.",
    ],
  ),
  sec(
    "summary",
    "Revision Summary",
    "UPI = instant, free, interoperable bank-to-bank payments by phone (QR / ID / number / Lite). NPCI switches between all apps & banks; settlement happens later. Strengths: speed & inclusion. Watch-out: PIN scams — receiving money never needs a PIN.",
    [
      "Remember the rule: PIN only to SEND/pay, never to receive.",
      "One system, every app: interoperability is the whole point.",
    ],
  ),
];

export function findSample(topic: string): Breakdown["sections"] | null {
  const t = topic.toLowerCase();
  if (t.includes("photosynthesis")) return PHOTOSYNTHESIS;
  if (t.includes("upi") || t.includes("unified payments")) return UPI;
  return null;
}

/** Generic scaffold used when no Sarvam key / topic unknown (demo mode). */
export function buildFallbackBreakdown(
  topic: string,
  level: string,
  languageCode: string,
): Breakdown {
  const sample = findSample(topic);
  const sections =
    sample ??
    ([
      sec(
        "core",
        "Core Answer",
        `${topic} is best understood layer by layer. This demo breakdown is a scaffold — add a Sarvam API key (see .env.example) and Sarvam 105B will generate the real content for any topic, in your chosen language.`,
        [
          "Core definition — what it is, in one plain sentence.",
          "Why it matters — who uses it and what problem it solves.",
        ],
      ),
      sec("types", "Types & Categories", "Main kinds or variants of the topic would appear here.", [
        "Category A — defining feature and a one-line differentiator.",
        "Category B — defining feature and a one-line differentiator.",
      ]),
      sec("examples", "Worked Examples", "Concrete, walked-through examples would appear here.", [
        "Example 1 — a real-world situation, step by step.",
        "Example 2 — the same idea in a different setting.",
      ]),
      sec(
        "proscons",
        "Advantages vs Disadvantages",
        "A balanced two-column view would appear here.",
        [],
        { pros: ["Key strength 1.", "Key strength 2."], cons: ["Key limitation 1.", "Key limitation 2."] },
      ),
      sec("usecases", "Use Cases & Applications", "Where this shows up in real life.", [
        "Everyday use — one relatable scenario.",
        "Professional use — how experts apply it.",
      ]),
      sec("how", "How It Works", "The mechanism, as numbered steps.", [
        "Step 1 — the trigger/input.",
        "Step 2 — the core process.",
        "Step 3 — the output/result.",
      ]),
      sec("history", "History", "Origin and key milestones would appear here.", [
        "Origin — where and when it began.",
        "Milestone — the moment it changed.",
      ]),
      sec("niche", "Niche Knowledge", "Lesser-known facts insiders love.", [
        "Gem 1 — a surprising, lesser-known detail.",
        "Gem 2 — a common misconception, corrected.",
      ]),
      sec(
        "summary",
        "Revision Summary",
        `${topic} — the 30-second revision would appear here once generated live.`,
        ["One-line formula/definition to memorise.", "Top 3 points to revise before an exam or interview."],
      ),
    ] as Breakdown["sections"]);

  return {
    topic,
    tagline:
      topic.toLowerCase().includes("photosynthesis")
        ? "How plants turn sunlight into food"
        : topic.toLowerCase().includes("upi")
          ? "India's instant payment rails, explained"
          : `A step-by-step breakdown of ${topic}`,
    language: languageCode === "en-IN" ? "English" : languageCode,
    languageCode,
    level,
    source: "demo",
    generatedAt: new Date().toISOString(),
    sections,
  };
}
