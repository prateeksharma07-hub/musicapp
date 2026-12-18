export const drills = [
  [
    "Breath & hum",
    [],
    "Shoulders loose. 3 counts easy inhale, 5 counts soft mmm. Breathe normally whenever needed.",
  ],
  [
    "Long Sa",
    [0, 0, 0, 0],
    "Sa suno. Gentle aa for four beats, then rest. Let the jaw hang loose.",
  ],
  [
    "Sargam",
    [0, 2, 4, 5, 7, 5, 4, 2, 0],
    "Har click par ek clear swar. Come straight back to Sa.",
  ],
  [
    "Alankar",
    [0, 2, 4, 2, 4, 5, 4, 5, 7],
    "Three-note groups. Say them first, then sing slowly.",
  ],
  [
    "Palta",
    [0, 4, 2, 5, 4, 7, 5, 2, 0],
    "Imagine the jump before each note. Avoid scooping.",
  ],
  [
    "Full scale",
    [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0],
    "Use the octave only if easy. Take a breath at the top.",
  ],
  [
    "Bhoopali",
    [0, 2, 4, 7, 9, 12, 9, 7, 4, 2, 0],
    "Five swars. Skip Ma and Ni. Pause on Ga during free practice.",
  ],
  [
    "Yaman",
    [-1, 2, 4, 6, 7, 9, 11, 12, 11, 9, 7, 6, 4, 2, 0],
    "Start on lower Ni. Listen closely for tivra Ma. Try Ni Re Ga separately.",
  ],
  [
    "Bhairav",
    [0, 1, 4, 5, 7, 8, 11, 12, 11, 8, 7, 5, 4, 1, 0],
    "Komal Re and Dha. First plain notes, then listen to the slow oscillation in the lesson.",
  ],
  [
    "Free take",
    [],
    "Start with a 5-second hum. Later choose 15–60 seconds of Shayad. Speak, hum, then sing. Replay for phrasing.",
  ],
];
export const taal = {
  Off: [],
  Teental:
    "Dha Dhin Dhin Dha Dha Dhin Dhin Dha Dha Tin Tin Ta Ta Dhin Dhin Dha".split(
      " ",
    ),
  Keherwa: "Dha Ge Na Ti Na Ka Dhi Na".split(" "),
  Dadra: "Dha Dhin Na Dha Tin Na".split(" "),
};
export const weeks = [
  [
    "Find your Sa",
    1,
    "Your home pitch anchors every distance. Baat karne ke baad mmm karo. Match the closest comfortable key, not the video key.",
    "Hold Sa for 4 easy beats in 3 of 5 tries.",
    "jncS5Yceu48",
    "Warm-up",
  ],
  [
    "Steps of swar",
    2,
    "Sa stays home as Re and Ga move away. Hear Sa Re Ga, pause, repeat back without playing along.",
    "Return to Sa without sliding three times.",
    "71N7clpD-EI",
    "Sargam",
  ],
  [
    "Small patterns",
    3,
    "A repeated shape teaches the ear to predict the next note. Group Sa Re Ga, Re Ga Ma, Ga Ma Pa.",
    "Sing three groups at 55 BPM twice.",
    "x3-L91DbWZY",
    "Alankar",
  ],
  [
    "Feel the sam",
    2,
    "Sam is beat one. Count Keherwa in 4+4. Clap on 1, wave on 5, land on Sa at the next 1.",
    "Keep four cycles without adding a beat.",
    "miGhqOAEXx8",
    "Keherwa",
  ],
  [
    "Intervals",
    4,
    "A palta changes note order. Hear the destination silently before Sa–Ga. Mark any jump you slide into.",
    "Repeat four jumps cleanly in two takes.",
    "vCxd8NZ6Uac",
    "Palta",
  ],
  [
    "Octave & laya",
    5,
    "The high Sa doubles frequency. Keep the same vowel. Count Dadra in 3+3, clap 1 and wave 4.",
    "Sing a comfortable ascent and descent, then clap three Dadra cycles.",
    "X4326pHTT34",
    "Dadra",
  ],
  [
    "Bhoopali",
    6,
    "Raga has characteristic movement beyond a scale. Notice missing Ma and Ni. Echo Ga Re Sa, then Ga Pa Dha Pa Ga.",
    "Recognise both missing notes and sing one phrase.",
    "5N7RsI9DZtk",
    "Bhoopali",
  ],
  [
    "Yaman",
    7,
    "Tivra Ma sits one semitone above shuddha Ma. Compare both with the analyzer, then sing lower Ni Re Ga.",
    "Place Ma♯ in two descending phrases.",
    "mDSnb_SZKxY",
    "Yaman",
  ],
  [
    "Bhairav",
    8,
    "Low Re and Dha change the colour. Hear their andolan in the demo. A tuner is only a guide on moving notes.",
    "Name the altered swars and sing a slow return to Sa.",
    "LcD76EOxuQI",
    "Bhairav",
  ],
  [
    "Meend & taal",
    9,
    "A meend joins two pitches continuously. Hold each endpoint first. Count Teental in fours, clap 1, 5, 13 and wave 9.",
    "Land Ga to Re on time in three takes.",
    "m_N-nN6a4io",
    "Meend",
  ],
  [
    "Shayad • phrasing",
    9,
    "Words carry rhythm. Choose two easy phrases from Arijit Singh’s recording. Speak them, mark breaths, then hum in your key.",
    "Record 30 seconds with clear words and easy breaths.",
    "MJyKN-8UncM",
    "Listening",
  ],
  [
    "Build a cover",
    9,
    "Dynamics give words emphasis. Sing one phrase soft and the next at normal volume. Keep pitch steady as volume changes.",
    "Record 45 seconds and recover from one planned pause.",
    "VbLjfCaH-CQ",
    "Song study",
  ],
  [
    "Final six days",
    9,
    "Use the same room and mic distance as Day 1. Compare clarity and timing, then keep your best comfortable take.",
    "Save a 45–60 second cover and write three next-month goals.",
    "MJyKN-8UncM",
    "Recital",
  ],
];
export function plan(d) {
  const w = Math.floor((d - 1) / 7),
    i = (d - 1) % 7,
    [title, id, why, check] = weeks[w];
  const task =
    w === 12
      ? [
          "Choose a key and mark breaths",
          "Isolate the hardest three seconds",
          "Record one rehearsal",
          "Fix a single timing slip",
          "Light run and rest",
          "Record the final cover",
        ][i]
      : [
          "Listen twice, speak the notes, then echo four times",
          "Loop the first three sounds slowly six times",
          "Work backwards from the last three sounds",
          "Clap the rhythm, then sing it on aa",
          "Record two takes and fix one difference",
          "Weekend test • " + check,
          "Light review • compare your first and latest clips. Repeat one missed target",
        ][i];
  return {
    title,
    id,
    why,
    task,
    check,
    w,
    i,
    blocks: [
      [5, 0, "Breath & hum"],
      [10, 1, "Anchor your Sa"],
      [10, -1, "Watch & listen"],
      [15, id, drills[id][0]],
      [15, 9, w === 0 ? "Record a gentle hum" : "Record & compare"],
      [5, -2, "Write one fix"],
    ],
  };
}
