// The guide that the caregiver assistant answers from. Each entry has an ID, titles, example questions and the text,
// in English and Bangla. Example questions help the search and are never shown or sent to a model.
// Names in “quotes” are labels on the screen. server/ask.test.mjs checks that every one of them exists in the app.
/** @typedef {[string, string]} Pair */
/** @type {[string, Pair, Pair, Pair][]} */
const entries = [
  [
    'pin',
    ['Caregiver PIN', 'অভিভাবকের পিন'],
    [
      'How do I set a PIN? I forgot my PIN. Can I reset or change the password?',
      'পিন কীভাবে সেট করব? পিন ভুলে গেছি। পাসওয়ার্ড বদলানো যায়?',
    ],
    [
      'Open “Caregiver Area” and choose a PIN of 4 to 8 digits. The first person to open it sets the PIN, so do this before handing over the device. After five wrong PINs in a row, wait one minute. LittleVoice has no way to recover or change a forgotten PIN, so keep it somewhere safe.',
      '“অভিভাবক” পাতা খুলে ৪ থেকে ৮ সংখ্যার পিন দিন। যিনি প্রথমে খুলবেন তিনিই পিন ঠিক করবেন, তাই শিশুর হাতে ডিভাইস দেওয়ার আগে এটি করুন। পরপর পাঁচবার ভুল পিন দিলে এক মিনিট অপেক্ষা করতে হবে। পিন ভুলে গেলে তা ফিরে পাওয়ার বা বদলানোর উপায় নেই, তাই নিরাপদে লিখে রাখুন।',
    ],
  ],
  [
    'lock',
    ['Locking the caregiver area', 'অভিভাবক পাতা লক করা'],
    ['Why was I logged out? How do I lock the settings?', 'কেন আবার পিন চাইছে? কীভাবে লক করব?'],
    [
      'Choose “Lock & exit” when you finish. The caregiver area also locks when you leave the page, switch to another browser tab, or do nothing for 15 minutes. Enter the PIN to open it again.',
      'কাজ শেষে “লক করে বের হন” চাপুন। পাতা ছাড়লে, ব্রাউজারের অন্য ট্যাবে গেলে বা ১৫ মিনিট কিছু না করলেও অভিভাবক পাতা নিজে থেকে লক হয়। আবার খুলতে পিন দিন।',
    ],
  ],
  [
    'board',
    ['Picture messages', 'ছবি দিয়ে বার্তা'],
    [
      'How does a child make a sentence with pictures? How many pictures fit?',
      'ছবি দিয়ে বাক্য কীভাবে বানায়? কয়টি ছবি ধরে?',
    ],
    [
      'Open “My words” and tap up to six pictures, for example I, Water and Want. “Speak” says the message aloud. “Undo” removes the last picture and “Clear” removes them all. Tap a picture in the message to remove only that one.',
      '“আমার শব্দ” খুলে সর্বোচ্চ ছয়টি ছবি বেছে নিন, যেমন আমি, পানি ও চাই। “বলো” চাপলে বার্তাটি শোনা যাবে। “ফেরাও” শেষ ছবিটি বাদ দেয় আর “মুছো” সব ছবি সরায়। বার্তার কোনো ছবিতে চাপলে শুধু সেটি বাদ যাবে।',
    ],
  ],
  [
    'add-word',
    ['Adding a word or phrase', 'শব্দ বা বার্তা যোগ করা'],
    ['How do I add a new word, phrase or photo to the board?', 'বোর্ডে নতুন শব্দ, বার্তা বা ছবি কীভাবে যোগ করব?'],
    [
      'In “Caregiver Area”, open “Vocabulary”. Enter the phrase, an optional Bangla version, what it sounds like and a symbol, then choose “Add word”. You can attach a JPEG, PNG or WebP photo under 10 MB. A child can have up to 128 added words. Only add phrases you have checked with the child.',
      '“অভিভাবক” পাতায় “শব্দভান্ডার” খুলুন। বার্তা, চাইলে তার বাংলা, যেমন শোনায় এবং একটি প্রতীক দিয়ে “শব্দ যোগ করুন” চাপুন। ১০ এমবির কম জেপিইজি, পিএনজি বা ওয়েবপি ছবিও দেওয়া যায়। একজন শিশুর জন্য সর্বোচ্চ ১২৮টি শব্দ যোগ করা যায়। শিশুর সঙ্গে যাচাই করা বার্তাই যোগ করুন।',
    ],
  ],
  [
    'edit-word',
    ['Editing or removing a word', 'শব্দ বদলানো বা মোছা'],
    ['How do I change or delete a word I added?', 'যোগ করা শব্দ কীভাবে বদলাব বা মুছব?'],
    [
      'In “Vocabulary”, choose “Edit” next to a word to change its phrase, symbol or language. It keeps its photo and its place on the board. Changing the phrase removes its saved recording, so the picture never says the old words. “Remove” deletes the word after you confirm.',
      '“শব্দভান্ডার” অংশে শব্দের পাশে “সম্পাদনা” চেপে বার্তা, প্রতীক বা ভাষা বদলান। ছবি ও বোর্ডের জায়গা আগের মতোই থাকে। বার্তা বদলালে সংরক্ষিত রেকর্ডিং মুছে যায়, যাতে ছবিটি পুরোনো কথা না বলে। “সরান” চেপে নিশ্চিত করলে শব্দটি মুছে যায়।',
    ],
  ],
  [
    'tile-recording',
    ['Recording your voice for a picture', 'ছবির জন্য নিজের কণ্ঠ রেকর্ড করা'],
    [
      'Can the board use my own voice? How do I record audio for a word?',
      'বোর্ডে আমার নিজের কণ্ঠ দেওয়া যায়? শব্দের অডিও কীভাবে রেকর্ড করব?',
    ],
    [
      'First turn on “Microphone” and “Save selected recordings” in “Settings”. Then add the word in “Vocabulary” and choose “Record my voice for this tile”. A clip can be up to four seconds long, and you can play it before adding the word. A recording cannot be added to an existing word, so remove the word and add it again.',
      'আগে “সেটিংস” থেকে “মাইক্রোফোন” ও “বাছাই করা রেকর্ডিং রাখুন” চালু করুন। এরপর “শব্দভান্ডার” অংশে শব্দ যোগ করার সময় “এই ছবির জন্য আমার কণ্ঠ রেকর্ড করুন” চাপুন। একটি রেকর্ডিং সর্বোচ্চ ৪ সেকেন্ডের, যোগ করার আগে শুনে নিতে পারেন। আগে যোগ করা শব্দে পরে রেকর্ডিং দেওয়া যায় না, শব্দটি মুছে আবার যোগ করুন।',
    ],
  ],
  [
    'favorites',
    ['Favorite words', 'পছন্দের শব্দ'],
    ['How do I put the most used words in one place?', 'বেশি ব্যবহার করা শব্দ এক জায়গায় রাখব কীভাবে?'],
    [
      'In “Vocabulary”, go to “Board favorites” and tap a word to add or remove it. The board then shows these words together in a “Favorites” group.',
      '“শব্দভান্ডার” অংশের “বোর্ডের পছন্দের শব্দ” তালিকায় শব্দের ওপর চেপে তা যোগ করুন বা বাদ দিন। বোর্ডের “পছন্দ” ভাগে এই শব্দগুলো একসঙ্গে দেখা যায়।',
    ],
  ],
  [
    'understand',
    ['Understand Me', 'আমাকে বোঝো'],
    [
      'The child said something unclear. How do I find what they mean?',
      'শিশুর কথা অস্পষ্ট। সে কী বলতে চায় কীভাবে বুঝব?',
    ],
    [
      'Open “Understand Me”, type what the child said or speak it, and choose “Find what I mean”. The app looks only at board words and phrases you approved, and shows up to three suggestions. Nothing is spoken until someone confirms one. If nothing fits, the words can be sent to you for review.',
      '“আমাকে বোঝো” খুলে শিশু যা বলেছে তা লিখুন বা বলুন, তারপর “আমার কথা বোঝো” চাপুন। অ্যাপ শুধু বোর্ডের শব্দ ও আপনার অনুমোদিত বার্তার মধ্যে খোঁজে এবং সর্বোচ্চ তিনটি প্রস্তাব দেখায়। কেউ নিশ্চিত না করলে কিছুই বলা হয় না। কোনোটি না মিললে কথাটি পর্যালোচনার জন্য আপনার কাছে পাঠানো যায়।',
    ],
  ],
  [
    'reviews',
    ['Reviewing the child’s words', 'শিশুর কথা পর্যালোচনা'],
    [
      'What are the requests waiting for me? How do I approve them?',
      'অপেক্ষায় থাকা অনুরোধ কী? কীভাবে অনুমোদন দেব?',
    ],
    [
      'When “Understand Me” finds no match, the words can be sent to you. Open “Reviews” in “Caregiver Area”, check the meaning with the child, then choose “Approve” to add it to the board or “Dismiss” to drop it. Up to 50 requests can wait, and each one is deleted after 30 days.',
      '“আমাকে বোঝো” কোনো মিল না পেলে কথাটি আপনার কাছে পাঠানো যায়। “অভিভাবক” পাতায় “পর্যালোচনা” খুলে শিশুর সঙ্গে অর্থ যাচাই করুন। তারপর “অনুমোদন করুন” চেপে বোর্ডে যোগ করুন বা “বাদ দিন” চাপুন। সর্বোচ্চ ৫০টি অনুরোধ অপেক্ষায় থাকতে পারে এবং ৩০ দিন পরে মুছে যায়।',
    ],
  ],
  [
    'dictionary',
    ['Personal speech dictionary', 'ব্যক্তিগত কথার অভিধান'],
    [
      'How do I teach the app my child’s own way of saying things? How many examples does the interpreter need?',
      'শিশুর নিজস্ব উচ্চারণ অ্যাপকে কীভাবে শেখাব? কয়টি নমুনা লাগে?',
    ],
    [
      'The “Interpreter” is a personal speech dictionary for sounds that only familiar people understand. Turn on “Microphone” and “Personal speech dictionary” in “Settings”. Then open “Interpreter”, add a meaning and record at least two separate examples of up to four seconds. It holds up to 20 meanings with 12 examples each.',
      '“কথার অভিধান” শিশুর নিজস্ব উচ্চারণ মনে রাখে, যা কাছের মানুষ ছাড়া অন্যরা বোঝে না। “সেটিংস” থেকে “মাইক্রোফোন” ও “ব্যক্তিগত কথার অভিধান” চালু করুন। এরপর “কথার অভিধান” খুলে একটি অর্থ যোগ করে অন্তত দুটি আলাদা নমুনা রেকর্ড করুন, প্রতিটি সর্বোচ্চ ৪ সেকেন্ডের। এতে ২০টি অর্থ এবং প্রতি অর্থে ১২টি নমুনা রাখা যায়।',
    ],
  ],
  [
    'dictionary-match',
    ['Matching a sound', 'শব্দ মিলিয়ে দেখা'],
    [
      'How does the interpreter guess a meaning? Is it speech recognition?',
      'অভিধান কীভাবে অর্থ আন্দাজ করে? এটি কি কথা থেকে লেখা বানায়?',
    ],
    [
      'In “Interpreter”, record the sound and choose “Find a match”. The app compares it only with this child’s confirmed examples, and it may answer that it is uncertain. You decide every time whether to confirm, correct or reject the result. It does not turn free speech into text and does not train a shared model.',
      '“কথার অভিধান” অংশে শব্দটি রেকর্ড করে “মিল খুঁজুন” চাপুন। অ্যাপ শুধু এই শিশুর নিশ্চিত করা নমুনার সঙ্গে মিলিয়ে দেখে এবং নিশ্চিত না হলে তা জানায়। ফল নিশ্চিত, সংশোধন বা বাতিল করার সিদ্ধান্ত প্রতিবার আপনার। এটি মুক্ত কথা থেকে লেখা বানায় না এবং সবার জন্য কোনো মডেল শেখায় না।',
    ],
  ],
  [
    'games',
    ['Games', 'খেলা'],
    ['Which games are there? Can we play without speaking?', 'কী কী খেলা আছে? কথা না বলে খেলা যায়?'],
    [
      '“Play Together” has eight games: picture match, listen and find, sound practice, follow the clues, big and small, feeling faces, with other people, and look around. A game can be paused, skipped or repeated, and the child can point instead of speaking. Set “Rounds per game” from 1 to 5 in “Settings”.',
      '“একসাথে খেলি” পাতায় আটটি খেলা আছে: ছবি মেলাও, শুনে খুঁজি, ধ্বনি চর্চা, সূত্র ধরে খুঁজি, বড় আর ছোট, মুখের ভাব, সবার সাথে এবং চারপাশে খুঁজি। খেলা থামানো, এড়িয়ে যাওয়া বা আবার করা যায়। কথা না বলে ছবি দেখিয়েও উত্তর দেওয়া যায়। “সেটিংস” থেকে “প্রতি খেলায় রাউন্ড” ১ থেকে ৫ পর্যন্ত ঠিক করুন।',
    ],
  ],
  [
    'camera',
    ['Camera game', 'ক্যামেরার খেলা'],
    [
      'Is the camera safe? What objects can it recognize? Does it record video?',
      'ক্যামেরা কি নিরাপদ? কী কী জিনিস চিনতে পারে? ভিডিও রাখে?',
    ],
    [
      'Turn on “Camera activities” in “Settings”, then open “Look around” under “Play Together”. A small model on this device can name 32 everyday objects, such as a banana, cup or book. Pictures are never saved or sent, people are ignored and a person confirms each suggestion. It makes mistakes, especially in poor light.',
      '“সেটিংস” থেকে “ক্যামেরার কাজ” চালু করে “একসাথে খেলি” পাতায় “চারপাশে খুঁজি” খুলুন। ডিভাইসের ভেতরের ছোট একটি মডেল কলা, কাপ, বইয়ের মতো ৩২টি সাধারণ জিনিস চিনতে পারে। কোনো ছবি রাখা বা পাঠানো হয় না, মানুষ শনাক্ত করা হয় না এবং প্রতিটি উত্তর একজন মানুষ নিশ্চিত করেন। এটি ভুল করতে পারে, বিশেষ করে কম আলোতে।',
    ],
  ],
  [
    'stories',
    ['Stories', 'গল্প'],
    [
      'How do we make our own story? Where are saved stories kept?',
      'নিজেদের গল্প কীভাবে বানাব? রাখা গল্প কোথায় থাকে?',
    ],
    [
      'Open “Tell a Story” and pick a story, or use “Create my story” to choose the friend, place and mood yourself. “Read aloud” reads the page. “Save” keeps a story in this browser, but only while “Practice history” is on. Otherwise it lasts until the page is closed.',
      '“গল্প বলি” খুলে একটি গল্প বেছে নিন, অথবা “আমার গল্প বানাও” দিয়ে বন্ধু, জায়গা ও মেজাজ নিজে ঠিক করুন। “শোনো” চাপলে পাতাটি পড়ে শোনায়। “রাখি” চাপলে গল্প এই ব্রাউজারে থাকে, তবে শুধু “অনুশীলনের ইতিহাস” চালু থাকলে। তা না হলে পাতা বন্ধ করলে গল্প থাকে না।',
    ],
  ],
  [
    'routines',
    ['Daily routines', 'রোজকার রুটিন'],
    ['How do I create a bedtime or school routine with steps?', 'ঘুমের বা স্কুলের রুটিন ধাপে ধাপে কীভাবে বানাব?'],
    [
      '“Everyday Adventures” shows daily tasks step by step, with something to say at each step. To make your own, open “Routines” in “Caregiver Area” and choose “New routine”. You can keep up to eight routines with up to eight steps each.',
      '“রোজকার অভিযান” পাতায় প্রতিদিনের কাজ ধাপে ধাপে দেখানো হয়, প্রতি ধাপে বলার মতো একটি কথা থাকে। নিজের রুটিন বানাতে “অভিভাবক” পাতায় “রুটিন” খুলে “নতুন কাজ” চাপুন। সর্বোচ্চ আটটি রুটিন রাখা যায়, প্রতিটিতে সর্বোচ্চ আটটি ধাপ।',
    ],
  ],
  [
    'stars',
    ['Stars and the animal friend', 'তারা ও প্রাণী বন্ধু'],
    [
      'What do the stars mean? How do I change the daily goal? How do we dress up the friend?',
      'তারা মানে কী? প্রতিদিনের লক্ষ্য কীভাবে বদলাব? বন্ধুকে কীভাবে সাজাব?',
    ],
    [
      'A star means the child chose a message or finished an activity. It is not a measure of speech. Set “Daily star goal” from 1 to 10 in “Settings”. In “My stars” the child can choose a puppy, bunny or kitten, dress it up and pick a place. Everything is free to choose.',
      'শিশু কোনো বার্তা বেছে নিলে বা কাজ শেষ করলে একটি তারা পায়। এটি কথা বলার দক্ষতার মাপ নয়। “সেটিংস” থেকে “প্রতিদিনের তারার লক্ষ্য” ১ থেকে ১০ পর্যন্ত ঠিক করুন। “আমার তারা” পাতায় শিশু কুকুরছানা, খরগোশ বা বিড়ালছানা বেছে নিয়ে সাজাতে পারে এবং জায়গা ঠিক করতে পারে। সবই ইচ্ছেমতো বেছে নেওয়া যায়।',
    ],
  ],
  [
    'learning',
    ['Learning profile and challenge level', 'শিখনের প্রোফাইল ও চ্যালেঞ্জের মাত্রা'],
    [
      'The games are too hard or too easy. How do I make them easier? How do I hide a topic?',
      'খেলা বেশি কঠিন বা সহজ। কীভাবে সহজ করব? কোনো বিষয় কীভাবে লুকাব?',
    ],
    [
      '“Learning” in “Caregiver Area” shows likely interests, recurring practice and a challenge level, all worked out by fixed rules. Mark a topic “Favorite”, “Hide” or “Keep”. Set “Challenge level” to “Gentle”, “Steady” or “Stretch”, and games show two, three or four pictures. These are practice estimates, not a measure of learning.',
      '“অভিভাবক” পাতায় “শিখন” খুললে সম্ভাব্য আগ্রহ, বারবার অনুশীলন ও চ্যালেঞ্জের মাত্রা দেখা যায়। এগুলো নির্দিষ্ট নিয়মে হিসাব করা হয়। কোনো বিষয়কে “প্রিয়”, “লুকাই” বা “রাখি” হিসেবে চিহ্নিত করুন। “চ্যালেঞ্জের মাত্রা” “ধীর”, “মাঝারি” বা “কঠিন” করলে খেলায় দুই, তিন বা চারটি ছবি আসে। এটি অনুশীলনের অনুমান, শেখার মাপ নয়।',
    ],
  ],
  [
    'goal',
    ['Setting a practice goal', 'অনুশীলনের লক্ষ্য ঠিক করা'],
    [
      'How do I create or edit a care plan? What does the child see of the plan?',
      'পরিকল্পনা কীভাবে তৈরি বা বদল করব? শিশু পরিকল্পনার কী দেখে?',
    ],
    [
      'In “Caregiver Area”, open “Care plan” and then “Goal”. Enter a skill, starting point, target and review date. Choose the allowed activities, a starting cue, the current level and the highest level you approve, then choose “Save plan”. A new plan replaces the old one. The child sees only the activity, level and cue.',
      '“অভিভাবক” পাতায় “পরিকল্পনা” খুলে “লক্ষ্য” বেছে নিন। দক্ষতা, শুরুর অবস্থা, লক্ষ্য ও পর্যালোচনার দিন লিখুন। অনুমোদিত কাজ, শুরুর ইঙ্গিত, বর্তমান স্তর ও সর্বোচ্চ স্তর ঠিক করে “পরিকল্পনা রাখুন” চাপুন। নতুন পরিকল্পনা আগেরটির জায়গা নেয়। শিশু শুধু কাজ, স্তর ও ইঙ্গিত দেখে।',
    ],
  ],
  [
    'level-up',
    ['Moving to the next level', 'পরের স্তরে যাওয়া'],
    [
      'When does the level go up? What does ready for more mean?',
      'স্তর কখন বাড়ে? পরের স্তরের জন্য প্রস্তুত মানে কী?',
    ],
    [
      'Open “Review” in “Care plan” and mark an attempt “Ready for more at the next level” only after you have watched it. After three such attempts at the current level, the app offers the next one, never above the highest level you approved. The level does not change until an adult approves it. The three-attempt rule has not been clinically tested.',
      '“পরিকল্পনা” থেকে “পর্যালোচনা” খুলুন। নিজে দেখার পরেই একটি প্রচেষ্টাকে “পরের স্তরের জন্য প্রস্তুত” হিসেবে চিহ্নিত করুন। বর্তমান স্তরে এমন তিনটি প্রচেষ্টা হলে অ্যাপ পরের স্তরের প্রস্তাব দেয়, তবে আপনার অনুমোদিত সর্বোচ্চ স্তরের ওপরে নয়। প্রাপ্তবয়স্ক কেউ অনুমোদন না করলে স্তর বদলায় না। তিনটি প্রচেষ্টার নিয়মটি চিকিৎসাবিজ্ঞানের দিক থেকে যাচাই করা হয়নি।',
    ],
  ],
  [
    'suggestions',
    ['Plan suggestions', 'পরিকল্পনার প্রস্তাব'],
    ['Can the app suggest what to do next in the plan?', 'এরপর কী করা উচিত অ্যাপ কি তা প্রস্তাব করতে পারে?'],
    [
      'Under “Care plan” and “Goal”, choose “Suggest next steps”. The app looks at attempts an adult has reviewed and may suggest more or less help, another level, a related activity or a new review date, with the reason. Nothing changes until you choose “Approve”.',
      '“পরিকল্পনা” থেকে “লক্ষ্য” খুলে “পরের ধাপের প্রস্তাব দিন” চাপুন। প্রাপ্তবয়স্ক কেউ যেসব প্রচেষ্টা দেখেছেন, সেগুলোর ভিত্তিতে অ্যাপ বেশি বা কম সহায়তা, অন্য স্তর, কাছাকাছি কোনো কাজ বা পর্যালোচনার নতুন দিন কারণসহ প্রস্তাব করে। “অনুমোদন করুন” না চাপলে কিছুই বদলায় না।',
    ],
  ],
  [
    'notes',
    ['Writing notes', 'মন্তব্য লেখা'],
    [
      'Where do I write an observation? Who can read my notes?',
      'পর্যবেক্ষণ কোথায় লিখব? আমার মন্তব্য কে পড়তে পারে?',
    ],
    [
      'Open “Care plan” and then “Notes” to write an observation of up to 360 characters. A child can have up to 100 notes. Other people cannot read your note until you choose their name beside it.',
      '“পরিকল্পনা” থেকে “মন্তব্য” খুলে সর্বোচ্চ ৩৬০ অক্ষরের পর্যবেক্ষণ লিখুন। একজন শিশুর জন্য ১০০টি পর্যন্ত মন্তব্য রাখা যায়। মন্তব্যের পাশে কারও নাম বেছে না দিলে অন্য কেউ তা পড়তে পারেন না।',
    ],
  ],
  [
    'invite',
    ['Inviting a therapist or caregiver', 'থেরাপিস্ট বা অভিভাবককে আমন্ত্রণ'],
    [
      'How do I share with a therapist, teacher or grandparent? How long does the invitation code last?',
      'থেরাপিস্ট, শিক্ষক বা দাদির সঙ্গে কীভাবে শেয়ার করব? আমন্ত্রণের কোড কতক্ষণ চলে?',
    ],
    [
      'Turn on “Care team invitations” in “Settings”. Then open “Care plan”, choose “Sharing”, enter the adult’s nickname and role, and choose “Create invitation”. Give the code to that therapist or caregiver in private. It works once and expires in 24 hours. They enter it under “Sharing” in their own PIN-protected account on the same LittleVoice server.',
      '“সেটিংস” থেকে “সহায়তাকারীদের আমন্ত্রণ” চালু করুন। “পরিকল্পনা” থেকে “শেয়ার” খুলে ব্যক্তির ডাকনাম ও ভূমিকা দিয়ে “আমন্ত্রণ তৈরি করুন” চাপুন। কোডটি থেরাপিস্ট বা অন্য অভিভাবককে গোপনে দিন। এটি একবারই কাজ করে এবং ২৪ ঘণ্টা পরে বাতিল হয়। তিনি একই লিটলভয়েস সার্ভারে নিজের পিন দেওয়া অ্যাকাউন্টের “শেয়ার” অংশে কোডটি লিখবেন।',
    ],
  ],
  [
    'share-records',
    ['What an invited person can see', 'আমন্ত্রিত ব্যক্তি কী দেখেন'],
    [
      'Can the therapist see everything? How do I choose what to share?',
      'থেরাপিস্ট কি সব দেখতে পান? কী শেয়ার করব কীভাবে বেছে দেব?',
    ],
    [
      'An invited person can see the nickname and goal, change the plan and leave feedback. They see a practice attempt or note only if you choose their name beside it under “Review” or “Notes”. Remove the choice to stop sharing. They cannot open the speech dictionary, settings or other children. Hearing recordings needs a separate permission.',
      'আমন্ত্রিত ব্যক্তি ডাকনাম ও লক্ষ্য দেখতে, পরিকল্পনা বদলাতে এবং মতামত দিতে পারেন। “পর্যালোচনা” বা “মন্তব্য” অংশে পাশে তাঁর নাম বেছে দিলেই শুধু তিনি সেই প্রচেষ্টা বা মন্তব্য দেখেন। শেয়ার বন্ধ করতে নামটি তুলে দিন। তিনি কথার অভিধান, সেটিংস বা অন্য শিশুর তথ্য দেখতে পারেন না। রেকর্ডিং শোনার জন্য আলাদা অনুমতি লাগে।',
    ],
  ],
  [
    'revoke',
    ['Ending someone’s access', 'কারও প্রবেশ বন্ধ করা'],
    [
      'How do I stop sharing with someone or remove a therapist?',
      'কারও সঙ্গে শেয়ার কীভাবে বন্ধ করব? থেরাপিস্টকে কীভাবে বাদ দেব?',
    ],
    [
      'Open “Care plan”, then “Sharing”, and choose “Revoke” beside the person. Turning off “Care team invitations” in “Settings” ends access for everyone. Reports they already downloaded cannot be taken back.',
      '“পরিকল্পনা” থেকে “শেয়ার” খুলে ব্যক্তির পাশে “অনুমতি সরান” চাপুন। “সেটিংস” থেকে “সহায়তাকারীদের আমন্ত্রণ” বন্ধ করলে সবার প্রবেশ বন্ধ হয়। আগে ডাউনলোড করা প্রতিবেদন ফেরত নেওয়া যায় না।',
    ],
  ],
  [
    'report',
    ['Downloading a report', 'প্রতিবেদন নামানো'],
    [
      'Can I print or export a summary for the doctor or therapist?',
      'ডাক্তার বা থেরাপিস্টের জন্য সারাংশ কীভাবে নামাব বা প্রিন্ট করব?',
    ],
    [
      'Open “Care plan” and choose “Download report”. It saves a text file with the goal, app activity, caregiver observations and therapist feedback. Recordings and speech examples are left out. Keep the file private.',
      '“পরিকল্পনা” খুলে “প্রতিবেদন নামান” চাপুন। লক্ষ্য, অ্যাপের কার্যক্রম, অভিভাবকের পর্যবেক্ষণ ও থেরাপিস্টের মতামতসহ একটি লেখার ফাইল নামবে। রেকর্ডিং ও কথার নমুনা এতে থাকে না। ফাইলটি গোপন রাখুন।',
    ],
  ],
  [
    'permissions',
    ['Permissions', 'অনুমতি'],
    ['Where are the permissions? Which ones do I need to turn on?', 'অনুমতি কোথায় দেব? কোনগুলো চালু করা দরকার?'],
    [
      'Every permission is in “Settings” under “Permissions and privacy”, and all of them start off. The picture board, games, stories and routines work without any. Tick what you want and choose “Save permissions”. “Permission history” lists earlier choices.',
      'সব অনুমতি “সেটিংস” পাতার “অনুমতি ও গোপনীয়তা” অংশে আছে এবং শুরুতে বন্ধ থাকে। অনুমতি ছাড়াই ছবির বোর্ড, খেলা, গল্প ও রুটিন চলে। যা দরকার তাতে টিক দিয়ে “অনুমতি সংরক্ষণ করুন” চাপুন। “অনুমতির ইতিহাস” অংশে আগের সিদ্ধান্ত দেখা যায়।',
    ],
  ],
  [
    'withdraw',
    ['Turning off a permission', 'অনুমতি বন্ধ করা'],
    ['What happens to the data if I turn off a permission?', 'অনুমতি বন্ধ করলে তথ্যের কী হয়?'],
    [
      'Turning off a permission permanently deletes what it covers, after you confirm. “Practice history” removes saved activities. “Save selected recordings” removes recordings. “Personal speech dictionary” removes its meanings and examples. “Care team invitations” ends everyone’s access. “Caregiver assistant” removes the documents you added to it.',
      'কোনো অনুমতি বন্ধ করে নিশ্চিত করলে তার তথ্য স্থায়ীভাবে মুছে যায়। “অনুশীলনের ইতিহাস” বন্ধ করলে রাখা কাজ, “বাছাই করা রেকর্ডিং রাখুন” বন্ধ করলে রেকর্ডিং, আর “ব্যক্তিগত কথার অভিধান” বন্ধ করলে তার অর্থ ও নমুনা মুছে যায়। “সহায়তাকারীদের আমন্ত্রণ” বন্ধ করলে সবার প্রবেশ শেষ হয়। “অভিভাবকের সহকারী” বন্ধ করলে সেখানে যোগ করা নথি মুছে যায়।',
    ],
  ],
  [
    'privacy',
    ['Where the data is kept', 'তথ্য কোথায় থাকে'],
    [
      'Is my child’s data private and safe? Is it uploaded to the internet or encrypted?',
      'শিশুর তথ্য কি নিরাপদ ও গোপন? ইন্টারনেটে যায়? এনক্রিপ্ট করা থাকে?',
    ],
    [
      'Records stay on the computer that runs LittleVoice. There is no online account. Recordings, photos, goals, notes and added documents are encrypted. Nicknames, board phrases and review text are stored as readable text. The key is in the same folder, so anyone who copies the whole folder can read everything. Use fictional details in this demo.',
      'যে কম্পিউটারে লিটলভয়েস চলে, তথ্য সেখানেই থাকে। কোনো অনলাইন অ্যাকাউন্ট নেই। রেকর্ডিং, ছবি, লক্ষ্য, মন্তব্য ও যোগ করা নথি এনক্রিপ্ট করা থাকে। ডাকনাম, বোর্ডের বার্তা ও পর্যালোচনার লেখা পড়ার মতো অবস্থায় থাকে। চাবিটি একই ফোল্ডারে থাকায় পুরো ফোল্ডার কপি করলে সব পড়া সম্ভব। এই ডেমোতে কাল্পনিক তথ্য ব্যবহার করুন।',
    ],
  ],
  [
    'history',
    ['Practice history', 'অনুশীলনের ইতিহাস'],
    [
      'How long is the activity log kept? Why are the counts empty?',
      'কাজের হিসাব কতদিন থাকে? সংখ্যা খালি কেন?',
    ],
    [
      'Turn on “Practice history” in “Settings” to keep activities, answers and cues. Records are deleted after 90 days, and only the latest 2,000 are kept. “Activity” in “Caregiver Area” shows counts for today, 7 days or 30 days. While the permission is off, counts cover this session only.',
      'কাজ, উত্তর ও ইঙ্গিত রাখতে “সেটিংস” থেকে “অনুশীলনের ইতিহাস” চালু করুন। ৯০ দিন পরে তথ্য মুছে যায় এবং সর্বশেষ ২,০০০টি রাখা হয়। “অভিভাবক” পাতার “কার্যক্রম” অংশে আজ, ৭ দিন বা ৩০ দিনের হিসাব দেখা যায়। অনুমতি বন্ধ থাকলে শুধু এই সেশনের হিসাব থাকে।',
    ],
  ],
  [
    'delete',
    ['Deleting a child or the account', 'শিশুর তথ্য বা অ্যাকাউন্ট মোছা'],
    [
      'How do I erase everything? Can deleted data be restored from a backup?',
      'সব তথ্য কীভাবে মুছব? মোছা তথ্য কি ফিরে পাওয়া যায়?',
    ],
    [
      'At the bottom of “Settings”, “Delete child” removes the active child with the board, recordings, notes, goals and shared access. “Delete account” removes the PIN and every child. Both are permanent and LittleVoice keeps no backup. Delete before clearing browser cookies, because clearing cookies alone leaves the data on the computer.',
      '“সেটিংস” পাতার নিচে “শিশুর তথ্য মুছুন” চাপলে বর্তমান শিশুর বোর্ড, রেকর্ডিং, মন্তব্য, লক্ষ্য ও শেয়ার মুছে যায়। “অ্যাকাউন্ট মুছুন” চাপলে পিন ও সব শিশুর তথ্য মুছে যায়। দুটিই স্থায়ী, কোনো ব্যাকআপ থাকে না। কুকি মোছার আগে এটি করুন, কারণ শুধু কুকি মুছলে তথ্য কম্পিউটারে থেকে যায়।',
    ],
  ],
  [
    'children',
    ['More than one child', 'একাধিক শিশু'],
    [
      'Can I add a second child? How do I switch between profiles?',
      'আরেকজন শিশু যোগ করা যায়? প্রোফাইল কীভাবে বদলাব?',
    ],
    [
      'One account can hold up to ten child profiles. In “Settings”, type a nickname under “New child” and choose “Add child”. Use “Active child” to switch between them. Each child’s words, records and permissions are separate.',
      'একটি অ্যাকাউন্টে সর্বোচ্চ দশটি শিশুর প্রোফাইল রাখা যায়। “সেটিংস” পাতায় “নতুন শিশু” ঘরে ডাকনাম লিখে “শিশু যোগ করুন” চাপুন। “বর্তমান শিশু” থেকে প্রোফাইল বদলান। প্রত্যেক শিশুর শব্দ, তথ্য ও অনুমতি আলাদা।',
    ],
  ],
  [
    'offline',
    ['Using the app offline', 'অফলাইনে ব্যবহার'],
    [
      'Does it work without internet? What works when there is no connection?',
      'ইন্টারনেট ছাড়া চলে? সংযোগ না থাকলে কী কী কাজ করে?',
    ],
    [
      'Open the app once while its server is running. After that the board, games, stories, built-in routines and packaged audio work without the server or internet. Turn on “Offline board and sync” to keep added words and your routines too, and to send activity later. The interpreter, camera game, sign videos and caregiver area still need the server.',
      'সার্ভার চালু থাকা অবস্থায় অ্যাপটি একবার খুলুন। এরপর সার্ভার বা ইন্টারনেট ছাড়াই বোর্ড, খেলা, গল্প, তৈরি রুটিন ও সঙ্গে দেওয়া অডিও চলবে। যোগ করা শব্দ ও নিজের রুটিনও রাখতে “অফলাইন বোর্ড ও সিঙ্ক” চালু করুন, সংযোগ ফিরলে কাজ জমা হবে। কথার অভিধান, ক্যামেরার খেলা, ইশারার ভিডিও ও অভিভাবক পাতার জন্য সার্ভার লাগে।',
    ],
  ],
  [
    'voice',
    ['No sound or the wrong voice', 'শব্দ না আসা বা ভুল কণ্ঠ'],
    [
      'Why is there no sound? The Bangla voice sounds strange.',
      'শব্দ শোনা যাচ্ছে না কেন? বাংলা কণ্ঠ অদ্ভুত শোনায়।',
    ],
    [
      'Check the device volume and “Volume” in “Settings”. The app speaks with a voice installed on the device, a recording you made for a word, or packaged audio. The packaged clips are computer-made and no speaker has reviewed them. If no voice fits a phrase you added, record your own or show the text on the screen.',
      'ডিভাইসের শব্দ এবং “সেটিংস” পাতার “শব্দের মাত্রা” দেখুন। অ্যাপ ডিভাইসে থাকা কণ্ঠ, শব্দের জন্য আপনার রেকর্ডিং অথবা সঙ্গে দেওয়া অডিও ব্যবহার করে। সঙ্গে দেওয়া অডিও কম্পিউটারে তৈরি, কোনো বক্তা তা যাচাই করেননি। যোগ করা বার্তার জন্য উপযুক্ত কণ্ঠ না থাকলে নিজের কণ্ঠ রেকর্ড করুন বা লেখাটি দেখান।',
    ],
  ],
  [
    'comfort',
    ['Making the screen calmer', 'পর্দা শান্ত রাখা'],
    [
      'The child gets overwhelmed by movement or noise. How do I make pictures bigger?',
      'নড়াচড়া বা শব্দে শিশু অস্থির হয়। ছবি কীভাবে বড় করব?',
    ],
    [
      'If the screen or sound tires the child, open “Settings”. Lower “Volume”, turn on “Reduce motion” or “Large picture buttons”, and choose fewer “Rounds per game”. During an activity, “Break” pauses it.',
      'পর্দা বা শব্দে শিশুর কষ্ট হলে “সেটিংস” খুলুন। “শব্দের মাত্রা” কমান, “নড়াচড়া কমান” বা “বড় ছবির বোতাম” চালু করুন এবং “প্রতি খেলায় রাউন্ড” কমিয়ে দিন। কাজের মাঝে “বিরতি” চাপলে তা থেমে যায়।',
    ],
  ],
  [
    'reminder',
    ['Practice reminder', 'অনুশীলনের কথা মনে করানো'],
    [
      'Can it remind us to practice every day? Will I get a notification?',
      'প্রতিদিন অনুশীলনের কথা মনে করিয়ে দেবে? নোটিফিকেশন আসবে?',
    ],
    [
      'Set a time under “Reminder on Home” in “Settings”. After that time, an open Home page asks once a day whether you would like to practice together. LittleVoice cannot send notifications while it is closed.',
      '“সেটিংস” পাতায় “হোমে মনে করিয়ে দিন” ঘরে সময় দিন। সেই সময়ের পরে হোম পাতা খোলা থাকলে দিনে একবার একসঙ্গে অনুশীলনের কথা মনে করিয়ে দেয়। অ্যাপ বন্ধ থাকলে কোনো নোটিফিকেশন আসে না।',
    ],
  ],
  [
    'language',
    ['Changing the language', 'ভাষা বদলানো'],
    [
      'How do I switch to English or Bangla? Are other languages available?',
      'ইংরেজি বা বাংলায় কীভাবে বদলাব? অন্য ভাষা আছে?',
    ],
    [
      'Use the language button at the top to switch between Bangla and English. “Home language” in “Settings” sets the child’s usual language, and “Tile language” can fix one picture to Bangla or English. There are no other languages yet.',
      'ওপরের ভাষা বোতাম দিয়ে বাংলা ও ইংরেজির মধ্যে বদলান। “সেটিংস” পাতার “বাড়ির ভাষা” শিশুর সাধারণ ভাষা ঠিক করে, আর “ছবির ভাষা” দিয়ে একটি ছবিকে বাংলা বা ইংরেজিতে রাখা যায়। আপাতত অন্য কোনো ভাষা নেই।',
    ],
  ],
  [
    'limits',
    ['What the app cannot do', 'অ্যাপ যা পারে না'],
    [
      'Can it diagnose autism or a speech delay? Can it treat or cure my child? Is this medical advice?',
      'এটি কি অটিজম বা কথা দেরিতে শেখা নির্ণয় করতে পারে? চিকিৎসা করতে পারে? এটি কি ডাক্তারি পরামর্শ?',
    ],
    [
      'LittleVoice does not diagnose or treat any condition and does not measure speech development. Stars and counts show app use only. No speech-language professional has reviewed its exercises, stories or Bangla wording yet. For questions about a child’s speech, health, medicine or progress, ask a qualified professional.',
      'লিটলভয়েস কোনো রোগ নির্ণয় বা চিকিৎসা করে না এবং কথার বিকাশ মাপে না। তারা ও সংখ্যা শুধু অ্যাপের ব্যবহার দেখায়। এর অনুশীলন, গল্প ও বাংলা লেখা এখনো কোনো স্পিচ-ল্যাঙ্গুয়েজ বিশেষজ্ঞ যাচাই করেননি। শিশুর কথা, স্বাস্থ্য, ওষুধ বা অগ্রগতি নিয়ে প্রশ্ন থাকলে যোগ্য বিশেষজ্ঞের সঙ্গে কথা বলুন।',
    ],
  ],
  [
    'mouth-signs',
    ['Mouth pictures and sign language', 'মুখের ছবি ও ইশারা ভাষা'],
    [
      'Why are there no sign language videos? Where are the mouth pictures?',
      'ইশারা ভাষার ভিডিও নেই কেন? মুখের ছবি কোথায়?',
    ],
    [
      'Mouth pictures are unreviewed drafts, so children cannot see them until an administrator records a professional’s review. The sign-language library starts empty. A “Sign” button appears in a message only after an administrator adds a video and publishes it with a reviewer’s name.',
      'মুখের ছবিগুলো এখনো যাচাই না করা খসড়া। প্রশাসক কোনো বিশেষজ্ঞের যাচাই লিপিবদ্ধ না করলে শিশুরা তা দেখতে পায় না। ইশারা ভাষার ভিডিও শুরুতে থাকে না। প্রশাসক ভিডিও যোগ করে যাচাইকারীর নামসহ প্রকাশ করলেই বার্তায় “ইশারা” বোতাম দেখা যায়।',
    ],
  ],
  [
    'problem',
    ['Reporting a mistake', 'ভুল জানানো'],
    ['A picture or translation is wrong. Who do I tell?', 'ছবি বা অনুবাদ ভুল আছে। কাকে জানাব?'],
    [
      'Open “Settings” and use “Report a content problem” for a wrong word, picture, translation or sound. The administrator sees the message without your name. Leave out details about the child.',
      'ভুল শব্দ, ছবি, অনুবাদ বা অডিও পেলে “সেটিংস” পাতার “কোনো ভুল জানান” অংশে লিখুন। প্রশাসক আপনার নাম ছাড়া বার্তাটি দেখেন। শিশুর কোনো তথ্য লিখবেন না।',
    ],
  ],
  [
    'ai',
    ['AI in LittleVoice', 'লিটলভয়েসে এআই'],
    [
      'Which AI models does it use? Does text go to ChatGPT, Gemini or another company?',
      'কোন এআই মডেল ব্যবহার হয়? লেখা কি চ্যাটজিপিটি, জেমিনি বা অন্য কোম্পানিতে যায়?',
    ],
    [
      'LittleVoice works without any AI model. Optional models on this computer can recognize speech, match meaning, reorder suggestions and write assistant answers. The camera model runs in the browser. Text goes to an outside service only if one is configured and you turn on “External text processing” in “Settings”. The assistant never sends your documents or the child’s records outside.',
      'কোনো এআই মডেল ছাড়াই লিটলভয়েস চলে। এই কম্পিউটারে থাকা ঐচ্ছিক মডেল কথা চিনতে, অর্থ মেলাতে, প্রস্তাব সাজাতে এবং সহকারীর উত্তর লিখতে পারে। ক্যামেরার মডেল ব্রাউজারে চলে। বাইরের সেবা ঠিক করা থাকলে এবং আপনি “সেটিংস” থেকে “বাইরের সেবায় লেখা প্রক্রিয়াকরণ” চালু করলেই শুধু লেখা বাইরে যায়। সহকারী আপনার নথি বা শিশুর তথ্য কখনো বাইরে পাঠায় না।',
    ],
  ],
  [
    'assistant',
    ['This assistant', 'এই সহকারী'],
    [
      'What can I ask here? How do I add a document or a therapist’s report?',
      'এখানে কী জিজ্ঞেস করা যায়? নথি বা থেরাপিস্টের রিপোর্ট কীভাবে যোগ করব?',
    ],
    [
      'The assistant answers adults from this guide and shows the source of every answer. Turn on “Caregiver assistant” in “Settings” to add your own documents and to let it search this child’s goal, notes, reviews and practice counts. It holds up to ten text documents of 20,000 characters each. It says when it finds nothing, and it never speaks for the child.',
      'সহকারী এই নির্দেশিকা থেকে বড়দের প্রশ্নের উত্তর দেয় এবং প্রতিটি উত্তরের উৎস দেখায়। নিজের নথি যোগ করতে এবং শিশুর লক্ষ্য, মন্তব্য, পর্যালোচনা ও অনুশীলনের হিসাব খুঁজতে “সেটিংস” থেকে “অভিভাবকের সহকারী” চালু করুন। সর্বোচ্চ দশটি নথি রাখা যায়, প্রতিটি ২০,০০০ অক্ষর পর্যন্ত। কিছু না পেলে তা জানায় এবং শিশুর হয়ে কথা বলে না।',
    ],
  ],
]

export const guide = entries.map(([id, title, asks, text]) => ({ id, title, asks, text }))
