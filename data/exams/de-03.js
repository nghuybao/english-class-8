export default {
  id: 'de-03',
  title: 'Đề số 3',
  topic: 'Hà Giang, trò chơi đường phố, đời sống Bắc Cực',
  pics: '⛰️ 🛹> ❄️v',
  minutes: 60,
  parts: [
    {
      type: 'listening',
      script: [
        ['A', 'Welcome back, Emma! How was your trip to Ha Giang?'],
        ['B', 'Amazing! We stayed there for four days.'],
        ['A', 'Did you stay in a hotel?'],
        ['B', 'No, we stayed in a stilt house with a Tay family. It was made of wood, and it was very clean.'],
        ['A', 'What did you see there?'],
        ['B', 'We went to an open-air market. It is held every Sunday. People wear colourful costumes and sell vegetables, animals and handmade cloth.'],
        ['A', 'Did you buy anything?'],
        ['B', 'Yes, I bought a scarf for my mum. The woman who sold it wove it herself.'],
        ['A', 'How about the food?'],
        ['B', 'I loved the five-colour sticky rice. The family taught me how to make it.'],
        ['A', 'Sounds delicious! Can you cook it for our class?'],
        ['B', "I'll try. If I can find the right leaves, I'll make some for the class party on Friday."],
      ],
      qs: [
        { q: 'How long did Emma stay in Ha Giang?', o: ['Four days', 'Five days', 'One week', 'Two days'], skill: 'listening', unit: 4, ex: '“We stayed there for four days.” Số five là món xôi năm màu.' },
        { q: 'Where did Emma stay?', o: ['In a stilt house', 'In a hotel', 'In a tent', 'In a communal house'], skill: 'listening', unit: 4, ex: '“No, we stayed in a stilt house with a Tay family.”' },
        { q: 'When is the open-air market held?', o: ['Every Sunday', 'Every Friday', 'Every day', 'Every Saturday'], skill: 'listening', unit: 4, ex: '“It is held every Sunday.” Friday là ngày liên hoan lớp.' },
        { q: 'What did Emma buy for her mother?', o: ['A scarf', 'A costume', 'Some vegetables', 'Sticky rice'], skill: 'listening', unit: 4, ex: '“I bought a scarf for my mum.”' },
        { q: 'What does Emma need to make the sticky rice for her class?', o: ['The right leaves', 'A bigger kitchen', 'Some handmade cloth', 'Her mother’s help'], skill: 'listening', unit: 4, ex: "“If I can find the right leaves, I'll make some …”" },
      ],
    },
    {
      type: 'pron',
      qs: [
        { o: ['vill[a]ge', '[a]bout', 'sal[a]d', '[a]ccount'], skill: 'pron', unit: 2, ex: 'village /ˈvɪlɪdʒ/: chữ a đọc là /ɪ/. about, salad, account đọc là /ə/.' },
        { o: ['p[u]ll', 'fl[u]te', 'J[u]ne', 'r[u]le'], skill: 'pron', unit: 1, ex: 'pull /pʊl/ đọc là /ʊ/ ngắn. flute, June, rule đọc là /uː/ dài.' },
      ],
    },
    {
      type: 'stress',
      qs: [
        { o: ['connect', 'forum', 'pressure', 'statue'], skill: 'stress', unit: 3, ex: 'conNECT là động từ hai âm tiết nhấn âm 2. FOrum, PREssure, STAtue nhấn âm 1.' },
        { o: ['expectation', 'activity', 'community', 'minority'], skill: 'stress', unit: 4, ex: 'expecTAtion nhấn âm 3 (đuôi -tion). acTIvity, comMUnity, miNOrity nhấn âm 2 (đuôi -ity nhấn âm ngay trước).' },
      ],
    },
    {
      type: 'grammar',
      qs: [
        { q: 'My cousin is really ______ origami. He folds paper animals every evening.', o: ['into', 'fond', 'keen', 'interested'], skill: 'gerund', unit: 1, ex: 'be into something: rất thích. Các từ còn lại thiếu giới từ: fond of, keen on, interested in.' },
        { q: 'The new machine works ______ than the old one, so we can finish the harvest early.', o: ['faster', 'more fast', 'fastly', 'as fast'], skill: 'compare', unit: 2, ex: 'fast vừa là tính từ vừa là trạng từ, so sánh hơn là faster. Không có từ “fastly”.' },
        { q: 'I forgot to log out of my account, ______ my brother could read my messages.', o: ['so', 'or', 'but', 'yet'], skill: 'compound', unit: 3, ex: 'Vế sau là kết quả của vế trước nên dùng so.' },
        { q: '______ do the Ede people often hold the gong festival?', o: ['When', 'What', 'Who', 'Which'], skill: 'question', unit: 4, ex: 'Câu đã đủ chủ ngữ và tân ngữ (hold the gong festival), chỉ thiếu trạng từ thời gian nên dùng When.' },
        { q: 'There is only ______ rice left, so we need to buy some more.', o: ['a little', 'a few', 'many', 'a lot'], skill: 'noun', unit: 4, ex: 'rice không đếm được nên dùng a little. a few, many đi với danh từ đếm được; a lot cần thêm of.' },
        { q: 'It is a custom to give children lucky money at ______ Tet.', o: ['Ø (không mạo từ)', 'the', 'a', 'an'], skill: 'article', unit: 5, ex: 'Không dùng mạo từ trước tên các ngày lễ: at Tet, at Christmas.' },
        { q: '“The phone is ringing.” – “OK, I ______ it.”', o: ['will answer', 'answered', 'answer', 'have answered'], skill: 'future', unit: 6, ex: 'Quyết định đưa ra ngay lúc nói dùng will + V.' },
        { q: 'People in this region live in ______ made of snow when they go hunting in winter.', o: ['igloos', 'lighthouses', 'paddy fields', 'orchards'], skill: 'vocab', unit: 6, ex: 'igloo: lều tuyết. lighthouse: hải đăng; paddy field: ruộng lúa; orchard: vườn cây ăn quả.' },
      ],
    },
    {
      type: 'synant',
      qs: [
        { q: 'Choose the word CLOSEST in meaning: Quan Ho singing is an important *feature* of the festival.', o: ['part', 'mistake', 'price', 'problem'], skill: 'syn', unit: 4, ex: 'feature: nét đặc trưng, phần nổi bật; gần nghĩa nhất với part.' },
        { q: 'Choose the word OPPOSITE in meaning: The view of the terraced fields is really *vast*.', o: ['small', 'wide', 'green', 'famous'], skill: 'syn', unit: 2, ex: 'vast: rộng lớn, bao la >< small. Từ wide là gần nghĩa, đừng chọn nhầm.' },
      ],
    },
    {
      type: 'comm',
      qs: [
        { q: 'Trang: “How about playing marbles after school?” – Mark: “______”', o: ['Sounds great!', 'I’m fine, thanks.', 'Not at all.', 'It’s my pleasure.'], skill: 'comm', unit: 1, ex: 'Đồng ý với lời rủ “How about + V-ing?”: Sounds great!' },
        { q: 'Tourist: “______” – Local man: “Go straight and turn left at the temple.”', o: ['Could you tell me the way to the market?', 'What do you sell at the market?', 'When does the market open?', 'Do you like the market?'], skill: 'comm', unit: 4, ex: 'Câu đáp là chỉ đường nên câu hỏi phải là hỏi đường.' },
      ],
    },
    {
      type: 'error',
      qs: [
        { q: 'How [many] [homework] do you [have to] do [every day]?', wrong: 0, skill: 'noun', unit: 4, ex: 'homework không đếm được. Sửa: many → much.' },
        { q: 'We [will visit] my uncle if we [will have] [enough] time [this] weekend.', wrong: 1, skill: 'cond', unit: 6, ex: 'Vế if dùng hiện tại đơn. Sửa: will have → have.' },
      ],
    },
    {
      type: 'wordform',
      qs: [
        { q: 'Weaving is a ______ craft of many ethnic groups. (TRADITION)', a: ['traditional'], skill: 'wordform', unit: 5, ex: 'Trước danh từ craft cần tính từ: traditional (truyền thống).' },
        { q: 'My father drives more ______ than my uncle. (CAREFUL)', a: ['carefully'], skill: 'wordform', unit: 2, ex: 'Bổ nghĩa cho động từ drives cần trạng từ: carefully.' },
        { q: 'Playing team sports can improve your ______ skills. (COMMUNICATE)', a: ['communication'], skill: 'wordform', unit: 3, ex: 'Cụm danh từ cố định: communication skills (kĩ năng giao tiếp).' },
        { q: 'The ______ of flowers in our house before Tet is my sister’s job. (ARRANGE)', a: ['arrangement'], skill: 'wordform', unit: 5, ex: 'Giữa The và of cần danh từ: arrangement (sự sắp xếp, cắm hoa).' },
      ],
    },
    {
      type: 'cloze',
      passage: 'Not long ago, children in my neighbourhood played outside every afternoon. They skipped rope, flew kites or played hide and seek until their parents called them {1} dinner. Today, many of them prefer {2} video games at home. My aunt says that children used to be fitter and they made friends {3} than children do now. To change this, our community centre {4} a street games club next month. If the weather is fine, the first meeting will take place in the park. I hope that {5} children will join the club and discover how exciting these old games are.',
      qs: [
        { q: 'Chỗ trống {1}', o: ['for', 'at', 'of', 'with'], skill: 'prep', unit: 1, ex: 'call somebody for dinner: gọi ai vào ăn tối.' },
        { q: 'Chỗ trống {2}', o: ['playing', 'play', 'played', 'plays'], skill: 'gerund', unit: 1, ex: 'prefer + V-ing (hoặc to V). Không dùng động từ nguyên thể không to.' },
        { q: 'Chỗ trống {3}', o: ['more easily', 'more easy', 'easier than', 'easily'], skill: 'compare', unit: 2, ex: 'made friends là động từ nên cần trạng từ; có than ở sau nên dùng so sánh hơn: more easily.' },
        { q: 'Chỗ trống {4}', o: ['will open', 'opened', 'has opened', 'was opening'], skill: 'future', unit: 6, ex: 'Dấu hiệu next month → tương lai đơn: will open.' },
        { q: 'Chỗ trống {5}', o: ['many', 'much', 'a little', 'every'], skill: 'noun', unit: 4, ex: 'children là danh từ đếm được số nhiều nên dùng many. every đi với danh từ số ít.' },
      ],
    },
    {
      type: 'reading',
      passage: 'In the far north of Canada and Greenland, winters are long, dark and extremely cold. The Inuit have lived in this region for thousands of years, and their lifestyle has always depended on nature. In the past, they moved from place to place to hunt and fish. When they travelled, they sometimes built igloos for shelter. Dogsleds were their main means of transport over the snow.\n\nToday, life in the Arctic is different. Most Inuit live in modern houses in small towns, and snowmobiles have replaced dogsleds in many places. Children go to school and use the Internet like other teenagers. Food in the shops is expensive because it has to come by plane, so many families still hunt and fish for part of their *diet*.\n\nOlder people worry that the young will forget the old ways. For this reason, some schools now teach the Inuit language, traditional music and even how to drive a dogsled.',
      qs: [
        { q: 'What does the passage mainly discuss?', o: ['How the Inuit lifestyle has changed', 'How to build an igloo', 'Why winters in the Arctic are cold', 'Modern schools in Canada'], skill: 'reading', unit: 6, ex: 'Đoạn 1 nói về quá khứ, đoạn 2 nói về hiện nay, đoạn 3 nói về việc giữ gìn. Mạch chung là sự thay đổi lối sống.' },
        { q: 'Why is food in the shops expensive?', o: ['It is brought there by plane.', 'People hunt too much.', 'There are too many shops.', 'Nobody wants to buy it.'], skill: 'reading', unit: 6, ex: '“… because it has to come by plane.”' },
        { q: 'The word “diet” in paragraph 2 is closest in meaning to ______.', o: ['the food people usually eat', 'a plan to lose weight', 'the clothes people wear', 'a way to travel'], skill: 'reading', unit: 6, ex: 'Ở đây diet là thức ăn hằng ngày. Nghĩa “ăn kiêng” không hợp với việc săn bắt, đánh cá.' },
        { q: 'What do some schools do to keep the old ways alive?', o: ['Teach the Inuit language and music', 'Stop students from using the Internet', 'Build igloos for students', 'Sell traditional food'], skill: 'reading', unit: 6, ex: '“… some schools now teach the Inuit language, traditional music …”' },
      ],
    },
    {
      type: 'rewrite',
      qs: [
        { q: 'My brother is crazy about playing computer games.', o: ['My brother likes playing computer games very much.', 'My brother dislikes playing computer games.', 'My brother doesn’t mind playing computer games.', 'My brother is too busy to play computer games.'], skill: 'gerund', unit: 1, ex: 'be crazy about + V-ing = like doing something very much.' },
        { q: 'Because the Wi-Fi was slow, Mai couldn’t join the online class.', o: ['The Wi-Fi was slow, so Mai couldn’t join the online class.', 'The Wi-Fi was slow, but Mai could join the online class.', 'Mai couldn’t join the online class, so the Wi-Fi was slow.', 'Although the Wi-Fi was slow, Mai joined the online class.'], skill: 'compound', unit: 3, ex: 'Because + nguyên nhân = nguyên nhân, so + kết quả.' },
      ],
    },
    {
      type: 'order',
      qs: [
        { words: ['There are', 'fifty-four', 'ethnic groups', 'in', 'Viet Nam'], a: ['There are fifty-four ethnic groups in Viet Nam'], skill: 'noun', unit: 4, ex: 'There are + số từ + danh từ số nhiều + nơi chốn.' },
        { words: ['My mother', 'cooks', 'better', 'than', 'I do'], a: ['My mother cooks better than I do'], skill: 'compare', unit: 2, ex: 'well là trạng từ bất quy tắc: well → better.' },
      ],
    },
  ],
};
