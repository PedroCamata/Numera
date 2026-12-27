import type { ReadingStory } from '../../types';

export const RUSSIAN_STORIES: ReadingStory[] = [
  // ==================== A0 (Starter) ====================
  {
    id: 'hello-anna',
    level: 'A0',
    title: 'Привет, я Анна!',
    titleEn: 'Hi, I am Anna!',
    summary: 'A short self-introduction about family, city, and hobbies.',
    paragraphs: [
      'Привет! Меня зовут Анна. Мне двадцать пять лет. Я живу в Москве.',
      'У меня есть семья. Это мама, папа и брат. Мой брат Максим — студент. Он любит спорт и музыку.',
      'Я работаю в офисе. Утром я пью кофе и читаю новости. Я говорю по-русски и по-английски.',
    ],
    englishParagraphs: [
      'Hi! My name is Anna. I am twenty-five years old. I live in Moscow.',
      'I have a family. This is Mom, Dad, and my brother. My brother Maxim is a student. He likes sports and music.',
      'I work in an office. In the morning I drink coffee and read the news. I speak Russian and English.',
    ],
  },
  {
    id: 'my-room',
    level: 'A0',
    title: 'Моя комната',
    titleEn: 'My Room',
    summary: 'Simple descriptions of furniture and everyday objects at home.',
    paragraphs: [
      'Вот моя комната. Она маленькая, но очень светлая. Здесь большое окно и белый стол.',
      'На столе стоит компьютер, лампа и чашка чая. Рядом есть удобный стул и книжный шкаф.',
      'Слева моя кровать. На стене висит красивая картина. Мне очень нравится эта комната.',
    ],
    englishParagraphs: [
      'Here is my room. It is small, but very bright. There is a big window and a white desk here.',
      'On the desk there is a computer, a lamp, and a cup of tea. Nearby there is a comfortable chair and a bookcase.',
      'On the left is my bed. A pretty picture hangs on the wall. I really like this room.',
    ],
  },
  {
    id: 'in-the-cafe',
    level: 'A0',
    title: 'В кафе',
    titleEn: 'At the Café',
    summary: 'Ordering coffee, tea, and a quick snack at a neighborhood café.',
    paragraphs: [
      '— Добрый день! Что вы хотите?',
      '— Здравствуйте! Мне, пожалуйста, один капучино и один круассан.',
      '— С сахаром или без сахара?',
      '— Без сахара, спасибо. И ещё стакан воды.',
      '— Хорошо. Вот ваш заказ. Приятного аппетита!',
    ],
    englishParagraphs: [
      '“Good afternoon! What would you like?”',
      '“Hello! One cappuccino and one croissant for me, please.”',
      '“With sugar or without sugar?”',
      '“Without sugar, thank you. And also a glass of water.”',
      '“Alright. Here is your order. Enjoy your meal!”',
    ],
  },

  // ==================== A1 (Beginner) ====================
  {
    id: 'ordinary-day',
    level: 'A1',
    title: 'Мой обычный день',
    titleEn: 'My Ordinary Day',
    summary: 'Following a weekday routine from waking up to going to sleep.',
    paragraphs: [
      'Обычно я просыпаюсь в семь часов утра. Сначала я принимаю душ и делаю простой завтрак: хлеб с сыром и горячий чай.',
      'В восемь часов я выхожу из дома и иду на остановку. Автобус приезжает быстро, и через двадцать минут я уже на работе.',
      'Днём я обедаю в столовой с коллегами. Вечером я возвращаюсь домой, готовлю ужин и смотрю фильм или звоню маме. В одиннадцать часов я ложусь спать.',
    ],
    englishParagraphs: [
      'Usually I wake up at seven in the morning. First I take a shower and make a simple breakfast: bread with cheese and hot tea.',
      'At eight o’clock I leave the house and walk to the bus stop. The bus arrives quickly, and in twenty minutes I am already at work.',
      'At midday I have lunch in the cafeteria with colleagues. In the evening I return home, cook dinner, and watch a movie or call Mom. At eleven o’clock I go to bed.',
    ],
  },
  {
    id: 'at-the-store',
    level: 'A1',
    title: 'В магазине',
    titleEn: 'At the Grocery Store',
    summary: 'Buying fresh fruit, milk, and bread and paying at the register.',
    paragraphs: [
      'Сегодня суббота, и у меня дома почти нет еды. Я беру сумку и иду в супермаркет около дома.',
      'Сначала я покупаю свежие яблоки, бананы и помидоры. Потом я беру пакет молока, яйца, масло и чёрный хлеб.',
      'На кассе продавец спрашивает: «Пакет нужен?». Я отвечаю: «Нет, спасибо, у меня своя сумка». Я плачу картой и иду домой.',
    ],
    englishParagraphs: [
      'Today is Saturday, and I have almost no food at home. I take a bag and walk to the supermarket near my house.',
      'First I buy fresh apples, bananas, and tomatoes. Then I pick up a carton of milk, eggs, butter, and dark bread.',
      'At the checkout the cashier asks, “Do you need a bag?” I answer, “No, thank you, I have my own bag.” I pay by card and head home.',
    ],
  },
  {
    id: 'way-to-work',
    level: 'A1',
    title: 'Дорога на работу',
    titleEn: 'On the Way to Work',
    summary: 'Commuting by metro during a busy weekday morning.',
    paragraphs: [
      'Каждый будний день я езжу на работу на метро. Станция находится недалеко, нужно идти всего пять минут пешком.',
      'Утром в вагоне всегда много людей. Иногда есть свободное место, и я сижу и слушаю подкаст. Иногда я стою и читаю книгу в телефоне.',
      'Через четыре остановки я выхожу и делаю пересадку на зелёную линию. Вся дорога занимает около сорока минут.',
    ],
    englishParagraphs: [
      'Every weekday I take the metro to work. The station is nearby; you only need to walk five minutes on foot.',
      'In the morning there are always a lot of people in the train car. Sometimes there is a free seat, and I sit and listen to a podcast. Sometimes I stand and read a book on my phone.',
      'After four stops I get off and transfer to the green line. The whole commute takes about forty minutes.',
    ],
  },

  // ==================== A2 (Elementary) ====================
  {
    id: 'weekend-with-friends',
    level: 'A2',
    title: 'Выходные с друзьями',
    titleEn: 'Weekend with Friends',
    summary: 'Making plans with friends for a walk in the park and dinner.',
    paragraphs: [
      'В пятницу вечером мой друг Дима написал мне сообщение: «Погода отличная! Пойдём завтра в парк?». Я сразу согласился, потому что всю неделю сидел в офисе.',
      'В субботу мы встретились около входа в парк в двенадцать часов. Сначала мы долго гуляли вдоль реки, разговаривали о работе и фотографировали осенние деревья.',
      'Потом мы проголодались и зашли в маленькое грузинское кафе рядом с площадью. Мы заказали хачапури, салат и лимонад. Вечер прошёл легко и весело.',
    ],
    englishParagraphs: [
      'On Friday evening my friend Dima sent me a message: “The weather is great! Shall we go to the park tomorrow?” I agreed right away because I had been sitting in the office all week.',
      'On Saturday we met near the park entrance at twelve o’clock. First we walked for a long time along the river, talked about work, and took photos of the autumn trees.',
      'Then we got hungry and dropped into a small Georgian café near the square. We ordered khachapuri, a salad, and lemonade. The evening went by easily and cheerfully.',
    ],
  },
  {
    id: 'at-the-doctor',
    level: 'A2',
    title: 'У врача',
    titleEn: 'At the Doctor’s',
    summary: 'Explaining cold symptoms and getting simple advice at a clinic.',
    paragraphs: [
      'Вчера вечером у меня поднялась температура и заболело горло. Утром я решил не идти на работу и записался к врачу в поликлинику.',
      'В кабинете доктор внимательно меня осмотрел и спросил, давно ли я плохо себя чувствую. Я объяснил, что кашель и усталость начались только вчера.',
      'Врач сказал, что это обычная простуда. Он выписал лекарство от горла и посоветовал три дня отдыхать, много спать и пить тёплый чай с мёдом и лимоном.',
    ],
    englishParagraphs: [
      'Yesterday evening my temperature went up and my throat started hurting. In the morning I decided not to go to work and booked an appointment with a doctor at the clinic.',
      'In the office the doctor examined me carefully and asked how long I had been feeling unwell. I explained that the cough and fatigue started only yesterday.',
      'The doctor said it was an ordinary cold. He prescribed medicine for the throat and advised resting for three days, sleeping a lot, and drinking warm tea with honey and lemon.',
    ],
  },
  {
    id: 'new-apartment',
    level: 'A2',
    title: 'Квартира в новом городе',
    titleEn: 'An Apartment in a New City',
    summary: 'Searching for and choosing a quiet, sunny apartment to rent.',
    paragraphs: [
      'Месяц назад я переехал в новый город и начал искать квартиру. Мне хотелось найти тихое место недалеко от центра, где удобно ходить пешком.',
      'Сначала я посмотрел три варианта. Первая квартира была слишком дорогой, а во второй был очень шумный двор. Третья квартира сразу мне понравилась.',
      'Она находится на четвёртом этаже, окна выходят в зелёный сад. В квартире есть новая кухня, стиральная машина и быстрый интернет. Теперь я постепенно покупаю вещи для дома.',
    ],
    englishParagraphs: [
      'A month ago I moved to a new city and started looking for an apartment. I wanted to find a quiet place not far from the center where it is convenient to walk.',
      'At first I looked at three options. The first apartment was too expensive, and the second had a very noisy courtyard. I liked the third apartment immediately.',
      'It is on the fourth floor, and the windows face a green garden. The apartment has a new kitchen, a washing machine, and fast internet. Now I am gradually buying things for the home.',
    ],
  },

  // ==================== B1 (Intermediate) ====================
  {
    id: 'dinner-for-family',
    level: 'B1',
    title: 'Ужин для семьи',
    titleEn: 'Dinner for the Family',
    summary: 'Preparing a homemade Sunday meal and catching up around the table.',
    paragraphs: [
      'В это воскресенье к нам в гости приехали родители, и я решил приготовить ужин самостоятельно. Ещё утром я составил список продуктов и сходил на рынок за свежими овощами и зеленью.',
      'Пока картофель запекался в духовке, я нарезал салат из огурцов, помидоров и красного лука. К сожалению, я забыл купить соль у дома, поэтому пришлось быстро зайти к соседке.',
      'Когда все сели за стол, дома сразу стало тепло и шумно. Мама похвалила блюдо и спросила рецепт, а потом мы долго пили чай с яблочным пирогом и вспоминали летние поездки.',
    ],
    englishParagraphs: [
      'This Sunday my parents came to visit us, and I decided to cook dinner myself. Earlier in the morning I made a grocery list and went to the market for fresh vegetables and herbs.',
      'While the potatoes were baking in the oven, I chopped a salad of cucumbers, tomatoes, and red onion. Unfortunately, I forgot to buy salt near the house, so I had to quickly pop over to my neighbor’s.',
      'When everyone sat down at the table, the house immediately felt warm and lively. Mom praised the dish and asked for the recipe, and afterwards we spent a long time drinking tea with apple pie and reminiscing about summer trips.',
    ],
  },
  {
    id: 'unexpected-meeting',
    level: 'B1',
    title: 'Неожиданная встреча',
    titleEn: 'An Unexpected Meeting',
    summary: 'Bumping into a former classmate after five years and catching up.',
    paragraphs: [
      'Вчера после работы я стоял в очереди в книжном магазине и вдруг услышал знакомый голос. Я обернулся и увидел свою одноклассницу Катю, которую не видел почти пять лет.',
      'Сначала мы оба удивились, а потом обрадовались и решили зайти в соседнюю кофейню на полчаса. Оказалось, что Катя недавно вернулась из командировки и теперь работает дизайнером.',
      'Время пролетело незаметно. Мы обменялись новыми номерами телефонов и договорились, что обязательно увидимся снова, чтобы спокойно поговорить и показать друг другу фотографии.',
    ],
    englishParagraphs: [
      'Yesterday after work I was standing in line at a bookstore when I suddenly heard a familiar voice. I turned around and saw my classmate Katya, whom I had not seen for almost five years.',
      'At first we were both surprised, and then we were delighted and decided to stop by the café next door for half an hour. It turned out that Katya had recently returned from a business trip and now works as a designer.',
      'Time flew by unnoticed. We exchanged new phone numbers and agreed that we would definitely meet up again to talk peacefully and show each other photos.',
    ],
  },
  {
    id: 'weekend-train-trip',
    level: 'B1',
    title: 'Поездка на поезде',
    titleEn: 'A Weekend Train Trip',
    summary: 'Traveling overnight to another city to relax and explore.',
    paragraphs: [
      'Когда хочется отдохнуть от городской суеты, я стараюсь уехать хотя бы на пару дней в другой город. В этот раз я заранее купил билет на ночной поезд и собрал небольшой рюкзак.',
      'На вокзале я нашёл свой вагон, положил вещи на полку и взял у проводника горячий чай в стакане. За окном постепенно темнело, и поезд мягко покачивался на рельсах.',
      'Рано утром мы прибыли в тихий исторический город. Весь день я гулял по узким улочкам, зашёл в небольшой музей и пообедал у реки. Хотя поездка была короткой, я вернулся домой с хорошим настроением.',
    ],
    englishParagraphs: [
      'When I want to take a break from the city rush, I try to get away for at least a couple of days to another city. This time I bought a ticket for the overnight train in advance and packed a small backpack.',
      'At the train station I found my carriage, put my things on the rack, and got hot tea in a glass from the attendant. Outside the window it gradually grew dark, and the train swayed gently on the rails.',
      'Early in the morning we arrived in a quiet historic town. All day I wandered along the narrow streets, visited a small museum, and had lunch by the river. Even though the trip was short, I returned home in a great mood.',
    ],
  },
];
