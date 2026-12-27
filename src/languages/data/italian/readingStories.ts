import type { ReadingStory } from '../../types';

export const ITALIAN_STORIES: ReadingStory[] = [
  // ==================== A0 (Starter) ====================
  {
    id: 'ciao-marco',
    level: 'A0',
    title: 'Ciao, sono Marco!',
    titleEn: 'Hi, I am Marco!',
    summary: 'A short introduction about age, city, family, and daily interests.',
    paragraphs: [
      'Ciao! Mi chiamo Marco e ho ventiquattro anni. Vivo a Bologna, una città bella e viva.',
      'La mia famiglia è grande. Ho un fratello, una sorella e un cane piccolo. Mio fratello è studente.',
      'Lavoro in un negozio in centro. La mattina bevo un caffè e leggo le notizie. Parlo italiano e inglese.',
    ],
    englishParagraphs: [
      'Hi! My name is Marco and I am twenty-four years old. I live in Bologna, a beautiful and lively city.',
      'My family is big. I have a brother, a sister, and a small dog. My brother is a student.',
      'I work in a shop downtown. In the morning I drink a coffee and read the news. I speak Italian and English.',
    ],
  },
  {
    id: 'la-mia-casa',
    level: 'A0',
    title: 'La mia casa',
    titleEn: 'My Home',
    summary: 'Simple descriptions of rooms, light, and everyday furniture.',
    paragraphs: [
      'Questa è la mia casa. Non è grande, ma è molto luminosa e comoda.',
      'C’è una cucina piccola con un tavolo bianco e quattro sedie. Sul tavolo c’è una lampada e una tazza di tè.',
      'In camera ho un letto grande, un armadio e una finestra sul giardino. Mi piace molto questa casa.',
    ],
    englishParagraphs: [
      'This is my home. It is not big, but it is very bright and comfortable.',
      'There is a small kitchen with a white table and four chairs. On the table there is a lamp and a cup of tea.',
      'In the bedroom I have a big bed, a wardrobe, and a window facing the garden. I really like this home.',
    ],
  },
  {
    id: 'al-bar',
    level: 'A0',
    title: 'Al bar',
    titleEn: 'At the Café',
    summary: 'Ordering espresso, a cornetto, and water at an Italian bar.',
    paragraphs: [
      '— Buongiorno! Cosa prende oggi?',
      '— Buongiorno! Un cappuccino e un cornetto alla crema, per favore.',
      '— Con zucchero o senza?',
      '— Senza zucchero, grazie. E anche un bicchiere d’acqua.',
      '— Subito. Ecco il conto. Buona giornata!',
    ],
    englishParagraphs: [
      '“Good morning! What are you having today?”',
      '“Good morning! A cappuccino and a cream croissant, please.”',
      '“With sugar or without?”',
      '“Without sugar, thank you. And also a glass of water.”',
      '“Right away. Here is the bill. Have a nice day!”',
    ],
  },

  // ==================== A1 (Beginner) ====================
  {
    id: 'la-mia-giornata',
    level: 'A1',
    title: 'La mia giornata',
    titleEn: 'My Daily Routine',
    summary: 'Following a typical weekday from breakfast through evening.',
    paragraphs: [
      'Di solito mi sveglio alle sette. Faccio la doccia e preparo una colazione veloce: pane tostato con marmellata e un caffè caldo.',
      'Alle otto esco di casa e vado alla fermata. L’autobus arriva puntuale e in venti minuti sono già in ufficio.',
      'A mezzogiorno pranzo vicino al lavoro con i colleghi. La sera torno a casa, cucino la pasta e guardo un film. Alle undici vado a letto.',
    ],
    englishParagraphs: [
      'Usually I wake up at seven. I take a shower and make a quick breakfast: toast with jam and a hot coffee.',
      'At eight I leave home and walk to the bus stop. The bus arrives on time and in twenty minutes I am already at the office.',
      'At noon I have lunch near work with colleagues. In the evening I return home, cook pasta, and watch a movie. At eleven I go to bed.',
    ],
  },
  {
    id: 'al-mercato',
    level: 'A1',
    title: 'Al mercato',
    titleEn: 'At the Market',
    summary: 'Picking up fresh fruit, vegetables, and bread on Saturday morning.',
    paragraphs: [
      'Oggi è sabato e vado al mercato di quartiere. In frigorifero non c’è quasi più niente.',
      'Prima compro pomodori freschi, mele rosse e limoni profumati. Poi prendo un pezzo di formaggio, sei uova e pane caldo dalla panetteria.',
      'Il venditore chiede: «Serve una busta?». Rispondo: «No, grazie, ho la mia borsa». Pago e torno subito a casa.',
    ],
    englishParagraphs: [
      'Today is Saturday and I am going to the neighborhood market. There is almost nothing left in the fridge.',
      'First I buy fresh tomatoes, red apples, and fragrant lemons. Then I grab a piece of cheese, six eggs, and warm bread from the bakery.',
      'The seller asks: “Do you need a bag?” I reply: “No, thank you, I have my own bag.” I pay and head straight home.',
    ],
  },
  {
    id: 'in-autobus',
    level: 'A1',
    title: 'In autobus',
    titleEn: 'On the Bus',
    summary: 'Riding across town during a lively weekday morning commute.',
    paragraphs: [
      'Ogni giorno feriale vado al lavoro in autobus. La fermata è vicina e cammino solo cinque minuti da casa.',
      'La mattina c’è sempre molta gente. Quando trovo un posto libero, mi siedo e ascolto un podcast in italiano.',
      'Dopo cinque fermate scendo in piazza e faccio due passi fino all’ufficio. Tutto il viaggio dura circa mezz’ora.',
    ],
    englishParagraphs: [
      'Every weekday I go to work by bus. The stop is close and I walk just five minutes from home.',
      'In the morning there are always a lot of people. When I find a free seat, I sit down and listen to an Italian podcast.',
      'After five stops I get off at the square and walk a short distance to the office. The whole trip lasts about half an hour.',
    ],
  },

  // ==================== A2 (Elementary) ====================
  {
    id: 'weekend-al-mare',
    level: 'A2',
    title: 'Un weekend al mare',
    titleEn: 'A Weekend by the Sea',
    summary: 'Taking a sunny Saturday trip to the coast with close friends.',
    paragraphs: [
      'Venerdì sera la mia amica Giulia mi ha mandato un messaggio: «Domani c’è il sole! Andiamo al mare?». Ho risposto subito di sì perché avevo voglia di uscire dalla città.',
      'Sabato siamo arrivati in spiaggia verso le dieci. L’acqua era limpida e fresca, quindi abbiamo nuotato a lungo e poi abbiamo riposato al sole.',
      'La sera abbiamo cenato in un piccolo ristorante sul porto. Abbiamo ordinato pesce fresco e una bottiglia d’acqua frizzante. È stata una giornata davvero piacevole.',
    ],
    englishParagraphs: [
      'On Friday evening my friend Giulia sent me a message: “It’s sunny tomorrow! Shall we go to the sea?” I replied yes right away because I felt like getting out of the city.',
      'On Saturday we arrived at the beach around ten. The water was clear and cool, so we swam for a long time and then rested in the sun.',
      'In the evening we had dinner at a small restaurant by the harbor. We ordered fresh fish and a bottle of sparkling water. It was a truly pleasant day.',
    ],
  },
  {
    id: 'dal-medico',
    level: 'A2',
    title: 'Dal medico',
    titleEn: 'At the Doctor’s',
    summary: 'Describing mild cold symptoms and receiving simple advice.',
    paragraphs: [
      'Ieri sera ho avuto un po’ di febbre e mi faceva male la gola. Stamattina ho deciso di non andare in ufficio e ho prenotato una visita dal medico.',
      'Il dottore mi ha controllato con attenzione e mi ha chiesto da quando mi sentivo stanco. Gli ho spiegato che la tosse è iniziata solo ieri.',
      'Ha detto che è un semplice raffreddore. Mi ha consigliato di riposare per tre giorni, dormire molto e bere tè caldo con miele e limone.',
    ],
    englishParagraphs: [
      'Yesterday evening I had a slight fever and my throat hurt. This morning I decided not to go to the office and booked an appointment with the doctor.',
      'The doctor checked me carefully and asked how long I had been feeling tired. I explained to him that the cough started only yesterday.',
      'He said it is a simple cold. He advised me to rest for three days, sleep plenty, and drink warm tea with honey and lemon.',
    ],
  },
  {
    id: 'cercare-appartamento',
    level: 'A2',
    title: 'Cercare un appartamento',
    titleEn: 'Finding an Apartment',
    summary: 'Touring options and picking a quiet, sunny flat to rent.',
    paragraphs: [
      'Un mese fa mi sono trasferito in una nuova città e ho cominciato a cercare un appartamento. Volevo una zona tranquilla ma comoda per arrivare in centro a piedi.',
      'Prima ho visitato due case. La prima era troppo cara, mentre la seconda dava su una strada molto rumorosa. La terza invece mi è piaciuta subito.',
      'Si trova al quarto piano e ha un piccolo balcone pieno di piante. C’è anche una cucina moderna e una buona connessione internet. Ora compro lentamente le cose per la casa.',
    ],
    englishParagraphs: [
      'A month ago I moved to a new city and began looking for an apartment. I wanted a quiet area that was convenient for walking downtown.',
      'First I visited two places. The first was too expensive, while the second faced a very noisy street. I liked the third one right away instead.',
      'It is on the fourth floor and has a small balcony full of plants. There is also a modern kitchen and a good internet connection. Now I am slowly buying things for the home.',
    ],
  },

  // ==================== B1 (Intermediate) ====================
  {
    id: 'cena-in-famiglia',
    level: 'B1',
    title: 'Una cena in famiglia',
    titleEn: 'A Family Dinner',
    summary: 'Cooking Sunday dinner for parents and catching up around the table.',
    paragraphs: [
      'Questa domenica i miei genitori sono venuti a trovarci e ho deciso di preparare la cena da solo. Già dalla mattina ho scritto la lista della spesa e sono andato al mercato per scegliere verdure fresche e basilico.',
      'Mentre il sugo cuoceva lentamente sul fuoco, ho preparato un’insalata con pomodorini e olive. Purtroppo avevo dimenticato di comprare il sale, così sono passato un attimo dalla vicina.',
      'Quando ci siamo seduti tutti a tavola, la casa è diventata subito allegra. Mia madre mi ha fatto i complimenti per il piatto e poi siamo rimasti a chiacchierare fino a tardi con una fetta di torta.',
    ],
    englishParagraphs: [
      'This Sunday my parents came to visit us and I decided to cook dinner by myself. Early in the morning I wrote the grocery list and went to the market to choose fresh vegetables and basil.',
      'While the sauce cooked slowly on the stove, I made a salad with cherry tomatoes and olives. Unfortunately I had forgotten to buy salt, so I popped over to my neighbor’s for a second.',
      'When we all sat down at the table, the house instantly became cheerful. My mother complimented me on the dish and then we stayed chatting late with a slice of cake.',
    ],
  },
  {
    id: 'incontro-inaspettato',
    level: 'B1',
    title: 'Un incontro inaspettato',
    titleEn: 'An Unexpected Meeting',
    summary: 'Running into a former classmate in a bookstore after five years.',
    paragraphs: [
      'Ieri pomeriggio ero in fila alla libreria vicino al parco quando ho sentito una voce familiare. Mi sono girato e ho riconosciuto la mia vecchia compagna di classe Sara, che non vedevo da quasi cinque anni.',
      'All’inizio eravamo entrambi sorpresi, ma subito dopo siamo stati felici e abbiamo deciso di entrare nel bar accanto per prendere un caffè. Ho scoperto che lavora come architetto e che si è appena trasferita qui.',
      'Il tempo è passato senza che ce ne accorgessimo. Ci siamo scambiati i numeri e ci siamo promessi di rivederci presto per parlare con calma e mostrarci le foto degli ultimi viaggi.',
    ],
    englishParagraphs: [
      'Yesterday afternoon I was in line at the bookstore near the park when I heard a familiar voice. I turned around and recognized my old classmate Sara, whom I had not seen for nearly five years.',
      'At first we were both surprised, but right after we were delighted and decided to stop into the café next door for a coffee. I found out she works as an architect and just moved here.',
      'Time passed without our noticing. We exchanged numbers and promised to meet up again soon to talk calmly and show each other photos from our recent trips.',
    ],
  },
  {
    id: 'viaggio-in-treno',
    level: 'B1',
    title: 'Un viaggio in treno',
    titleEn: 'A Weekend Train Trip',
    summary: 'Taking a short rail getaway to explore a quiet historic town.',
    paragraphs: [
      'Quando ho bisogno di staccare dalla routine quotidiana, cerco di partire almeno per due giorni in un’altra città. Stavolta ho prenotato in anticipo il biglietto del treno e ho preparato uno zaino leggero.',
      'Alla stazione ho controllato il binario, ho trovato il mio posto vicino al finestrino e ho tirato fuori un buon libro. Fuori scorrevano dolci colline verdi e piccoli borghi antichi.',
      'Una volta arrivato, ho passeggiato senza fretta tra le vie strette del centro, ho visitato un piccolo museo e ho pranzato in piazza. Anche se il viaggio è stato breve, sono tornato a casa con nuova energia.',
    ],
    englishParagraphs: [
      'When I need to unplug from the daily routine, I try to get away for at least two days to another city. This time I booked the train ticket in advance and packed a light backpack.',
      'At the station I checked the platform, found my seat by the window, and pulled out a good book. Outside, rolling green hills and small ancient villages drifted past.',
      'Once I arrived, I strolled without rushing through the narrow streets downtown, visited a small museum, and had lunch in the square. Even though the trip was short, I returned home with renewed energy.',
    ],
  },
];
