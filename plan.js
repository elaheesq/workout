/*
  WORKOUT PLAN
  ------------
  Edit this file to change exercises. The app reads everything from here.

  Each exercise:
    id     short unique name for that workout (used to save your weights; don't change it once you've logged weights)
    name   what you see
    room   "Weight room" or "Machine room"
    sets   number of sets
    plus   true if it becomes 4 sets when "Fourth sets" is on in Settings
    reps   rep range shown
    note   short form cue
*/

window.PLAN = {
  ptWarmup: [
    { id: "pt-foam", text: "Wall foam roll for thoracic extension (open the upper back)" },
    { id: "pt-chin", text: "Chin tucks" },
    { id: "pt-band", text: "Resistance band shoulder-blade exercises" }
  ],

  jointPrep: [
    { id: "jp-arms", text: "Arm circles, below shoulder height \u2014 10 each direction" },
    { id: "jp-wall", text: "Wall push-up plus \u2014 10" },
    { id: "jp-bridge", text: "Bodyweight glute bridges \u2014 12\u201315" },
    { id: "jp-swing", text: "Leg swings, front-back and side-side \u2014 10 each way per leg" },
    { id: "jp-catcow", text: "Cat-cow, mid and low back only, head in line \u2014 8" }
  ],

  warmupSets: { id: "ws", text: "Warm-up sets: 1\u20132 light sets of 8\u201310 at about half weight before the first exercise and any new machine" },

  coolDown: {
    upper: [
      { id: "cd-door", text: "Doorway chest stretch, elbows at or below shoulder height" },
      { id: "cd-lat", text: "Lat stretch, hands on a bench, hips back" },
      { id: "cd-child", text: "Child's pose, forehead on mat or towel" },
      { id: "cd-chin", text: "A few chin tucks" }
    ],
    lower: [
      { id: "cd-hipflex", text: "Half-kneeling hip flexor stretch" },
      { id: "cd-ham", text: "Lying hamstring stretch with strap" },
      { id: "cd-fig4", text: "Lying figure-4 glute stretch" },
      { id: "cd-quad", text: "Side-lying quad stretch" }
    ],
    holdNote: "Hold each 20\u201330 seconds, twice per side"
  },

  // dow: 0 = Monday ... 6 = Sunday
  days: [
    {
      dow: 0, id: "upperA", name: "Upper A", rooms: "Weight room, then machine room", cool: "upper",
      exercises: [
        { id: "lat-pulldown", name: "Lat pulldown", room: "Weight room", sets: 3, reps: "10\u201312", note: "Pull to front of chest; eyes forward, don't lean back to look up." },
        { id: "cable-row", name: "Seated cable row", room: "Weight room", sets: 3, reps: "10\u201312", note: "Sit tall, chin lightly tucked; shoulder blades back and down." },
        { id: "lateral-raise", name: "Dumbbell lateral raise (light)", room: "Weight room", sets: 3, reps: "12\u201315", note: "Shoulder height max; no shrug; stop if right arm feels weak or numb." },
        { id: "curl", name: "Cable bar curl", room: "Weight room", sets: 3, reps: "10\u201312", note: "Elbows pinned at sides; no swinging." },
        { id: "pushdown", name: "Rope triceps pushdown", room: "Weight room", sets: 3, reps: "10\u201312", note: "Elbows at sides; eyes forward." },
        { id: "chest-press", name: "Machine chest press", room: "Machine room", sets: 3, plus: true, reps: "10\u201312", note: "Head back on pad; chin not forward. Lighter than Thursday." }
      ]
    },
    {
      dow: 1, id: "lowerA", name: "Lower A", rooms: "Machine room only", cool: "lower",
      exercises: [
        { id: "leg-press", name: "Leg press", room: "Machine room", sets: 3, plus: true, reps: "10\u201312", note: "Lower back stays on pad; don't lock knees." },
        { id: "leg-curl", name: "Seated leg curl", room: "Machine room", sets: 3, plus: true, reps: "10\u201312", note: "Lap pad just above knees." },
        { id: "abduction", name: "Hip abduction machine", room: "Machine room", sets: 3, reps: "12\u201315", note: "Sit back; 2 seconds out, 2 seconds back." },
        { id: "kickback", name: "Cable glute kickback", room: "Machine room", sets: 3, reps: "12 per side", note: "Look at the floor; don't arch low back." },
        { id: "leg-raise", name: "Core: weighted leg raise", room: "Machine room", sets: 3, reps: "8\u201310", note: "Weight over chest, not behind head; low back pressed down; head stays down." },
        { id: "pallof", name: "Core: Pallof press", room: "Machine room", sets: 3, reps: "10 per side", note: "Side-on to cable; press straight out; don't rotate." }
      ]
    },
    { dow: 2, rest: true },
    {
      dow: 3, id: "upperB", name: "Upper B", rooms: "Machine room, then weight room", cool: "upper",
      exercises: [
        { id: "cs-row", name: "Chest-supported row machine", room: "Machine room", sets: 3, plus: true, reps: "10\u201312", note: "Chest on pad; eyes forward." },
        { id: "chest-press", name: "Machine chest press", room: "Machine room", sets: 3, plus: true, reps: "10\u201312", note: "Head back on pad; chin not forward." },
        { id: "reverse-fly", name: "Reverse fly machine", room: "Machine room", sets: 3, reps: "12\u201315", note: "Chest on pad; neck in line." },
        { id: "lateral-raise", name: "Dumbbell lateral raise (light)", room: "Weight room", sets: 3, reps: "12\u201315", note: "Shoulder height max; no shrug." },
        { id: "curl", name: "Cable bar curl", room: "Weight room", sets: 3, reps: "10\u201312", note: "Elbows pinned at sides." },
        { id: "pushdown", name: "Rope triceps pushdown", room: "Weight room", sets: 3, reps: "10\u201312", note: "Elbows at sides; eyes forward." }
      ]
    },
    {
      dow: 4, id: "lowerB", name: "Lower B", rooms: "Weight room, then machine room", cool: "lower",
      exercises: [
        { id: "hip-thrust", name: "Hip thrust machine", room: "Weight room", sets: 3, reps: "10\u201312", note: "Chin tucked; eyes toward knees at top." },
        { id: "leg-ext", name: "Leg extension", room: "Machine room", sets: 3, plus: true, reps: "12", note: "Lower slowly." },
        { id: "leg-curl", name: "Seated leg curl", room: "Machine room", sets: 3, reps: "10\u201312", note: "Lap pad just above knees." },
        { id: "abduction", name: "Hip abduction machine", room: "Machine room", sets: 3, reps: "12\u201315", note: "Sit back; controlled." },
        { id: "toe-taps", name: "Core: weighted toe taps", room: "Machine room", sets: 3, reps: "8 per side", note: "Knees at 90\u00b0; tap one heel at a time." },
        { id: "leg-raise", name: "Core: weighted leg raise", room: "Machine room", sets: 3, reps: "8\u201310", note: "Weight over chest; low back down." }
      ]
    },
    {
      dow: 5, id: "upperC", name: "Upper C", optional: true, rooms: "Weight room only", cool: "upper",
      optionalNote: "Only after Lower B, with Sunday off. Skip if symptoms flare.",
      exercises: [
        { id: "lat-pulldown", name: "Lat pulldown", room: "Weight room", sets: 3, reps: "10\u201312", note: "Pull to front of chest." },
        { id: "cable-row", name: "Seated cable row", room: "Weight room", sets: 3, reps: "10\u201312", note: "Sit tall, chin tucked." },
        { id: "lateral-raise", name: "Dumbbell lateral raise (light)", room: "Weight room", sets: 3, reps: "12\u201315", note: "Shoulder height max." },
        { id: "face-pull", name: "Face pull (light)", room: "Weight room", sets: 3, reps: "15", note: "Rope at eye level; don't push head forward." }
      ]
    },
    { dow: 6, rest: true }
  ]
};
