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

export const ENGLISH_GRAMMAR: GrammarSection[] = [
  {
    id: 'articles',
    title: 'Articles',
    shortLabel: 'Articles',
    description:
      'English articles do not change for gender or number. You only choose between general (a / an), specific (the), or no article — and follow predictable plural patterns.',
    tables: [
      {
        id: 'en-articles',
        title: 'Articles (a / an / the / Ø)',
        note: 'Choose a vs. an by SOUND, not spelling: an hour (silent h), a university (“yoo” sound).',
        columns: ['Article', 'When to use', 'Example', 'Tip'],
        rows: [
          {
            label: 'a',
            cells: [
              'Singular, general, consonant sound',
              word('a book', 'uh buk', 'any one book'),
              'First mention',
            ],
          },
          {
            label: 'an',
            cells: [
              'Singular, general, vowel sound',
              word('an hour', 'an owr', '60 minutes'),
              'Also: an apple, an email',
            ],
          },
          {
            label: 'the',
            cells: [
              'Specific, known, or unique item',
              word('the sun', 'thuh sun', 'only one exists'),
              'Use when both speakers know which',
            ],
          },
          {
            label: 'No article (Ø)',
            cells: [
              'General plurals & uncountables',
              word('I like coffee', 'eye lyke KAW-fee', 'coffee in general'),
              'Also: meals, languages, most countries',
            ],
          },
        ],
      },
      {
        id: 'en-plurals',
        title: 'Noun Plural Rules',
        note: 'Most nouns simply add -s. A few everyday words have irregular plurals you memorize once.',
        columns: ['Pattern', 'Singular', 'Plural', 'Note'],
        rows: [
          {
            label: 'Standard (+ s)',
            cells: [
              word('book', 'buk'),
              ex('book', 's', 'buks'),
              'Most English nouns',
            ],
          },
          {
            label: '-s, -sh, -ch, -x (+ es)',
            cells: [
              word('bus', 'bus'),
              ex('bus', 'es', 'BUS-iz'),
              'Also: box → boxes, watch → watches',
            ],
          },
          {
            label: 'Consonant + y (→ ies)',
            cells: [
              word('city', 'SIT-ee'),
              ex('cit', 'ies', 'SIT-eez'),
              'Vowel + y keeps y: day → days',
            ],
          },
          {
            label: '-f / -fe (→ ves)',
            cells: [
              word('leaf', 'leef'),
              ex('lea', 'ves', 'leevz'),
              'Also: knife → knives, shelf → shelves',
            ],
          },
          {
            label: 'Irregular (common)',
            cells: [
              word('child / person', 'chylde / PUR-sun'),
              word('children / people', 'CHIL-drun / PEE-pul'),
              'Also: man → men, foot → feet, tooth → teeth',
            ],
          },
          {
            label: 'Same sg. & pl.',
            cells: [
              word('fish / sheep', 'fish / sheep'),
              word('fish / sheep', 'fish / sheep'),
              'No -s added in standard use',
            ],
          },
        ],
      },
      {
        id: 'en-countable',
        title: 'Countable vs. Uncountable',
        note: 'Uncountable nouns (water, music, advice, information, money) stay singular and never take a/an.',
        columns: ['Meaning', 'Countable (apples, chairs)', 'Uncountable (water, time)'],
        rows: [
          {
            label: 'Large amount',
            cells: [
              word('many books', 'MEN-ee buks'),
              word('much time', 'much tyme'),
            ],
          },
          {
            label: 'Small amount (enough)',
            cells: [
              word('a few friends', 'uh fyoo frendz'),
              word('a little sugar', 'uh LIT-ul SHUG-ur'),
            ],
          },
          {
            label: 'Small amount (almost none)',
            cells: [
              word('few chances', 'fyoo CHAN-siz'),
              word('little water', 'LIT-ul WAH-tur'),
            ],
          },
          {
            label: 'Positive everyday',
            cells: [
              word('a lot of ideas', 'uh lot uv eye-DEE-uz'),
              word('a lot of coffee', 'uh lot uv KAW-fee'),
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'nouns-adjectives',
    title: 'Nouns & Adj.',
    shortLabel: 'Nouns & Adj.',
    description:
      'English adjectives always go BEFORE the noun and never change for singular or plural (“a new car” / “two new cars”).',
    tables: [
      {
        id: 'en-comparatives',
        title: 'Comparatives & Superlatives',
        note: 'Always pair comparatives with than (“taller than”) and superlatives with the (“the tallest”).',
        columns: ['Adjective Type', 'Base', 'Comparative (“more”)', 'Superlative (“most”)'],
        rows: [
          {
            label: '1 syllable (+ er / est)',
            cells: [
              word('fast', 'fast'),
              ex('fast', 'er', 'FAS-tur'),
              ex('the fast', 'est', 'thuh FAS-tist'),
            ],
          },
          {
            label: 'Ends in -e (+ r / st)',
            cells: [
              word('nice', 'nyce'),
              ex('nic', 'er', 'NY-sur'),
              ex('the nic', 'est', 'thuh NY-sist'),
            ],
          },
          {
            label: 'Ends in -y (→ ier / iest)',
            cells: [
              word('easy', 'EE-zee'),
              ex('eas', 'ier', 'EE-zee-ur'),
              ex('the eas', 'iest', 'thuh EE-zee-ist'),
            ],
          },
          {
            label: '2+ syllables (more / most)',
            cells: [
              word('expensive', 'ik-SPEN-siv'),
              word('more expensive', 'mor ik-SPEN-siv'),
              word('the most expensive', 'thuh mohst ik-SPEN-siv'),
            ],
          },
          {
            label: 'Irregular: good',
            cells: [
              word('good', 'gud'),
              word('better', 'BET-ur'),
              word('the best', 'thuh best'),
            ],
          },
          {
            label: 'Irregular: bad / far',
            cells: [
              word('bad / far', 'bad / far'),
              word('worse / farther', 'wurs / FAR-thur'),
              word('the worst / farthest', 'thuh wurst / FAR-thist'),
            ],
          },
        ],
      },
      {
        id: 'en-demonstratives',
        title: 'Demonstratives & Adjective Order',
        note: 'Natural order before a noun: Opinion → Size → Age → Color → Material (“a lovely small old wooden table”).',
        columns: ['Distance', 'Singular', 'Plural', 'Example'],
        rows: [
          {
            label: 'Near me',
            cells: [
              word('this', 'this'),
              word('these', 'theez'),
              word('this cup / these cups', 'this kup / theez kups'),
            ],
          },
          {
            label: 'Farther away',
            cells: [
              word('that', 'that'),
              word('those', 'thohz'),
              word('that bus / those buses', 'that bus / thohz BUS-iz'),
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
      'English sentences almost always require an explicit subject pronoun (you cannot drop “I”, “he”, or “it”).',
    tables: [
      {
        id: 'en-pronouns',
        title: 'Personal, Possessive & Reflexive Pronouns',
        note: 'Never mix up its (belonging to it) and it’s (short for “it is” or “it has”).',
        columns: ['Subject', 'Object', 'Possessive Adj.', 'Possessive Pron.', 'Reflexive'],
        rows: [
          {
            label: '1st sg.',
            cells: [
              word('I', 'eye'),
              word('me', 'mee'),
              word('my', 'my'),
              word('mine', 'myne'),
              word('myself', 'my-SELF'),
            ],
          },
          {
            label: '2nd sg./pl.',
            cells: [
              word('you', 'yoo'),
              word('you', 'yoo'),
              word('your', 'yor'),
              word('yours', 'yorz'),
              word('yourself / yourselves', 'yor-SELF'),
            ],
          },
          {
            label: '3rd sg. (m.)',
            cells: [
              word('he', 'hee'),
              word('him', 'him'),
              word('his', 'hiz'),
              word('his', 'hiz'),
              word('himself', 'him-SELF'),
            ],
          },
          {
            label: '3rd sg. (f.)',
            cells: [
              word('she', 'shee'),
              word('her', 'hur'),
              word('her', 'hur'),
              word('hers', 'hurz'),
              word('herself', 'hur-SELF'),
            ],
          },
          {
            label: '3rd sg. (thing)',
            cells: [
              word('it', 'it'),
              word('it', 'it'),
              word('its', 'its'),
              '—',
              word('itself', 'it-SELF'),
            ],
          },
          {
            label: '1st pl.',
            cells: [
              word('we', 'wee'),
              word('us', 'us'),
              word('our', 'owr'),
              word('ours', 'owrz'),
              word('ourselves', 'owr-SELVZ'),
            ],
          },
          {
            label: '3rd pl.',
            cells: [
              word('they', 'thay'),
              word('them', 'them'),
              word('their', 'thair'),
              word('theirs', 'thairz'),
              word('themselves', 'them-SELVZ'),
            ],
          },
        ],
      },
      {
        id: 'en-questions',
        title: 'Question Words (Wh-)',
        note: 'Remember English question order: Question word + helper (do/is/can) + subject + verb (“Where do you live?”).',
        columns: ['Word', 'Asks about', 'Example', 'Answer cue'],
        rows: [
          {
            label: 'Who',
            cells: [
              'Person',
              word('Who called you?', 'hoo kawld yoo'),
              'My sister',
            ],
          },
          {
            label: 'What',
            cells: [
              'Thing / info',
              word('What time is it?', 'wut tyme iz it'),
              'Three o’clock',
            ],
          },
          {
            label: 'Where',
            cells: [
              'Place',
              word('Where do you work?', 'wair doo yoo wurk'),
              'Downtown',
            ],
          },
          {
            label: 'When',
            cells: [
              'Time / date',
              word('When is the flight?', 'wen iz thuh flyte'),
              'On Friday',
            ],
          },
          {
            label: 'Why',
            cells: [
              'Reason',
              word('Why are you late?', 'wye ar yoo layt'),
              'Because of traffic',
            ],
          },
          {
            label: 'How',
            cells: [
              'Method / state / amount',
              word('How much is this?', 'how much iz this'),
              'Ten dollars',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'verbs',
    title: 'Verbs',
    shortLabel: 'Verbs',
    description:
      'English verbs have very few endings — the main secret is pairing auxiliary verbs (do, be, have, will) with the right tense and learning high-frequency irregular past forms.',
    tables: [
      {
        id: 'en-helpers',
        title: 'Essential Verbs: be / have / do',
        note: 'He / she / it takes -s in the present simple (is, has, does).',
        columns: ['Subject', 'be (present / past)', 'have (present / past)', 'do (present / past)'],
        rows: [
          {
            label: 'I',
            cells: [
              word('am / was', 'am / wuz'),
              word('have / had', 'hav / had'),
              word('do / did', 'doo / did'),
            ],
          },
          {
            label: 'you / we / they',
            cells: [
              word('are / were', 'ar / wur'),
              word('have / had', 'hav / had'),
              word('do / did', 'doo / did'),
            ],
          },
          {
            label: 'he / she / it',
            cells: [
              word('is / was', 'iz / wuz'),
              word('has / had', 'haz / had'),
              word('does / did', 'duz / did'),
            ],
          },
        ],
      },
      {
        id: 'en-tenses',
        title: 'Core Everyday Tenses',
        note: 'Use Present Continuous for right now, Present Simple for habits, and Present Perfect for life experience or results connected to now.',
        columns: ['Tense', 'Example', 'When to use'],
        rows: [
          {
            label: 'Present Simple',
            cells: [
              word('I drink coffee every day', 'eye dringk KAW-fee EV-ree day'),
              'Habits, facts, schedules',
            ],
          },
          {
            label: 'Present Continuous',
            cells: [
              word('I am cooking dinner', 'eye am KUK-ing DIN-ur'),
              'Happening right now',
            ],
          },
          {
            label: 'Past Simple',
            cells: [
              word('We visited Rome last year', 'wee VIZ-ih-tid rohm last yeer'),
              'Finished past time',
            ],
          },
          {
            label: 'Past Continuous',
            cells: [
              word('I was sleeping when you called', 'eye wuz SLEE-ping wen yoo kawld'),
              'Background action in past',
            ],
          },
          {
            label: 'Present Perfect',
            cells: [
              word('I have finished my work', 'eye hav FIN-isht my wurk'),
              'Past action with present result',
            ],
          },
          {
            label: 'Future (going to)',
            cells: [
              word('I am going to travel soon', 'eye am GOH-ing too TRAV-ul soon'),
              'Already decided plan',
            ],
          },
          {
            label: 'Future (will)',
            cells: [
              word('I will help you carry that', 'eye wil help yoo KAIR-ee that'),
              'Instant decision, offer, promise',
            ],
          },
        ],
      },
      {
        id: 'en-irregulars',
        title: 'Top Irregular Verbs',
        note: 'Regular verbs add -ed (worked, walked, played). These core verbs change their vowel or shape.',
        columns: ['Base Form', 'Past Simple', 'Past Participle', 'Example (past)'],
        rows: [
          { label: 'go', cells: [word('went', 'went'), word('gone', 'gawn'), 'we went home'] },
          { label: 'see', cells: [word('saw', 'saw'), word('seen', 'seen'), 'I saw a movie'] },
          { label: 'eat', cells: [word('ate', 'ayt'), word('eaten', 'EE-tun'), 'she ate lunch'] },
          { label: 'take', cells: [word('took', 'tuk'), word('taken', 'TAY-kun'), 'he took the bus'] },
          { label: 'make', cells: [word('made', 'mayd'), word('made', 'mayd'), 'they made tea'] },
          { label: 'come', cells: [word('came', 'kaym'), word('come', 'kum'), 'she came early'] },
          { label: 'get', cells: [word('got', 'got'), word('gotten / got', 'GOT-un'), 'I got a message'] },
          { label: 'give', cells: [word('gave', 'gayv'), word('given', 'GIV-un'), 'he gave a gift'] },
          { label: 'know', cells: [word('knew', 'noo'), word('known', 'nohn'), 'we knew the way'] },
          { label: 'write', cells: [word('wrote', 'roht'), word('written', 'RIT-un'), 'I wrote a note'] },
        ],
      },
      {
        id: 'en-modals',
        title: 'Common Modal Verbs',
        note: 'Modals never add -s and are always followed directly by the base verb (NO “to”): “She can swim”, not “She cans to swim”.',
        columns: ['Modal', 'Main Use', 'Example'],
        rows: [
          { label: 'can / could', cells: ['Ability / polite request', word('Could you repeat that?', 'kud yoo rih-PEET that')] },
          { label: 'should', cells: ['Friendly advice', word('You should rest today', 'yoo shud rest tuh-DAY')] },
          { label: 'must / have to', cells: ['Strong rule / need', word('I have to leave now', 'eye hav too leev now')] },
          { label: 'might', cells: ['Small possibility', word('It might rain later', 'it myte rayn LAY-tur')] },
          { label: 'would', cells: ['Polite offer / choice', word('I would like water, please', 'eye wud lyke WAH-tur pleez')] },
        ],
      },
    ],
  },
  {
    id: 'prepositions',
    title: 'Prepositions',
    shortLabel: 'Prepositions',
    description:
      'Think of in / on / at as zooming in from big (months, cities) to medium (days, streets) to exact (clock times, addresses).',
    tables: [
      {
        id: 'en-in-on-at',
        title: 'In / On / At (Time & Place)',
        note: 'Memorize this zoom rule and most preposition mistakes disappear immediately.',
        columns: ['Preposition', 'Size / Precision', 'Time Examples', 'Place Examples'],
        rows: [
          {
            label: 'in',
            cells: [
              'Broad / enclosed',
              word('in July / in 2026 / in the morning', 'in joo-LY / in thuh MOR-ning'),
              word('in New York / in the kitchen', 'in noo york / in thuh KICH-un'),
            ],
          },
          {
            label: 'on',
            cells: [
              'Day / flat surface',
              word('on Monday / on May 5', 'on MUN-day / on may fyve'),
              word('on the table / on the bus', 'on thuh TAY-bul / on thuh bus'),
            ],
          },
          {
            label: 'at',
              cells: [
              'Exact point',
              word('at 8:00 / at noon / at night', 'at ayt / at noon / at nyte'),
              word('at home / at the station', 'at hohm / at thuh STAY-shun'),
            ],
          },
        ],
      },
      {
        id: 'en-phrasal-verbs',
        title: 'Everyday Phrasal Verbs',
        note: 'English speakers often prefer short verb + preposition pairs over longer formal verbs.',
        columns: ['Phrasal Verb', 'Meaning', 'Example'],
        rows: [
          { label: 'wake up', cells: ['Stop sleeping', word('I wake up at seven', 'eye wayk up at SEV-un')] },
          { label: 'turn on / off', cells: ['Start / stop a device or light', word('Turn off the lights', 'turn awf thuh lyts')] },
          { label: 'look for', cells: ['Try to find', word('I am looking for my keys', 'eye am LUK-ing for my keez')] },
          { label: 'pick up', cells: ['Collect or lift something', word('Can you pick up milk?', 'kan yoo pik up milk')] },
          { label: 'put on', cells: ['Get dressed in clothes', word('Put on your jacket', 'put on yor JAK-it')] },
          { label: 'find out', cells: ['Discover information', word('We found out yesterday', 'wee fownd owt YES-tur-day')] },
          { label: 'give up', cells: ['Stop trying / quit', word('Never give up', 'NEV-ur giv up')] },
          { label: 'get along', cells: ['Have a good relationship', word('They get along well', 'thay get uh-LAWNG wel')] },
        ],
      },
    ],
  },
];
