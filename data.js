const DEFAULT_AVATAR = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><rect width='100' height='100' fill='%232c203b'/><text x='50' y='58' font-size='36' text-anchor='middle' fill='%23ffd166'>👑</text></svg>";

const MINI_REWARDS = [
  "a custom golden RuPaul bobblehead and bragging rights",
  "first pick of fabric stations and mannequin heads in the workroom",
  "a VIP lounge snack platter and an extra 15 minutes of mirror time",
  "the power to assign everyone's rehearsal and performance order",
  "a fierce new pair of rhinestone sunglasses and a phone call home",
  "the advantage of pairing up teams for the main challenge"
];

const MAXI_CHALLENGES = [
  { title: "Grand Entrance & Talent Extravaganza", type: "Performance" },
  { title: "The Rusical: Herstory Remix", type: "Acting & Choreography" },
  { title: "Snatch Game", type: "Improv & Comedy" },
  { title: "Unconventional Materials Design Ball", type: "Design" },
  { title: "Girl Groups: Main Pop Vocalists", type: "Music & Lyrics" },
  { title: "The Roast of the Judges", type: "Comedy" },
  { title: "Makeover: Family Resemblance", type: "Design & Chemistry" },
  { title: "Branded Commercials & Infomercials", type: "Comedy & Branding" },
  { title: "Acting Challenge: Daytime Soap Melodrama", type: "Acting" }
];

const RUNWAY_THEMES = [
  "Neon Cyber-Couture",
  "Night of a Thousand Pop Icons",
  "Gothic Victorian Royalty",
  "Camp Avant-Garde",
  "Liquid Gold & Metallics",
  "Sci-Fi Villainess",
  "Angels & Demons",
  "2-in-1 Reveal Extravaganza",
  "Best Drag Eleganza"
];

const DEFAULT_LIP_SYNC_SONGS = [
  "Toxic — Britney Spears",
  "Bad Romance — Lady Gaga",
  "Levitating — Dua Lipa",
  "I Will Survive — Gloria Gaynor",
  "Vogue — Madonna",
  "Run Away With Me — Carly Rae Jepsen",
  "Into You — Ariana Grande",
  "Physical — Dua Lipa",
  "Since U Been Gone — Kelly Clarkson",
  "Hung Up — Madonna"
];

const DIALOGUE_POOLS = {
  entrances: [
    (q, p) => `${q.name} struts through the doorway serving pure ${q.vibe || "star power"}, striking a pose before ${p.sub} claims a station.`,
    (q, p) => `${q.name} enters with a deadpan one-liner that immediately turns heads across the workroom.`,
    (q, p) => `${q.name} walks in looking completely unbothered, sizing up the room as ${p.sub} drops ${p.pos} bags.`,
    (q, p) => `${q.name} makes a theatrical entrance, spinning in the center of the floor before eyeing the competition.`,
    (q, p) => `${q.name} steps into the light with effortless confidence, already calculating ${p.pos} next move.`,
    (q, p) => `${q.name} arrives with a sharp smirk, letting everyone know ${p.sub} did not come here to play safe.`,
    (q, p) => `${q.name} sweeps into the workroom like ${p.sub} already owns the main stage.`,
    (q, p) => `${q.name} pauses at the entrance to let the camera catch every angle before strolling over to the mirrors.`
  ],
  checkin: [
    (q, p) => `${q.name} wipes away the mirror message from last week, determined to lock in a win tonight.`,
    (q, p) => `${q.name} sips ${p.pos} morning coffee quietly, watching to see who is feeling threatened.`,
    (q, p) => `${q.name} stretches by the fabric wall, ready to shake off last episode's critiques.`,
    (q, p) => `${q.name} checks in at the main table, already brainstorming how to stand out in ${q.vibe || "the main challenge"}.`,
    (q, p) => `${q.name} trades knowing glances across the room as everyone gathers around the worktable.`,
    (q, p) => `${q.name} adjusts ${p.pos} station setup, visibly hungry to prove ${p.sub} belongs in the endgame.`
  ],
  runwayHigh: [
    (p) => "jaw-dropping couture that stops the judges in their tracks",
    (p) => "a razor-sharp silhouette with immaculate detailing from head to toe",
    (p) => "high-fashion drama with a reveal that gets an audible gasp from the panel",
    (p) => "editorial perfection tailored to the inch"
  ],
  runwayMid: [
    (p) => "a polished, cohesive look that hits the theme cleanly",
    (p) => "a stylish ensemble with strong hair and makeup, though slightly safe",
    (p) => "a well-constructed outfit that sells the fantasy on the walk",
    (p) => "a solid garment elevated by fierce runway attitude"
  ],
  runwayLow: [
    (p) => "a risky silhouette with visible hem issues that divided the panel",
    (p) => "an unfinished concept that feels half-baked under the stage lights",
    (p) => `a confusing mix of textures that swallowed ${p.pos} proportions`,
    (p) => "a last-minute outfit that missed the brief"
  ],
  // Spoiler-free Untucked lines: ONLY references critiqued queens (tops & bottoms) without revealing who is lip-syncing or what the song is!
  untucked: [
    (critiqued, safe) => `Backstage in Untucked, the critiqued group (${critiqued.map(q => `<strong>${q.name}</strong>`).join(', ')}) unpacks every word from the judges while waiting for the final verdict.`,
    (critiqued, safe) => `Tension hangs heavy in the Untucked lounge as <strong>${critiqued[critiqued.length - 1].name}</strong> pushes back against the judges' notes, while <strong>${critiqued[0].name}</strong> tries to stay composed.`,
    (critiqued, safe) => `In Untucked, everyone who was kept on stage reviews their choreography in silence—nobody knows who will be called to lip-sync when the lights dim.`,
    (critiqued, safe) => `Over cocktails in Untucked, ${safe.length ? `<strong>${safe[0].name}</strong> asks` : 'the room debates'} who is in real danger tonight as <strong>${critiqued[critiqued.length - 2]?.name || critiqued[0].name}</strong> and <strong>${critiqued[critiqued.length - 1].name}</strong> quietly brace for the call.`
  ]
};
