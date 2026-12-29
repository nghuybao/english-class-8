// Đáp án đúng LUÔN viết đầu tiên trong `o` — web tự xáo thứ tự khi hiển thị.
export default {
  id: 'de-01',
  title: 'Đề số 1',
  topic: 'Làng quê, dân tộc Thái, lễ hội làng',
  pics: '🏡 🏮~ 👗',
  minutes: 60,
  parts: [
    {
      type: 'listening',
      script: [
        ['A', 'Hi, Mai. What did you do last weekend?'],
        ['B', 'Hi, Nick. I visited my grandparents in the countryside with my brother.'],
        ['A', 'That sounds nice. How did you get there?'],
        ['B', 'We went by bus. It took about two hours.'],
        ['A', 'What did you do there?'],
        ['B', 'On Saturday morning, we helped my grandfather pick fruit in the orchard. In the afternoon, my brother flew his kite, and I learnt to make bamboo baskets with my grandmother.'],
        ['A', 'Was it difficult?'],
        ['B', 'Yes, at first. But my grandmother is very patient, so I finished a small one before dinner.'],
        ['A', 'Great! Will you go back there soon?'],
        ['B', "I think I'll go back in summer, when I have more free time."],
      ],
      qs: [
        { q: 'Who did Mai go to the countryside with?', o: ['Her brother', 'Her father', 'Nick', 'Her cousin'], skill: 'listening', unit: 2, ex: 'Mai nói: “I visited my grandparents … with my brother.” Ông bà là người được thăm, không phải người đi cùng.' },
        { q: 'How long did the bus trip take?', o: ['About two hours', 'About one hour', 'About three hours', 'About half an hour'], skill: 'listening', unit: 2, ex: '“We went by bus. It took about two hours.”' },
        { q: 'What did Mai learn to do?', o: ['Make bamboo baskets', 'Fly a kite', 'Pick fruit', 'Cook dinner'], skill: 'listening', unit: 1, ex: 'Thả diều là việc của em/anh trai; hái quả là việc cả hai giúp ông. Việc Mai học là “make bamboo baskets”.' },
        { q: 'Why could Mai finish a small basket before dinner?', o: ['Her grandmother was patient.', 'It was easy from the start.', 'Her brother helped her.', 'She had made one before.'], skill: 'listening', unit: 1, ex: '“My grandmother is very patient, so I finished a small one.” Lúc đầu Mai thấy khó (difficult at first).' },
        { q: 'When will Mai probably visit her grandparents again?', o: ['In summer', 'Next weekend', 'At Tet', 'Next month'], skill: 'listening', unit: 2, ex: "“I think I'll go back in summer.”" },
      ],
    },
    {
      type: 'pron',
      qs: [
        { o: ['c[oo]k', 'sch[oo]l', 'f[oo]d', 'b[oo]t'], skill: 'pron', unit: 1, ex: 'cook /kʊk/ đọc là /ʊ/ ngắn. school, food, boot đọc là /uː/ dài.' },
        { o: ['frie[n]d', 'ba[n]k', 'dri[n]k', 'tha[n]k'], skill: 'pron', unit: 5, ex: 'friend đọc là /n/. Chữ n đứng trước âm /k/ (bank, drink, thank) đọc là /ŋ/.' },
      ],
    },
    {
      type: 'stress',
      qs: [
        { o: ['maintain', 'custom', 'harvest', 'leisure'], skill: 'stress', unit: 6, ex: 'mainTAIN nhấn âm 2 (động từ có đuôi -ain). CUStom, HARvest, LEIsure nhấn âm 1.' },
        { o: ['tradition', 'festival', 'ancestor', 'countryside'], skill: 'stress', unit: 5, ex: 'traDItion nhấn âm 2: từ đuôi -tion nhấn vào âm ngay trước nó. Ba từ còn lại nhấn âm 1.' },
      ],
    },
    {
      type: 'grammar',
      qs: [
        { q: 'My sister enjoys ______ handmade cards for her friends.', o: ['making', 'make', 'to make', 'made'], skill: 'gerund', unit: 1, ex: 'enjoy + V-ing. Sau enjoy không dùng to V.' },
        { q: 'Farmers have to work ______ at harvest time than at other times of the year.', o: ['harder', 'more hard', 'more hardly', 'hardest'], skill: 'compare', unit: 2, ex: 'Trạng từ “hard” có một âm tiết nên so sánh hơn là harder. “Hardly” nghĩa là “hầu như không”, khác nghĩa hoàn toàn.' },
        { q: 'Minh wanted to join the chess club, ______ he was too busy with his midterm tests.', o: ['but', 'so', 'or', 'for'], skill: 'compound', unit: 3, ex: 'Hai vế trái ngược nhau (muốn tham gia >< quá bận) nên dùng but.' },
        { q: '“______ do the Tay people live?” – “Mostly in the mountainous areas in the north.”', o: ['Where', 'When', 'Who', 'Why'], skill: 'question', unit: 4, ex: 'Câu trả lời chỉ nơi chốn (in the mountainous areas) nên hỏi bằng Where.' },
        { q: 'There isn’t ______ information about this ethnic group in the book.', o: ['much', 'many', 'a few', 'several'], skill: 'noun', unit: 4, ex: '“Information” không đếm được, câu phủ định, nên dùng much. many, a few và several đi với danh từ đếm được số nhiều.' },
        { q: 'We visited ______ Hung Kings’ Temple in Phu Tho last April.', o: ['the', 'a', 'an', 'Ø (không mạo từ)'], skill: 'article', unit: 5, ex: 'Hung Kings’ Temple là địa điểm duy nhất, đã xác định, nên dùng the.' },
        { q: 'If we ______ our traditional crafts, they will disappear one day.', o: ['don’t preserve', 'won’t preserve', 'didn’t preserve', 'not preserve'], skill: 'cond', unit: 6, ex: 'Câu điều kiện loại 1: If + hiện tại đơn, S + will + V. Vế if không dùng will.' },
        { q: 'The villagers use a ______ to cut and collect rice from their paddy fields quickly.', o: ['combine harvester', 'staircase', 'flute', 'lantern'], skill: 'vocab', unit: 2, ex: 'combine harvester: máy gặt đập liên hợp. staircase: cầu thang; flute: sáo; lantern: đèn lồng.' },
      ],
    },
    {
      type: 'synant',
      qs: [
        { q: 'Choose the word CLOSEST in meaning: The people in my village are very *hospitable*. They always welcome visitors.', o: ['friendly', 'busy', 'strange', 'wealthy'], skill: 'syn', unit: 2, ex: 'hospitable: hiếu khách, gần nghĩa nhất với friendly (thân thiện). Gợi ý trong câu: “always welcome visitors”.' },
        { q: 'Choose the word OPPOSITE in meaning: Preparing for the exam was a *stressful* time for me.', o: ['relaxing', 'difficult', 'tiring', 'important'], skill: 'syn', unit: 3, ex: 'stressful: căng thẳng >< relaxing: thư giãn. Đọc kĩ đề: câu này hỏi từ TRÁI nghĩa.' },
      ],
    },
    {
      type: 'comm',
      qs: [
        { q: 'Lan: “Would you like to go to the village festival with me this Sunday?” – Peter: “______”', o: ['I’d love to. What time shall we meet?', 'Yes, I like.', 'No, I don’t like it.', 'You’re welcome.'], skill: 'comm', unit: 5, ex: 'Lời mời “Would you like to …?” đáp nhận lời bằng “I’d love to.”' },
        { q: 'Nick: “I’ve just won first prize in the school cooking contest!” – Mai: “______”', o: ['Congratulations!', 'Never mind.', 'Good luck!', 'I’m sorry to hear that.'], skill: 'comm', unit: 1, ex: 'Chúc mừng thành tích đã đạt được: Congratulations! “Good luck” dùng trước khi việc xảy ra.' },
      ],
    },
    {
      type: 'error',
      qs: [
        { q: 'Nam [fancies] [to play] board games [with] his cousins [at weekends].', wrong: 1, skill: 'gerund', unit: 1, ex: 'fancy + V-ing. Sửa: to play → playing.' },
        { q: 'My grandfather [speaks] [more slow] [than] my father [does].', wrong: 1, skill: 'compare', unit: 2, ex: 'Bổ nghĩa cho động từ speaks phải dùng trạng từ. Sửa: more slow → more slowly.' },
      ],
    },
    {
      type: 'wordform',
      qs: [
        { q: 'The Thai people are famous for their ______ cloth. (COLOUR)', a: ['colourful', 'colorful'], skill: 'wordform', unit: 4, ex: 'Trước danh từ “cloth” cần tính từ: colourful (sặc sỡ).' },
        { q: 'Life in the countryside is more ______ than life in the city. (PEACE)', a: ['peaceful'], skill: 'wordform', unit: 2, ex: 'Sau be, trong cấu trúc more … than cần tính từ: peaceful (yên bình).' },
        { q: 'Too much ______ from parents can make teenagers feel stressed. (EXPECT)', a: ['expectation'], skill: 'wordform', unit: 3, ex: 'Sau “too much” cần danh từ số ít/không đếm được: expectation (sự kì vọng).' },
        { q: 'Online learning helps students become more ______. (DEPEND)', a: ['independent'], skill: 'wordform', unit: 6, ex: 'Sau become cần tính từ; nghĩa tích cực nên thêm tiền tố in-: independent (tự lập).' },
      ],
    },
    {
      type: 'cloze',
      passage: 'Every spring, people in my village hold a festival to thank the village god for good crops. In the morning, a group of men carry {1} to the temple and pray for good weather. After that, everyone gathers in the yard of the communal house {2} the performances. Young people play traditional games {3} tug of war and bamboo dancing. The festival is also a good chance for family members who work far away to come home and {4} time together. If you visit my village in spring, you {5} the warm atmosphere there.',
      qs: [
        { q: 'Chỗ trống {1}', o: ['offerings', 'livestock', 'homework', 'traffic'], skill: 'vocab', unit: 5, ex: 'offerings: lễ vật, đồ cúng, thứ được mang vào đền để cầu khấn.' },
        { q: 'Chỗ trống {2}', o: ['to watch', 'watch', 'watched', 'for watch'], skill: 'tense', unit: 5, ex: 'Chỉ mục đích dùng to V: gathers … to watch (tụ tập để xem).' },
        { q: 'Chỗ trống {3}', o: ['such as', 'so', 'because', 'although'], skill: 'compound', unit: 5, ex: 'such as + danh từ dùng để nêu ví dụ.' },
        { q: 'Chỗ trống {4}', o: ['spend', 'do', 'take', 'make'], skill: 'vocab', unit: 5, ex: 'Cụm cố định spend time together: dành thời gian bên nhau.' },
        { q: 'Chỗ trống {5}', o: ['will love', 'loved', 'would love', 'loving'], skill: 'cond', unit: 6, ex: 'Điều kiện loại 1: If you visit …, you will love …' },
      ],
    },
    {
      type: 'reading',
      passage: 'The Thai are one of the largest ethnic minority groups in Viet Nam. They live mainly in the north-west, in provinces such as Son La and Dien Bien. Thai people often build their villages near rivers or streams because they need water for their rice fields. They are skilful farmers, and they also raise livestock and catch fish.\n\nThai families traditionally live in stilt houses. The upper floor is for cooking, sleeping and receiving guests. In the past, the space under the house was used to keep animals, but today many families use it to store tools or to weave cloth.\n\nThai women are well known for weaving. Girls usually learn this skill from their mothers at an early age. The Thai also love singing and dancing. At festivals, they hold hands and dance in a circle around a fire. Visitors are always welcome to join *them*.',
      qs: [
        { q: 'What is the passage mainly about?', o: ['The life and culture of the Thai people', 'How to build a stilt house', 'Festivals in Dien Bien', 'Farming in the north-west'], skill: 'reading', unit: 4, ex: 'Bài nói về nơi ở, nhà cửa, nghề dệt, ca múa, tức là đời sống và văn hoá nói chung. Các ý khác chỉ là chi tiết.' },
        { q: 'Why do the Thai often live near rivers or streams?', o: ['They need water for their rice fields.', 'They travel by boat.', 'It is easy to build houses there.', 'They want to attract tourists.'], skill: 'reading', unit: 4, ex: 'Đoạn 1: “because they need water for their rice fields.”' },
        { q: 'According to the passage, which statement is NOT true?', o: ['All Thai families still keep animals under their houses.', 'Thai people cook on the upper floor.', 'Thai girls learn weaving from their mothers.', 'The Thai also catch fish.'], skill: 'reading', unit: 4, ex: 'Đoạn 2: đó là chuyện “in the past”; ngày nay nhiều gia đình dùng chỗ đó để dụng cụ hoặc dệt vải.' },
        { q: 'The word “them” in the last sentence refers to ______.', o: ['the Thai people', 'the visitors', 'the festivals', 'the houses'], skill: 'reading', unit: 4, ex: 'Chủ thể đang nắm tay múa vòng là người Thái; khách được mời tham gia cùng họ.' },
      ],
    },
    {
      type: 'rewrite',
      qs: [
        { q: 'I like reading comics more than watching TV.', o: ['I prefer reading comics to watching TV.', 'I prefer watching TV to reading comics.', 'I like watching TV as much as reading comics.', 'I don’t like watching TV or reading comics.'], skill: 'gerund', unit: 1, ex: 'like A more than B = prefer A to B (cả hai là V-ing).' },
        { q: 'It rained heavily, but the farmers continued to work in the field.', o: ['Although it rained heavily, the farmers continued to work in the field.', 'Because it rained heavily, the farmers continued to work in the field.', 'If it rains heavily, the farmers will continue to work in the field.', 'It rained heavily, so the farmers stopped working in the field.'], skill: 'compound', unit: 3, ex: 'but nối hai vế tương phản = Although + mệnh đề. Không dùng although và but trong cùng một câu.' },
      ],
    },
    {
      type: 'order',
      qs: [
        { words: ['My brother', 'runs', 'faster', 'than', 'his friends'], a: ['My brother runs faster than his friends'], skill: 'compare', unit: 2, ex: 'S + V + trạng từ so sánh hơn + than + …' },
        { words: ['will', 'you', 'miss the bus', 'if', 'you', 'don’t hurry'], a: ['You will miss the bus if you don’t hurry', 'If you don’t hurry you will miss the bus'], skill: 'cond', unit: 6, ex: 'S + will + V + if + S + hiện tại đơn. Có thể đảo vế if lên đầu và thêm dấu phẩy.' },
      ],
    },
  ],
};
