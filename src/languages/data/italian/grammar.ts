import type { GrammarCellData, GrammarSection } from '../../types';

const ex = (
  stem: string,
  ending: string,
  translit: string,
  meaning?: string,
  speakOverride?: string
): GrammarCellData => ({
  text: `${stem}${ending}`,
  stem,
  ending,
  translit,
  meaning,
  speak: speakOverride ?? `${stem}${ending}`,
});

const word = (
  text: string,
  translit: string,
  meaning?: string
): GrammarCellData => ({
  text,
  translit,
  meaning,
  speak: text,
});

export const ITALIAN_GRAMMAR: GrammarSection[] = [
  {
    id: 'articles',
    title: 'Articles',
    shortLabel: 'Articles',
    description:
      'Italian articles agree with the noun’s gender, number, and opening sound. Choosing between il/lo/l’ and un/uno/un’ quickly becomes automatic with these tables.',
    tables: [
      {
        id: 'it-definite-articles',
        title: 'Definite Articles (“the”)',
        note: 'Use lo / gli before s+consonant (studente), z, gn, ps, x, or y.',
        columns: ['Noun Type', 'Singular', 'Plural', 'Example (sg. / pl.)'],
        rows: [
          {
            label: 'Masc. (consonant)',
            cells: [
              word('il', 'il'),
              word('i', 'i'),
              word('il libro / i libri', 'il LÌ-bro / i LÌ-bri', 'the book(s)'),
            ],
          },
          {
            label: 'Masc. (s+cons, z, gn)',
            cells: [
              word('lo', 'lo'),
              word('gli', 'lyi'),
              word('lo studente / gli studenti', 'lo stu-DÈN-te / lyi stu-DÈN-ti', 'the student(s)'),
            ],
          },
          {
            label: 'Masc. (vowel)',
            cells: [
              word('l’', 'l'),
              word('gli', 'lyi'),
              word('l’amico / gli amici', 'la-MÌ-ko / lyi a-MÌ-chi', 'the friend(s)'),
            ],
          },
          {
            label: 'Fem. (consonant)',
            cells: [
              word('la', 'la'),
              word('le', 'le'),
              word('la casa / le case', 'la KÀ-za / le KÀ-ze', 'the house(s)'),
            ],
          },
          {
            label: 'Fem. (vowel)',
            cells: [
              word('l’', 'l'),
              word('le', 'le'),
              word('l’amica / le amiche', 'la-MÌ-ka / le a-MÌ-ke', 'the friend(s) (f.)'),
            ],
          },
        ],
      },
      {
        id: 'it-indefinite-articles',
        title: 'Indefinite Articles (“a / an”)',
        note: 'Notice un has NO apostrophe for masculine vowel nouns (un amico), while feminine takes un’ (un’amica).',
        columns: ['Noun Type', 'Article', 'Example', 'Rule'],
        rows: [
          {
            label: 'Masc. (standard / vowel)',
            cells: [
              word('un', 'un'),
              word('un amico', 'un a-MÌ-ko', 'a friend (m.)'),
              'Most masc. nouns & masc. vowels',
            ],
          },
          {
            label: 'Masc. (s+cons, z, gn)',
            cells: [
              word('uno', 'Ù-no'),
              word('uno zaino', 'Ù-no DZÀ-i-no', 'a backpack'),
              'Same triggers as lo',
            ],
          },
          {
            label: 'Fem. (consonant)',
            cells: [
              word('una', 'Ù-na'),
              word('una pizza', 'Ù-na PÌT-tsa', 'a pizza'),
              'Standard feminine nouns',
            ],
          },
          {
            label: 'Fem. (vowel)',
            cells: [
              word('un’', 'un'),
              word('un’arancia', 'un a-RÀN-cha', 'an orange'),
              'Elides before a vowel',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'nouns-adjectives',
    title: 'Nouns & Adjectives',
    shortLabel: 'Nouns & Adj.',
    description:
      'Italian nouns are masculine or feminine with regular vowel endings. Adjectives always match the noun’s gender and number.',
    tables: [
      {
        id: 'it-noun-endings',
        title: 'Regular Noun Endings (Sg. → Pl.)',
        note: 'Words ending in an accented vowel (la città, il caffè) do not change in the plural.',
        columns: ['Pattern', 'Singular', 'Plural', 'Example (sg. → pl.)'],
        rows: [
          {
            label: 'Masculine (-o)',
            cells: ['-o', '-i', ex('libr', 'i', 'LÌ-bri', 'il libro → i libri')],
          },
          {
            label: 'Feminine (-a)',
            cells: ['-a', '-e', ex('cas', 'e', 'KÀ-ze', 'la casa → le case')],
          },
          {
            label: 'Masc. or Fem. (-e)',
            cells: ['-e', '-i', ex('chiav', 'i', 'KYÀ-vi', 'la chiave → le chiavi')],
          },
          {
            label: 'Masc. (-co / -go)',
            cells: ['-co / -go', '-chi / -ghi (or -ci)', ex('ami', 'ci', 'a-MÌ-chi', 'l’amico → gli amici')],
          },
          {
            label: 'Accented / foreign',
            cells: ['no change', 'no change', word('le città', 'le chit-TÀ', 'la città → le città')],
          },
        ],
      },
      {
        id: 'it-adjective-endings',
        title: 'Adjective Agreement (-o/-a & -e)',
        note: 'Common adjectives like bello, buono, grande, and vecchio often go before the noun; colors and nationalities follow it.',
        columns: ['Type', 'Masc. Sg.', 'Fem. Sg.', 'Masc. Pl.', 'Fem. Pl.'],
        rows: [
          {
            label: '4-form endings',
            cells: ['-o', '-a', '-i', '-e'],
          },
          {
            label: 'nuovo (new)',
            cells: [
              ex('nuov', 'o', 'NWÒ-vo'),
              ex('nuov', 'a', 'NWÒ-va'),
              ex('nuov', 'i', 'NWÒ-vi'),
              ex('nuov', 'e', 'NWÒ-ve'),
            ],
          },
          {
            label: '2-form endings',
            cells: ['-e', '-e', '-i', '-i'],
          },
          {
            label: 'grande (big)',
            cells: [
              ex('grand', 'e', 'GRÀN-de'),
              ex('grand', 'e', 'GRÀN-de'),
              ex('grand', 'i', 'GRÀN-di'),
              ex('grand', 'i', 'GRÀN-di'),
            ],
          },
        ],
      },
      {
        id: 'it-bello-buono',
        title: 'Common Phrases in Agreement',
        note: 'Before singular nouns, buono mirrors un/uno/una and bello mirrors il/lo/l’/la.',
        columns: ['Gender/Sound', 'un + buono', 'il + bello', 'Meaning'],
        rows: [
          {
            label: 'Masc. consonant',
            cells: [
              word('un buon libro', 'un bwon LÌ-bro'),
              word('un bel giorno', 'un bel JÓR-no'),
              'a good book / a nice day',
            ],
          },
          {
            label: 'Masc. vowel',
            cells: [
              word('un buon amico', 'un bwon a-MÌ-ko'),
              word('un bell’uomo', 'un bel WÒ-mo'),
              'a good friend / handsome man',
            ],
          },
          {
            label: 'Fem. consonant',
            cells: [
              word('una buona cena', 'Ù-na BWÒ-na CHÉ-na'),
              word('una bella casa', 'Ù-na BÈL-la KÀ-za'),
              'a good dinner / pretty house',
            ],
          },
          {
            label: 'Masc. s+cons / z',
            cells: [
              word('uno zaino buono', 'Ù-no DZÀ-i-no BWÒ-no'),
              word('un bello zaino', 'un BÈL-lo DZÀ-i-no'),
              'a good / nice backpack',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pronouns',
    title: 'Pronouns',
    shortLabel: 'Pronouns',
    description:
      'Because verb endings show the subject, subject pronouns are often dropped. Direct, indirect, and reflexive object pronouns normally come right before the verb.',
    tables: [
      {
        id: 'it-object-pronouns',
        title: 'Subject, Direct, Indirect & Reflexive Pronouns',
        note: 'Lei (capitalized) is polite singular “you” and uses 3rd-person singular verbs (Lei parla italiano?).',
        columns: ['Subject', 'Direct (him/her)', 'Indirect (to whom)', 'Reflexive'],
        rows: [
          {
            label: 'io (I)',
            cells: [word('mi', 'mi', 'me'), word('mi', 'mi', 'to me'), word('mi', 'mi', 'myself')],
          },
          {
            label: 'tu (you sg.)',
            cells: [word('ti', 'ti', 'you'), word('ti', 'ti', 'to you'), word('ti', 'ti', 'yourself')],
          },
          {
            label: 'lui (he)',
            cells: [word('lo', 'lo', 'him / it'), word('gli', 'lyi', 'to him'), word('si', 'si', 'himself')],
          },
          {
            label: 'lei / Lei (she / you f.)',
            cells: [word('la / La', 'la', 'her / you'), word('le / Le', 'le', 'to her / you'), word('si', 'si', 'herself')],
          },
          {
            label: 'noi (we)',
            cells: [word('ci', 'chi', 'us'), word('ci', 'chi', 'to us'), word('ci', 'chi', 'ourselves')],
          },
          {
            label: 'voi (you pl.)',
            cells: [word('vi', 'vi', 'you pl.'), word('vi', 'vi', 'to you pl.'), word('vi', 'vi', 'yourselves')],
          },
          {
            label: 'loro (they)',
            cells: [word('li / le', 'li / le', 'them m./f.'), word('gli', 'lyi', 'to them'), word('si', 'si', 'themselves')],
          },
        ],
      },
      {
        id: 'it-possessive-pronouns',
        title: 'Possessive Adjectives (“my, your, our…”)',
        note: 'Usually take the definite article (il mio libro) — EXCEPT before singular unmodified family members (mio padre, mia sorella).',
        columns: ['Owner', 'Masc. Sg.', 'Fem. Sg.', 'Masc. Pl.', 'Fem. Pl.'],
        rows: [
          {
            label: 'my',
            cells: [word('il mio', 'il MÌ-o'), word('la mia', 'la MÌ-a'), word('i miei', 'i MYÈY'), word('le mie', 'le MÌ-e')],
          },
          {
            label: 'your (sg.)',
            cells: [word('il tuo', 'il TÙ-o'), word('la tua', 'la TÙ-a'), word('i tuoi', 'i TWÒY'), word('le tue', 'le TÙ-e')],
          },
          {
            label: 'his / her',
            cells: [word('il suo', 'il SÙ-o'), word('la sua', 'la SÙ-a'), word('i suoi', 'i SWÒY'), word('le sue', 'le SÙ-e')],
          },
          {
            label: 'our',
            cells: [word('il nostro', 'il NÒ-stro'), word('la nostra', 'la NÒ-stra'), word('i nostri', 'i NÒ-stri'), word('le nostre', 'le NÒ-stre')],
          },
          {
            label: 'your (pl.)',
            cells: [word('il vostro', 'il VÒ-stro'), word('la vostra', 'la VÒ-stra'), word('i vostri', 'i VÒ-stri'), word('le vostre', 'le VÒ-stre')],
          },
          {
            label: 'their',
            cells: [word('il loro', 'il LÓ-ro'), word('la loro', 'la LÓ-ro'), word('i loro', 'i LÓ-ro'), word('le loro', 'le LÓ-ro')],
          },
        ],
      },
    ],
  },
  {
    id: 'verbs',
    title: 'Verbs & Conjugations',
    shortLabel: 'Verbs',
    description:
      'Italian verbs split into three groups (-are, -ere, -ire). Master these regular endings, the high-frequency irregular verbs, and the two core past tenses.',
    tables: [
      {
        id: 'it-present-regular',
        title: 'Present Tense — Regular Verbs',
        note: 'Some -ire verbs (capire, finire, preferire) insert -isc- before singular and 3rd plural endings (capisco, capisci, capisce, capiscono).',
        columns: ['Subject', '-are (parlare)', '-ere (prendere)', '-ire (dormire)', '-ire -isc- (capire)'],
        rows: [
          {
            label: 'io',
            cells: [
              ex('parl', 'o', 'PÀR-lo', 'I speak'),
              ex('prend', 'o', 'PRÈN-do', 'I take'),
              ex('dorm', 'o', 'DÒR-mo', 'I sleep'),
              ex('cap', 'isco', 'ka-PÌ-sko', 'I understand'),
            ],
          },
          {
            label: 'tu',
            cells: [
              ex('parl', 'i', 'PÀR-li'),
              ex('prend', 'i', 'PRÈN-di'),
              ex('dorm', 'i', 'DÒR-mi'),
              ex('cap', 'isci', 'ka-PÌ-shi'),
            ],
          },
          {
            label: 'lui / lei',
            cells: [
              ex('parl', 'a', 'PÀR-la'),
              ex('prend', 'e', 'PRÈN-de'),
              ex('dorm', 'e', 'DÒR-me'),
              ex('cap', 'isce', 'ka-PÌ-she'),
            ],
          },
          {
            label: 'noi',
            cells: [
              ex('parl', 'iamo', 'par-LYÀ-mo'),
              ex('prend', 'iamo', 'pren-DYÀ-mo'),
              ex('dorm', 'iamo', 'dor-MYÀ-mo'),
              ex('cap', 'iamo', 'ka-PYÀ-mo'),
            ],
          },
          {
            label: 'voi',
            cells: [
              ex('parl', 'ate', 'par-LÀ-te'),
              ex('prend', 'ete', 'pren-DÉ-te'),
              ex('dorm', 'ite', 'dor-MÌ-te'),
              ex('cap', 'ite', 'ka-PÌ-te'),
            ],
          },
          {
            label: 'loro',
            cells: [
              ex('parl', 'ano', 'PÀR-la-no'),
              ex('prend', 'ono', 'PRÈN-do-no'),
              ex('dorm', 'ono', 'DÒR-mo-no'),
              ex('cap', 'iscono', 'ka-PÌ-sko-no'),
            ],
          },
        ],
      },
      {
        id: 'it-present-irregular-1',
        title: 'Essential Irregular Verbs (Part 1)',
        note: 'essere and avere also act as the helping verbs for the past tense (passato prossimo).',
        columns: ['Subject', 'essere (to be)', 'avere (to have)', 'andare (to go)', 'fare (to do/make)'],
        rows: [
          {
            label: 'io',
            cells: [word('sono', 'SÓ-no'), word('ho', 'ò'), word('vado', 'VÀ-do'), word('faccio', 'FÀT-cho')],
          },
          {
            label: 'tu',
            cells: [word('sei', 'sèy'), word('hai', 'ày'), word('vai', 'vày'), word('fai', 'fày')],
          },
          {
            label: 'lui / lei',
            cells: [word('è', 'è'), word('ha', 'a'), word('va', 'va'), word('fa', 'fa')],
          },
          {
            label: 'noi',
            cells: [word('siamo', 'SYÀ-mo'), word('abbiamo', 'ab-BYÀ-mo'), word('andiamo', 'an-DYÀ-mo'), word('facciamo', 'fat-CHÀ-mo')],
          },
          {
            label: 'voi',
            cells: [word('siete', 'SYÈ-te'), word('avete', 'a-VÉ-te'), word('andate', 'an-DÀ-te'), word('fate', 'FÀ-te')],
          },
          {
            label: 'loro',
            cells: [word('sono', 'SÓ-no'), word('hanno', 'ÀN-no'), word('vanno', 'VÀN-no'), word('fanno', 'FÀN-no')],
          },
        ],
      },
      {
        id: 'it-present-irregular-2',
        title: 'Modal & Key Irregular Verbs (Part 2)',
        note: 'Follow potere, volere, or dovere directly with an infinitive (voglio mangiare, posso uscire).',
        columns: ['Subject', 'potere (can)', 'volere (want)', 'dovere (must)', 'dire (say)'],
        rows: [
          {
            label: 'io',
            cells: [word('posso', 'PÒS-so'), word('voglio', 'VÒ-lyo'), word('devo', 'DÉ-vo'), word('dico', 'DÌ-ko')],
          },
          {
            label: 'tu',
            cells: [word('puoi', 'pwòy'), word('vuoi', 'vwòy'), word('devi', 'DÉ-vi'), word('dici', 'DÌ-chi')],
          },
          {
            label: 'lui / lei',
            cells: [word('può', 'pwò'), word('vuole', 'VWÒ-le'), word('deve', 'DÉ-ve'), word('dice', 'DÌ-che')],
          },
          {
            label: 'noi',
            cells: [word('possiamo', 'pos-SYÀ-mo'), word('vogliamo', 'vo-LYÀ-mo'), word('dobbiamo', 'dob-BYÀ-mo'), word('diciamo', 'di-CHÀ-mo')],
          },
          {
            label: 'voi',
            cells: [word('potete', 'po-TÉ-te'), word('volete', 'vo-LÉ-te'), word('dovete', 'do-VÉ-te'), word('dite', 'DÌ-te')],
          },
          {
            label: 'loro',
            cells: [word('possono', 'PÒS-so-no'), word('vogliono', 'VÒ-lyo-no'), word('devono', 'DÉ-vo-no'), word('dicono', 'DÌ-ko-no')],
          },
        ],
      },
      {
        id: 'it-past-tenses',
        title: 'Core Past Tenses (Passato Prossimo & Imperfetto)',
        note: 'With essere verbs (andare, uscire, tornare, rimanere, essere), the participle agrees in gender/number (sono andato / andata).',
        columns: ['Tense', 'When to Use', 'Pattern', 'Example'],
        rows: [
          {
            label: 'Passato prossimo',
            cells: [
              'Completed single actions in the past',
              'avere / essere + -ato / -uto / -ito',
              word('ho mangiato / sono andato', 'ò man-JÀ-to / SÓ-no an-DÀ-to', 'I ate / I went (m.)'),
            ],
          },
          {
            label: 'Imperfetto (-are)',
            cells: [
              'Habits, descriptions, ongoing background',
              '-avo, -avi, -ava, -avamo, -avate, -avano',
              word('parlavo italiano', 'par-LÀ-vo i-ta-LYÀ-no', 'I used to speak Italian'),
            ],
          },
          {
            label: 'Imperfetto (essere)',
            cells: [
              'Describing states or weather in the past',
              'ero, eri, era, eravamo, eravate, erano',
              word('era una bella giornata', 'È-ra Ù-na BÈL-la jor-NÀ-ta', 'it was a nice day'),
            ],
          },
          {
            label: 'Futuro semplice',
            cells: [
              'Upcoming plans or probability',
              '-ò, -ai, -à, -emo, -ete, -anno',
              word('domani partirò', 'do-MÀ-ni par-ti-RÒ', 'tomorrow I will leave'),
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'prepositions',
    title: 'Prepositions',
    shortLabel: 'Prepositions',
    description:
      'Italian simple prepositions combine directly with definite articles (preposizioni articolate). Memorizing this compact fusion grid unlocks natural Italian instantly.',
    tables: [
      {
        id: 'it-articulated-prepositions',
        title: 'Articulated Prepositions (Preposition + Article)',
        note: 'per, tra, fra, and con rarely fuse in modern Italian (keep them separate: per il, con la).',
        columns: ['Prep', '+ il', '+ lo', '+ l’', '+ la', '+ i', '+ gli', '+ le'],
        rows: [
          {
            label: 'di (of / from)',
            cells: [word('del', 'del'), word('dello', 'DÉL-lo'), word('dell’', 'del'), word('della', 'DÉL-la'), word('dei', 'dey'), word('degli', 'DÉ-lyi'), word('delle', 'DÉL-le')],
          },
          {
            label: 'a (to / at)',
            cells: [word('al', 'al'), word('allo', 'ÀL-lo'), word('all’', 'al'), word('alla', 'ÀL-la'), word('ai', 'ay'), word('agli', 'À-lyi'), word('alle', 'ÀL-le')],
          },
          {
            label: 'da (from / at someone’s)',
            cells: [word('dal', 'dal'), word('dallo', 'DÀL-lo'), word('dall’', 'dal'), word('dalla', 'DÀL-la'), word('dai', 'day'), word('dagli', 'DÀ-lyi'), word('dalle', 'DÀL-le')],
          },
          {
            label: 'in (in / to)',
            cells: [word('nel', 'nel'), word('nello', 'NÉL-lo'), word('nell’', 'nel'), word('nella', 'NÉL-la'), word('nei', 'ney'), word('negli', 'NÉ-lyi'), word('nelle', 'NÉL-le')],
          },
          {
            label: 'su (on / about)',
            cells: [word('sul', 'sul'), word('sullo', 'SÙL-lo'), word('sull’', 'sul'), word('sulla', 'SÙL-la'), word('sui', 'suy'), word('sugli', 'SÙ-lyi'), word('sulle', 'SÙL-le')],
          },
        ],
      },
      {
        id: 'it-preposition-uses',
        title: 'Quick Guide: Which Preposition?',
        note: 'Use a for cities (a Roma) and in for countries/regions (in Italia, in Toscana).',
        columns: ['Preposition', 'Core Uses', 'Everyday Examples'],
        rows: [
          {
            label: 'di',
            cells: ['Possession, origin, material, topic', word('il libro di Marco · sono di Milano', 'il LÌ-bro di MÀR-ko', 'Marco’s book · I’m from Milan')],
          },
          {
            label: 'a',
            cells: ['Cities, clock time, indirect object, “to/at”', word('a Roma · alle otto · vado a casa', 'a RÓ-ma · ÀL-le ÒT-to', 'in Rome · at eight · going home')],
          },
          {
            label: 'da',
            cells: ['Origin, “at/to a person’s place”, “since/for”', word('dal medico · studio da due anni', 'dal MÈ-di-ko', 'at the doctor’s · for two years')],
          },
          {
            label: 'in',
            cells: ['Countries, rooms, transport, “in”', word('in Italia · in treno · in ufficio', 'in i-TÀ-lya · in TRÈ-no', 'in Italy · by train · in the office')],
          },
          {
            label: 'su',
            cells: ['On top of a surface, topic', word('sul tavolo · un libro sulla storia', 'sul TÀ-vo-lo', 'on the table · about history')],
          },
          {
            label: 'per / con / tra',
            cells: ['Purpose/duration · with · in (future time)/between', word('per te · con gli amici · tra un’ora', 'per te · tra un Ó-ra', 'for you · with friends · in an hour')],
          },
        ],
      },
    ],
  },
];
