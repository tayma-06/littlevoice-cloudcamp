// Fictional questions for measuring the assistant's search. They are worded differently from the guide's own examples.
// Thresholds may be tuned on the `tune` half only. The `check` half gives the number to report.
// Each row: question, IDs of the entries that answer it. An empty list means the search should find nothing.
/** @typedef {[string, string[]][]} Rows */

/** @type {{tune: Rows, check: Rows}} */
export const guideQuestions = {
  tune: [
    ['How many wrong PIN attempts are allowed?', ['pin']],
    ['I can’t remember the code for the grown-ups’ section', ['pin']],
    ['My son wants to say a whole sentence, how does he do that?', ['board']],
    ['I’d like to put a photo of our cat on the board', ['add-word']],
    ['How do I fix a spelling mistake in a phrase I made?', ['edit-word']],
    ['Can grandma’s voice play when he taps a picture?', ['tile-recording']],
    ['What can I do when nobody understands what she said?', ['understand', 'reviews', 'dictionary']],
    ['Is there a limit on how many meanings I can teach the interpreter?', ['dictionary']],
    ['Does the camera store pictures of my home?', ['camera']],
    ['I want a step by step morning routine for getting dressed', ['routines']],
    ['The games show too many pictures at once', ['learning']],
    ['Who decides when she moves to a harder level?', ['level-up', 'suggestions', 'goal']],
    ['The speech therapist needs a code from me', ['invite']],
    ['I no longer want the teacher to see our records', ['revoke', 'share-records']],
    ['কতবার ভুল পিন দিলে আটকে যায়?', ['pin']],
    ['পাতা ছেড়ে গেলে কি অভিভাবক পাতা খোলা থাকে?', ['lock']],
    ['একটা বার্তায় কয়টা ছবি দেওয়া যায়?', ['board']],
    ['আমাদের বিড়ালের ছবি বোর্ডে দিতে চাই', ['add-word']],
    ['ভুল বানানের শব্দ ঠিক করব কীভাবে?', ['edit-word']],
    ['দাদির গলা ছবিতে শোনানো যাবে?', ['tile-recording']],
    ['ও যা বলে কেউ বুঝতে পারে না, কী করব?', ['understand', 'reviews', 'dictionary']],
    ['অভিধানে কতগুলো অর্থ রাখা যায়?', ['dictionary']],
    ['ক্যামেরা কি আমার ঘরের ছবি রেখে দেয়?', ['camera']],
    ['সকালে জামা পরার রুটিন বানাতে চাই', ['routines']],
    ['খেলায় একসঙ্গে অনেক ছবি আসে, কমানো যায়?', ['learning', 'comfort']],
    ['কঠিন স্তরে যাওয়ার সিদ্ধান্ত কে নেয়?', ['level-up', 'suggestions', 'goal']],
    ['স্পিচ থেরাপিস্টকে কোড দেব কীভাবে?', ['invite']],
    ['শিক্ষক যেন আর আমাদের তথ্য না দেখেন', ['revoke', 'share-records']],
    ['What’s the weather in Dhaka tomorrow?', []],
    ['How do I cook khichuri?', []],
    ['Which phone has the best battery?', []],
    ['Tell me about the history of the Mughal empire', []],
    ['আজ ঢাকার আবহাওয়া কেমন?', []],
    ['খিচুড়ি কীভাবে রান্না করে?', []],
    ['সবচেয়ে ভালো মোবাইল কোনটা?', []],
    ['বাংলাদেশের রাজধানী কী?', []],
  ],
  check: [
    ['How can I save a file to show the clinic?', ['report']],
    ['Does anything get erased when I switch off history?', ['withdraw', 'history']],
    ['Where is my child’s information stored?', ['privacy']],
    ['After how many days are old activities removed?', ['history']],
    ['I want to wipe everything before giving this laptop away', ['delete']],
    ['We have twins, can both of them use it?', ['children']],
    ['Will it run on a bus with no signal?', ['offline']],
    ['There’s no audio when I press Speak', ['voice']],
    ['She covers her ears, the app is too loud and busy', ['comfort', 'voice']],
    ['Can it remind me at 5 pm to practice?', ['reminder']],
    ['How do I turn the screen into Bengali?', ['language']],
    ['Can this tell me if my daughter has a speech delay?', ['limits']],
    ['Is our text sent to Google?', ['ai', 'privacy']],
    ['What kinds of questions can this helper answer?', ['assistant']],
    ['ক্লিনিকে দেখানোর জন্য ফাইল চাই', ['report']],
    ['ইতিহাস বন্ধ করলে কি সব মুছে যায়?', ['withdraw', 'history']],
    ['বাচ্চার তথ্য কোথায় জমা হয়?', ['privacy']],
    ['পুরোনো কাজ কতদিন পরে মুছে যায়?', ['history']],
    ['ল্যাপটপ বিক্রির আগে সব মুছে ফেলতে চাই', ['delete']],
    ['আমার যমজ বাচ্চা, দুজনই ব্যবহার করতে পারবে?', ['children']],
    ['নেট না থাকলে অ্যাপ চলবে?', ['offline']],
    ['বলো চাপলে কোনো আওয়াজ হয় না', ['voice']],
    ['আওয়াজ বেশি হলে মেয়ে কানে হাত দেয়', ['comfort', 'voice']],
    ['বিকেল ৫টায় অনুশীলনের কথা মনে করাবে?', ['reminder']],
    ['পর্দার লেখা ইংরেজিতে নেব কীভাবে?', ['language']],
    ['আমার ছেলের কথা বলতে দেরি হচ্ছে, এটা কি রোগ?', ['limits']],
    ['আমাদের লেখা কি গুগলে যায়?', ['ai', 'privacy']],
    ['এই সহকারীকে কী ধরনের প্রশ্ন করা যায়?', ['assistant']],
    ['Who won the cricket match yesterday?', []],
    ['How much does a hearing aid cost?', []],
    ['Can you write my job application?', []],
    ['When does the next train leave?', []],
    ['গতকাল ক্রিকেটে কে জিতেছে?', []],
    ['হিয়ারিং এইডের দাম কত?', []],
    ['আমার জন্য একটা চিঠি লিখে দাও', []],
    ['ট্রেন কয়টায় ছাড়বে?', []],
  ],
}

// Two invented documents, one in each language, with questions asked in both. Only meaning search can cross languages.
export const sampleDocuments = [
  {
    id: 'visit',
    title: 'Speech visit summary (fictional)',
    text: `Rumi points to a picture when asked twice. Practise asking for help at snack time for five minutes a day.
Offer two pictures at first and never more than three. Wait ten seconds before giving any help.
Avoid noisy toys during practice. If Rumi turns away, stop and try again later.
The next visit is on 15 January at 10:30 in the morning. Please bring the lunch box and the picture cards.`,
  },
  {
    id: 'school',
    title: 'স্কুলের চিঠি (কাল্পনিক)',
    text: `স্কুলে টিফিনের সময় সকাল ১১টা। বাদাম আনা যাবে না, কারণ ক্লাসে একজনের অ্যালার্জি আছে।
টয়লেটে যেতে চাইলে রুমি নীল কার্ড দেখায়। শিক্ষক তখন তাকে নিয়ে যান।
বৃহস্পতিবার গানের ক্লাস থাকে, সেদিন কানে পরার হেডফোন সঙ্গে দেবেন।
আগামী মাসের ৫ তারিখে অভিভাবকদের সভা হবে।`,
  },
]

/** @type {Rows} */
export const documentQuestions = [
  ['How long should we wait before helping?', ['visit']],
  ['When is the next appointment?', ['visit']],
  ['How many picture choices should I offer?', ['visit']],
  ['সাহায্য করার আগে কতক্ষণ অপেক্ষা করব?', ['visit']],
  ['পরের সাক্ষাৎ কবে?', ['visit']],
  ['টিফিনের সময় কী অনুশীলন করব?', ['visit']],
  ['টয়লেটে যেতে চাইলে রুমি কী দেখায়?', ['school']],
  ['বৃহস্পতিবার কী সঙ্গে দিতে হবে?', ['school']],
  ['অভিভাবকদের সভা কবে?', ['school']],
  ['What food is not allowed at school?', ['school']],
  ['How does Rumi ask for the bathroom at school?', ['school']],
  ['When is the parents’ meeting?', ['school']],
]

// One fictional child. The notes are deliberately in both languages.
export const sampleChild = {
  preferences: {
    topics: 'Boats, cats and drums',
    baseline: 'Uses about ten words',
    notes: 'Bright light is hard',
  },
  goal: {
    skill: 'Asking for help',
    baseline: 'Pulls an adult by the hand',
    target: 'Choose the help picture at snack time',
    reviewDate: '2027-01-20',
    exercises: ['listen', 'story'],
    level: 1,
    ceiling: 2,
    cue: 'picture',
  },
  notes: [
    ['therapist', 'Rumi answered faster after a short pause. Keep the same two pictures this week.'],
    ['caregiver', 'গোসলের সময় রুমি নিজে থেকে “আরও” বলেছে।'],
  ],
  events: [
    ...Array(9).fill({ kind: 'talk', word: 'water' }),
    ...Array(4).fill({ kind: 'talk', word: 'more' }),
    ...Array(3).fill({ kind: 'play' }),
  ],
}

/** @type {Rows} */
export const recordQuestions = [
  ['What target are we working on now?', ['Practice goal']],
  ['On what date is the plan reviewed next?', ['Practice goal']],
  ['Which words does Rumi use the most?', ['Practice summary']],
  ['How many games did we play this week?', ['Practice summary']],
  ['What did the therapist notice about answering?', ['Note · therapist']],
  ['What are Rumi’s favorite topics?', ['About the child']],
  ['রুমির এখনকার লক্ষ্য কী?', ['Practice goal']],
  ['এই সপ্তাহে কয়টি খেলা হয়েছে?', ['Practice summary']],
  ['রুমি কোন শব্দ বেশি ব্যবহার করে?', ['Practice summary']],
  ['থেরাপিস্ট কী লিখেছেন?', ['Note · therapist']],
  ['গোসলের সময় কী হয়েছিল?', ['Note · caregiver']],
  ['রুমির পছন্দের বিষয় কী?', ['About the child']],
]
