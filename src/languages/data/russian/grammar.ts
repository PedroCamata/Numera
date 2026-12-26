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

export const RUSSIAN_GRAMMAR: GrammarSection[] = [
  {
    id: 'cases',
    title: 'Noun Cases',
    shortLabel: 'Cases',
    description:
      'Russian has 6 grammatical cases that mark a noun’s role in a sentence. Learn the case question word and key ending patterns below.',
    tables: [
      {
        id: 'cases-overview',
        title: 'The 6 Cases at a Glance',
        note: 'Animate masculine nouns use the Genitive form in the Accusative (я вижу друга).',
        columns: ['Case', 'Questions', 'Core Role', 'Common Example'],
        rows: [
          {
            label: 'Nominative',
            cells: [
              word('кто? / что?', 'kto? / chto?', 'who? / what?'),
              'Subject of the sentence, dictionary form',
              word('дом большой', 'dom bol\'shoy', 'the house is big'),
            ],
          },
          {
            label: 'Genitive',
            cells: [
              word('кого? / чего?', 'kogo? / chego?', 'of whom? / of what?'),
              'Possession, absence (нет), quantities, origin',
              word('нет времени', 'net vremeni', 'there is no time'),
            ],
          },
          {
            label: 'Dative',
            cells: [
              word('кому? / чему?', 'komu? / chemu?', 'to whom? / to what?'),
              'Indirect object (recipient), age, feelings',
              word('я звоню другу', 'ya zvonyu drugu', 'I am calling a friend'),
            ],
          },
          {
            label: 'Accusative',
            cells: [
              word('кого? / что?', 'kogo? / chto?', 'whom? / what?'),
              'Direct object, motion toward (в/на), time span',
              word('я читаю книгу', 'ya chitayu knigu', 'I am reading a book'),
            ],
          },
          {
            label: 'Instrumental',
            cells: [
              word('кем? / чем?', 'kem? / chem?', 'by/with whom or what?'),
              'Means/tool, accompaniment (с), professions',
              word('кофе с молоком', 'kofe s molokom', 'coffee with milk'),
            ],
          },
          {
            label: 'Prepositional',
            cells: [
              word('о ком? / о чём?', 'o kom? / o chyom?', 'about whom/what?'),
              'Static location (в/на), topic (о). Always has a preposition.',
              word('я живу в Москве', 'ya zhivu v Moskve', 'I live in Moscow'),
            ],
          },
        ],
      },
      {
        id: 'noun-endings-sg',
        title: 'Noun Endings — Singular',
        note: 'After г, к, х, ж, ч, ш, щ write -и instead of -ы (7-letter spelling rule).',
        columns: ['Case', 'Masc. (hard / -й, -ь)', 'Neuter (-о / -е)', 'Fem. (-а / -я)', 'Fem. (-ь)'],
        rows: [
          {
            label: 'Nominative',
            cells: ['consonant / -й, -ь', '-о / -е', '-а / -я', '-ь'],
          },
          {
            label: 'Genitive',
            cells: ['-а / -я', '-а / -я', '-ы / -и', '-и'],
          },
          {
            label: 'Dative',
            cells: ['-у / -ю', '-у / -ю', '-е / -и (-ия)', '-и'],
          },
          {
            label: 'Accusative',
            cells: ['= Nom (inan.) / = Gen (anim.)', '= Nom', '-у / -ю', '-ь'],
          },
          {
            label: 'Instrumental',
            cells: ['-ом / -ем (-ём)', '-ом / -ем', '-ой / -ей', '-ью'],
          },
          {
            label: 'Prepositional',
            cells: ['-е (some -ий → -ии)', '-е (-ие → -ии)', '-е (-ия → -ии)', '-и'],
          },
        ],
      },
      {
        id: 'noun-endings-pl',
        title: 'Noun Endings — Plural',
        note: 'Genitive plural has a zero ending for most feminine -а and neuter -о nouns (книга → книг, окно → окон).',
        columns: ['Case', 'Masculine', 'Neuter', 'Feminine (-а/-я / -ь)'],
        rows: [
          {
            label: 'Nominative',
            cells: ['-ы / -и (some -а/-я)', '-а / -я', '-ы / -и'],
          },
          {
            label: 'Genitive',
            cells: ['-ов / -ев / -ей', 'zero / -ей', 'zero / -ь / -ей'],
          },
          {
            label: 'Dative',
            cells: ['-ам / -ям', '-ам / -ям', '-ам / -ям'],
          },
          {
            label: 'Accusative',
            cells: ['= Nom (inan.) / = Gen (anim.)', '= Nom', '= Nom (inan.) / = Gen (anim.)'],
          },
          {
            label: 'Instrumental',
            cells: ['-ами / -ями', '-ами / -ями', '-ами / -ями'],
          },
          {
            label: 'Prepositional',
            cells: ['-ах / -ях', '-ах / -ях', '-ах / -ях'],
          },
        ],
      },
      {
        id: 'noun-declension-examples',
        title: 'Worked Noun Declensions (Singular)',
        note: 'Tap any example word to hear its Russian pronunciation.',
        columns: ['Case', 'дом (house, m.)', 'книга (book, f.)', 'окно (window, n.)', 'дверь (door, f. -ь)'],
        rows: [
          {
            label: 'Nominative',
            cells: [
              word('дом', 'dom'),
              ex('книг', 'а', 'kniga'),
              ex('окн', 'о', 'okno'),
              ex('двер', 'ь', 'dver\''),
            ],
          },
          {
            label: 'Genitive',
            cells: [
              ex('дом', 'а', 'doma'),
              ex('книг', 'и', 'knigi'),
              ex('окн', 'а', 'okna'),
              ex('двер', 'и', 'dveri'),
            ],
          },
          {
            label: 'Dative',
            cells: [
              ex('дом', 'у', 'domu'),
              ex('книг', 'е', 'knige'),
              ex('окн', 'у', 'oknu'),
              ex('двер', 'и', 'dveri'),
            ],
          },
          {
            label: 'Accusative',
            cells: [
              word('дом', 'dom'),
              ex('книг', 'у', 'knigu'),
              ex('окн', 'о', 'okno'),
              ex('двер', 'ь', 'dver\''),
            ],
          },
          {
            label: 'Instrumental',
            cells: [
              ex('дом', 'ом', 'domom'),
              ex('книг', 'ой', 'knigoy'),
              ex('окн', 'ом', 'oknom'),
              ex('двер', 'ью', 'dver\'yu'),
            ],
          },
          {
            label: 'Prepositional',
            cells: [
              ex('о дом', 'е', 'o dome'),
              ex('о книг', 'е', 'o knige'),
              ex('об окн', 'е', 'ob okne'),
              ex('о двер', 'и', 'o dveri'),
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'adjectives',
    title: 'Adjectives',
    shortLabel: 'Adjectives',
    description:
      'Adjectives agree in gender, number, and case with the noun they modify. Hard-stem endings are shown first, soft-stem after the slash.',
    tables: [
      {
        id: 'adj-endings',
        title: 'Adjective Endings (Hard / Soft)',
        note: '7-letter rule applies: after г, к, х, ж, ч, ш, щ use -и instead of -ы (маленький, хороший).',
        columns: ['Case', 'Masculine', 'Neuter', 'Feminine', 'Plural'],
        rows: [
          {
            label: 'Nominative',
            cells: ['-ый / -ий (-ой)', '-ое / -ее', '-ая / -яя', '-ые / -ие'],
          },
          {
            label: 'Genitive',
            cells: ['-ого / -его', '-ого / -его', '-ой / -ей', '-ых / -их'],
          },
          {
            label: 'Dative',
            cells: ['-ому / -ему', '-ому / -ему', '-ой / -ей', '-ым / -им'],
          },
          {
            label: 'Accusative',
            cells: ['= Nom / = Gen', '= Nom', '-ую / -юю', '= Nom / = Gen'],
          },
          {
            label: 'Instrumental',
            cells: ['-ым / -им', '-ым / -им', '-ой / -ей', '-ыми / -ими'],
          },
          {
            label: 'Prepositional',
            cells: ['-ом / -ем', '-ом / -ем', '-ой / -ей', '-ых / -их'],
          },
        ],
      },
      {
        id: 'adj-worked',
        title: 'Example: новый (new)',
        note: 'Notice that -ого / -его is always pronounced "-ovo / -evo" in Russian.',
        columns: ['Case', 'Masculine (дом)', 'Neuter (окно)', 'Feminine (книга)', 'Plural (дома)'],
        rows: [
          {
            label: 'Nominative',
            cells: [
              ex('нов', 'ый', 'novyy'),
              ex('нов', 'ое', 'novoye'),
              ex('нов', 'ая', 'novaya'),
              ex('нов', 'ые', 'novyye'),
            ],
          },
          {
            label: 'Genitive',
            cells: [
              ex('нов', 'ого', 'novovo'),
              ex('нов', 'ого', 'novovo'),
              ex('нов', 'ой', 'novoy'),
              ex('нов', 'ых', 'novykh'),
            ],
          },
          {
            label: 'Dative',
            cells: [
              ex('нов', 'ому', 'novomu'),
              ex('нов', 'ому', 'novomu'),
              ex('нов', 'ой', 'novoy'),
              ex('нов', 'ым', 'novym'),
            ],
          },
          {
            label: 'Accusative',
            cells: [
              ex('нов', 'ый', 'novyy (inan.)'),
              ex('нов', 'ое', 'novoye'),
              ex('нов', 'ую', 'novuyu'),
              ex('нов', 'ые', 'novyye (inan.)'),
            ],
          },
          {
            label: 'Instrumental',
            cells: [
              ex('нов', 'ым', 'novym'),
              ex('нов', 'ым', 'novym'),
              ex('нов', 'ой', 'novoy'),
              ex('нов', 'ыми', 'novymi'),
            ],
          },
          {
            label: 'Prepositional',
            cells: [
              ex('нов', 'ом', 'novom'),
              ex('нов', 'ом', 'novom'),
              ex('нов', 'ой', 'novoy'),
              ex('нов', 'ых', 'novykh'),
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
      'Essential personal and possessive pronoun forms across all six cases. Mastering these immediately unlocks everyday conversation.',
    tables: [
      {
        id: 'pronouns-personal',
        title: 'Personal Pronouns Across All 6 Cases',
        note: 'After prepositions, third-person pronouns add н-: с ним (with him), у неё (at her place), к ним (to them).',
        columns: ['Case', 'я (I)', 'ты (you)', 'он/оно (he/it)', 'она (she)', 'мы (we)', 'вы (you pl.)', 'они (they)'],
        rows: [
          {
            label: 'Nominative',
            cells: [
              word('я', 'ya'),
              word('ты', 'ty'),
              word('он / оно', 'on / ono'),
              word('она', 'ona'),
              word('мы', 'my'),
              word('вы', 'vy'),
              word('они', 'oni'),
            ],
          },
          {
            label: 'Genitive',
            cells: [
              word('меня', 'menya'),
              word('тебя', 'tebya'),
              word('его', 'yevo'),
              word('её', 'yeyo'),
              word('нас', 'nas'),
              word('вас', 'vas'),
              word('их', 'ikh'),
            ],
          },
          {
            label: 'Dative',
            cells: [
              word('мне', 'mne'),
              word('тебе', 'tebe'),
              word('ему', 'yemu'),
              word('ей', 'yey'),
              word('нам', 'nam'),
              word('вам', 'vam'),
              word('им', 'im'),
            ],
          },
          {
            label: 'Accusative',
            cells: [
              word('меня', 'menya'),
              word('тебя', 'tebya'),
              word('его', 'yevo'),
              word('её', 'yeyo'),
              word('нас', 'nas'),
              word('вас', 'vas'),
              word('их', 'ikh'),
            ],
          },
          {
            label: 'Instrumental',
            cells: [
              word('мной', 'mnoy'),
              word('тобой', 'toboy'),
              word('им', 'im'),
              word('ей', 'yey'),
              word('нами', 'nami'),
              word('вами', 'vami'),
              word('ими', 'imi'),
            ],
          },
          {
            label: 'Prepositional',
            cells: [
              word('обо мне', 'obo mne'),
              word('о тебе', 'o tebe'),
              word('о нём', 'o nyom'),
              word('о ней', 'o ney'),
              word('о нас', 'o nas'),
              word('о вас', 'o vas'),
              word('о них', 'o nikh'),
            ],
          },
        ],
      },
      {
        id: 'pronouns-possessive',
        title: 'Possessive Pronouns (Nominative)',
        note: 'его (his), её (her), and их (their) never change form regardless of gender, number, or case.',
        columns: ['Owner', 'Masculine', 'Neuter', 'Feminine', 'Plural'],
        rows: [
          {
            label: 'my (я)',
            cells: [
              word('мой', 'moy'),
              word('моё', 'moyo'),
              word('моя', 'moya'),
              word('мои', 'moi'),
            ],
          },
          {
            label: 'your inf. (ты)',
            cells: [
              word('твой', 'tvoy'),
              word('твоё', 'tvoyo'),
              word('твоя', 'tvoya'),
              word('твои', 'tvoi'),
            ],
          },
          {
            label: 'our (мы)',
            cells: [
              word('наш', 'nash'),
              word('наше', 'nashe'),
              word('наша', 'nasha'),
              word('наши', 'nashi'),
            ],
          },
          {
            label: 'your form./pl. (вы)',
            cells: [
              word('ваш', 'vash'),
              word('ваше', 'vashe'),
              word('ваша', 'vasha'),
              word('ваши', 'vashi'),
            ],
          },
          {
            label: 'his / her / their',
            cells: [
              word('его', 'yevo'),
              word('её', 'yeyo'),
              word('их', 'ikh'),
              'never changes',
            ],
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
      'Russian verbs belong mostly to 1st (-е-) or 2nd (-и-) conjugation in the present tense, and agree only by gender/number in the past.',
    tables: [
      {
        id: 'verb-present-endings',
        title: 'Present / Simple Future Endings',
        note: 'Most verbs ending in -ить belong to 2nd conjugation; most -ать, -еть, -овать verbs belong to 1st.',
        columns: ['Person', '1st Conjugation (-е-)', '2nd Conjugation (-и-)'],
        rows: [
          { label: 'я (I)', cells: ['-ю / -у', '-ю / -у'] },
          { label: 'ты (you inf.)', cells: ['-ешь (-ёшь)', '-ишь'] },
          { label: 'он / она (he/she)', cells: ['-ет (-ёт)', '-ит'] },
          { label: 'мы (we)', cells: ['-ем (-ём)', '-им'] },
          { label: 'вы (you form./pl.)', cells: ['-ете (-ёте)', '-ите'] },
          { label: 'они (they)', cells: ['-ют / -ут', '-ят / -ат'] },
        ],
      },
      {
        id: 'verb-worked-core',
        title: 'High-Frequency Verb Conjugations',
        note: 'Tap any verb form to hear how it sounds in natural speech.',
        columns: ['Person', 'работать (work, I)', 'говорить (speak, II)', 'жить (live, I)', 'хотеть (want, mix)', 'мочь (can, I)', 'идти (go, I)'],
        rows: [
          {
            label: 'я',
            cells: [
              ex('работа', 'ю', 'rabotayu'),
              ex('говор', 'ю', 'govoryu'),
              ex('жив', 'у', 'zhivu'),
              ex('хоч', 'у', 'khochu'),
              ex('мог', 'у', 'mogu'),
              ex('ид', 'у', 'idu'),
            ],
          },
          {
            label: 'ты',
            cells: [
              ex('работа', 'ешь', 'rabotayesh\''),
              ex('говор', 'ишь', 'govorish\''),
              ex('жив', 'ёшь', 'zhivyosh\''),
              ex('хоч', 'ешь', 'khochesh\''),
              ex('мож', 'ешь', 'mozhesh\''),
              ex('ид', 'ёшь', 'idyosh\''),
            ],
          },
          {
            label: 'он / она',
            cells: [
              ex('работа', 'ет', 'rabotayet'),
              ex('говор', 'ит', 'govorit'),
              ex('жив', 'ёт', 'zhivyot'),
              ex('хоч', 'ет', 'khochet'),
              ex('мож', 'ет', 'mozhet'),
              ex('ид', 'ёт', 'idyot'),
            ],
          },
          {
            label: 'мы',
            cells: [
              ex('работа', 'ем', 'rabotayem'),
              ex('говор', 'им', 'govorim'),
              ex('жив', 'ём', 'zhivyom'),
              ex('хот', 'им', 'khotim'),
              ex('мож', 'ем', 'mozhem'),
              ex('ид', 'ём', 'idyom'),
            ],
          },
          {
            label: 'вы',
            cells: [
              ex('работа', 'ете', 'rabotayete'),
              ex('говор', 'ите', 'govorite'),
              ex('жив', 'ёте', 'zhivyote'),
              ex('хот', 'ите', 'khotite'),
              ex('мож', 'ете', 'mozhete'),
              ex('ид', 'ёте', 'idyote'),
            ],
          },
          {
            label: 'они',
            cells: [
              ex('работа', 'ют', 'rabotayut'),
              ex('говор', 'ят', 'govoryat'),
              ex('жив', 'ут', 'zhivut'),
              ex('хот', 'ят', 'khotyat'),
              ex('мог', 'ут', 'mogut'),
              ex('ид', 'ут', 'idut'),
            ],
          },
        ],
      },
      {
        id: 'verb-byt-past-imp',
        title: 'быть (to be) & Past Tense Rule',
        note: 'Past tense ignores person (я/ты/он all share the same ending) and agrees only with gender or plural.',
        columns: ['Form', 'Ending', 'работать (worked)', 'быть (was / will be)'],
        rows: [
          {
            label: 'Present',
            cells: ['—', word('работаю…', 'rabotayu…'), 'omitted (есть = exists)'],
          },
          {
            label: 'Past — Masc.',
            cells: ['-л', ex('работа', 'л', 'rabotal'), word('был', 'byl', 'was')],
          },
          {
            label: 'Past — Fem.',
            cells: ['-ла', ex('работа', 'ла', 'rabotala'), word('была', 'byla', 'was')],
          },
          {
            label: 'Past — Neut.',
            cells: ['-ло', ex('работа', 'ло', 'rabotalo'), word('было', 'bylo', 'was')],
          },
          {
            label: 'Past — Plural',
            cells: ['-ли', ex('работа', 'ли', 'rabotali'), word('были', 'byli', 'were')],
          },
          {
            label: 'Future (я / ты / мы)',
            cells: ['буду + inf.', word('буду работать', 'budu rabotat\''), word('буду / будешь / будем', 'budu / budesh\' / budem')],
          },
        ],
      },
      {
        id: 'verb-aspect-pairs',
        title: 'Essential Aspect Pairs (Imperfective vs. Perfective)',
        note: 'Imperfective describes ongoing or repeated actions. Perfective describes a single completed result.',
        columns: ['Meaning', 'Imperfective (process/habit)', 'Perfective (single result)', 'Imperative Example'],
        rows: [
          {
            label: 'to do / make',
            cells: [
              word('делать', 'delat\''),
              word('сделать', 'sdelat\''),
              word('делай / сделай', 'delay / sdelay'),
            ],
          },
          {
            label: 'to speak / say',
            cells: [
              word('говорить', 'govorit\''),
              word('сказать', 'skazat\''),
              word('говори / скажи', 'govori / skazhi'),
            ],
          },
          {
            label: 'to read',
            cells: [
              word('читать', 'chitat\''),
              word('прочитать', 'prochitat\''),
              word('читай', 'chitay'),
            ],
          },
          {
            label: 'to write',
            cells: [
              word('писать', 'pisat\''),
              word('написать', 'napisat\''),
              word('пиши / напиши', 'pishi / napishi'),
            ],
          },
          {
            label: 'to buy',
            cells: [
              word('покупать', 'pokupat\''),
              word('купить', 'kupit\''),
              word('купи', 'kupi'),
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'prepositions',
    title: 'Prepositions & Cases',
    shortLabel: 'Prepositions',
    description:
      'Every Russian preposition requires a specific case. Use this lookup table whenever you are unsure which ending follows a preposition.',
    tables: [
      {
        id: 'prepositions-by-case',
        title: 'Key Prepositions Grouped by Required Case',
        note: 'Genitive has the largest group of everyday prepositions.',
        columns: ['Required Case', 'Prepositions', 'Example Phrase'],
        rows: [
          {
            label: 'Genitive',
            cells: [
              'без (without), для (for), до (until), из (from/out), от (from), после (after), у (by/at), около (near), кроме (except), вокруг (around)',
              word('без сахара', 'bez sakhara', 'without sugar'),
            ],
          },
          {
            label: 'Dative',
            cells: [
              'к (toward/to a person), по (along / by / according to), благодаря (thanks to)',
              word('к врачу', 'k vrachu', 'to the doctor'),
            ],
          },
          {
            label: 'Accusative',
            cells: [
              'в / на (motion into/onto), через (through / in time), про (about), за (for / behind — motion)',
              word('через час', 'cherez chas', 'in an hour'),
            ],
          },
          {
            label: 'Instrumental',
            cells: [
              'с (with), над (above), под (under — location), перед (in front of), между (between), за (behind — location)',
              word('с другом', 's drugom', 'with a friend'),
            ],
          },
          {
            label: 'Prepositional',
            cells: [
              'в / на (static location), о / об (about), при (during / in presence of)',
              word('о работе', 'o rabote', 'about work'),
            ],
          },
        ],
      },
      {
        id: 'prepositions-dual',
        title: 'Motion vs. Location (Dual-Case Prepositions)',
        note: 'Ask yourself: is something moving to a place (Accusative) or already there (Prepositional / Instrumental)?',
        columns: ['Preposition', 'Location (Static)', 'Motion (Direction)'],
        rows: [
          {
            label: 'в (in / into)',
            cells: [
              word('в городе (Prep.)', 'v gorode', 'in the city'),
              word('в город (Acc.)', 'v gorod', 'to/into the city'),
            ],
          },
          {
            label: 'на (on / onto)',
            cells: [
              word('на работе (Prep.)', 'na rabote', 'at work'),
              word('на работу (Acc.)', 'na rabotu', 'to work'),
            ],
          },
          {
            label: 'под (under)',
            cells: [
              word('под столом (Inst.)', 'pod stolom', 'under the table'),
              word('под стол (Acc.)', 'pod stol', 'to under the table'),
            ],
          },
          {
            label: 'за (behind)',
            cells: [
              word('за домом (Inst.)', 'za domom', 'behind the house'),
              word('за дом (Acc.)', 'za dom', 'to behind the house'),
            ],
          },
        ],
      },
    ],
  },
];
