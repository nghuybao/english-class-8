// Hình minh hoạ cho từ. Mỗi mục là các hình cách nhau bằng dấu cách, thêm kí hiệu chuyển động ở cuối:
//   ^ bay lên   v rơi xuống   > sang phải   < sang trái   ~ đung đưa   ! rung   * phập phồng
//   @ xoay   + lớn dần   - nhỏ dần   % gập đôi   = kéo giãn
// ":tên" là hình tự vẽ trong js/pix.js (nhà sàn, cây nêu, cồng chiêng…).
export const PICS = {
  // Unit 1
  leisure: '🛋️ 🎧~ 🍹', bracelet: '📿~ ✋', origami: '📄% :crane~', puzzle: '🧩* 🧩', muscle: '💪*', balance: '🤸~ ⚖️~', resort: '🌴~ 🏨 🏖️',
  kit: '🧰 🔨! ✂️', snowboarding: '🏂> 🏔️', fold: '📄% 👐', fancy: '😍* 🎬', detest: '😖! 🍽️', prefer: '👍* 🍵+ ☕-', message: '📱 💬^', keen: '🤩* ✈️~',
  fond: '👵 💕^ 🌻', cruel: '😈! 🐶', crazy: '🤪! ⚽@', outdoors: '🌳 🏃> ☀️*', 'keep in touch': '👧 💌> 👦',
  // Unit 2
  harvest: '👨‍🌾 🌾^ 🧺', crop: '🌾~ 🌽~ 🌾~', cattle: '🐃 🐂 🐄', orchard: '🌳 🍎v 🌳', 'paddy field': '🌾~ 🐃> 🌾~', ferry: '⛴️> 🌊~', lighthouse: '🌊~ :lighthouse ⛵~',
  speciality: '🥭 🍰* ⭐', 'combine harvester': '🚜> 🌾- 🌾-', cultivate: '💧v 🌱+ 👩‍🌾', herd: '🧑‍🌾> 🐃> 🐃>', feed: '👧 🌽> 🐔', plough: '🐂> :soil 🌱', load: '📦> 🚚',
  unload: '🚚 📦>', stretch: '🏡 🌾= 🌊', hospitable: '🏡 🤗* 🍵', picturesque: '🖼️ 🏞️ 😍*', vast: '🐜 🏜️=', 'well-trained': '👨‍🌾 🎓* 🏅',
  // Unit 3
  account: '💻 👤 🔑*', expectation: '👪 💭^ 💯*', forum: '👦 💬^ 💬^ 👧', notification: '📱 🔔!', peer: '👦 🤝 👧', pressure: '📚v 😣!', schoolwork: '📚 ✏️~ 📝',
  session: '🏸~ 🕓@', stress: '🤯! 📚', media: '📱 📺 📰', browse: '💻 🔍>', bully: '😠> 😢!', concentrate: '🧠* 🎯', connect: '👩 🌐@ 👨', upload: '📹^ ☁️',
  'log on to': '💻 🔐*', enjoyable: '😄* 🎉', focused: '👀* 📖', mature: '👶 👧 👩+', midterm: '📅 📝*',
  // Unit 4
  'communal house': '👥 :rong 🔥~', 'stilt house': ':stilt 🌲', costume: '👗~ 🧣', feature: '🏠 🔎* ⭐', flute: ':flute~ 🎵^', gong: ':gong! 🎵^', highland: '⛰️ 🏔️ 🌲',
  livestock: '🐄 🐖 🐔', minority: '🔵 🔵 🔵 🔴*', soil: ':soil 🌱+', staircase: ':stairs 👣^', statue: '🗿 📸!', post: ':post 🏠', overlook: '🏠 👀* 🏞️', raise: '👨‍🌾 🐣+ 🐔',
  weave: ':loom 🧶> 🧣', ethnic: '👗 :gong :stilt', folk: '👵 🎶^ 🔥~', terraced: ':terrace 🌾~', wooden: '🌳 🔨! :stilt',
  // Unit 5
  acrobatics: '🎪 🤸@', 'bamboo pole': ':neu~ 🏠', carp: '🐟> 🌊~', ceremony: '🕯️~ 🙏* 👥', contestant: '🙋* 🍚 🏆', 'family reunion': '👨‍👩‍👧 🍲* 👵', lantern: '🏮~ 🏮~',
  longevity: '👴 🎂* 🍜', 'martial arts': '🥋 👊>', monk: '🧘 :pagoda', offering: '🍌 🍎 🕯️~', 'ornamental tree': '🎍 🌸~', 'table manners': '🥢~ 🍚 😊', admire: '😍* 🏮~ ✨',
  'chase away': '🥁! 👻>', pray: '🙏* :pagoda', release: '👐 🕊️^', worship: '🙏 🖼️ 🕯️~', coastal: '🏖️ 🌊~ ⛵~', decorative: '🎀* 🎈~ 🎊',
  // Unit 6
  lifestyle: '🏃> 🥗 😴*', dogsled: '🐕> 🐕> 🛷>', experience: '🎒 🌏@ 🤩', greeting: '👋~ 😊', habit: '🌙 📖 🔁@', igloo: ':igloo ❄️v', impact: '☄️v 🌍!', interaction: '👩 🔄@ 👨',
  musher: '🐕> 🛷> 🧔>', 'street food': '🥖 🍢* 🛵', greet: '👦 🤝* 👩', interact: '👩‍🏫 💬^ 👦', maintain: '🔧~ 🏺', revive: '🥀- 🌹+', serve: '👨‍🍳 🍲>', independent: '🎒 👧> ✈️',
  nomadic: '⛺ 🐪> 🐎>', staple: '🍚* 🍚 🍚', tribal: '⛺ 🔥~ 🥁!', 'in a hurry': '🏃> ⏰!',
};

// Hình gợi nhớ cho từng quy tắc và một câu mẫu để nghe.
export const SKILL_PICS = {
  gerund: ['😍* 🏊> 🎣~', 'I enjoy swimming and fishing.'],
  compare: ['🐢> 🐇>', 'The rabbit runs faster than the turtle.'],
  compound: ['🌧️v 🤔* ☂️+', 'It is raining, so I will take an umbrella.'],
  question: ['🙋! ❓* 💬^', 'Where do they live?'],
  noun: ['🍎 🍎 🍎 💧~', 'How many apples and how much water do you need?'],
  article: ['🐘~ 🍌 ☀️*', 'I saw an elephant, a banana tree and the sun.'],
  future: ['👦 🔮* 🚀^', 'One day I will fly to the moon.'],
  cond: ['🌧️v 🏃> 🏠*', 'If it rains, we will stay at home.'],
  tense: ['🕰️~ 📅 ⏰!', 'Yesterday I went to the market. Today I am studying.'],
  prep: ['📦 🐱* 🎁', 'The cat is in the box.'],
  wordform: ['🎨 🌈* 🦋~', 'Colour. Colourful. Colourfully.'],
  vocab: ['📖 💡* 🧠', 'Do puzzles, make crafts, spend time.'],
  syn: ['☀️* 🌙~', 'Hot and cold are opposites.'],
  comm: ['👧 💬^ 👦', 'Would you like to come? I would love to.'],
  pron: ['👄! 🔊*', 'Wanted. Played. Washed.'],
  stress: ['🥁! 🔊*', 'Community. Tradition. Festival.'],
  reading: ['📖 🔍> 💡*', 'Read the questions first.'],
  listening: ['🎧* 🎵^', 'Listen carefully to the whole sentence.'],
};

// Từ khoá trong câu hỏi → hình. Web tự quét câu hỏi để ghép hình.
const K = {
  '🐃': 'buffalo buffaloes', '🐂': 'cattle livestock', '🐔': 'chicken chickens', '🐐': 'goat', '🐎': 'horse horses', '🐟': 'fish carp', '🐋': 'whale whales', '🐕': 'dogsled dog dogs',
  '🌾': 'rice harvest crop crops paddy field fields farmers', '🍎': 'apple apples fruit', '🥬': 'vegetables', '🌸': 'flower flowers', '🌳': 'tree trees plants orchard', '🏔️': 'mountain mountains mountainous highlands', '🌊': 'river lake sea water rivers',
  '🏠': 'house houses home', '🏫': 'school class lesson', '🏪': 'market shop shops', '🏨': 'hotel', '🏙️': 'city cities', '🏡': 'village countryside villagers', ':pagoda': 'temple pagoda', ':stilt': 'stilt', ':rong': 'communal', ':gong': 'gong gongs',
  '📚': 'homework schoolwork books study studies studying', '📝': 'test tests exam exams midterm quiz', '📖': 'book reading read comics novel', '💻': 'online internet computer wi-fi', '📱': 'phone message messages account media', '🎮': 'game games video', '♟️': 'chess', '🧩': 'puzzle puzzles',
  '🎵': 'music sings singing sing songs', '💃': 'dance dances dancing', '🎨': 'draws drawing craft crafts', '🧶': 'weave weaving cloth scarf', '✂️': 'diy origami paper', '🍳': 'cook cooks cooking', '🍜': 'food meal dinner breakfast lunch noodles', '🍰': 'cake cakes birthday', '🍵': 'tea',
  '🏮': 'lantern lanterns festival festivals', '🧧': 'tet lucky', '🎆': 'fireworks', '👗': 'costume costumes', '🙏': 'pray offerings worship', '🚌': 'bus buses', '🚂': 'train', '🚲': 'bike bicycle', '🌧️': 'rain rains rained raining', '❄️': 'snow igloos arctic winter', '☀️': 'summer sun', '🌙': 'night midnight',
  '👵': 'grandmother grandparents', '👴': 'grandfather', '👨‍👩‍👧': 'family relatives parents', '👧': 'sister daughter girl', '👦': 'brother boy', '👩‍🏫': 'teacher', '🏃': 'run runs hurry faster', '🏸': 'badminton', '⚽': 'football sports', '🛹': 'skateboarding skateboard', '✈️': 'travel tourists trip', '⏰': 'early late earlier later',
  '😣': 'stressed stress pressure worried', '😴': 'sleep tired bed', '🏆': 'prize contest first', '🎁': 'present party',
};
export const WORD_PIC = Object.fromEntries(Object.entries(K).flatMap(([pic, words]) => words.split(' ').map((w) => [w, pic])));
