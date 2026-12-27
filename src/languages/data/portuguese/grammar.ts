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

export const PORTUGUESE_GRAMMAR: GrammarSection[] = [
  {
    id: 'articles',
    title: 'Articles',
    shortLabel: 'Articles',
    description:
      'Portuguese articles are short and consistent: they only change for gender (masculine / feminine) and number (singular / plural). Master these alongside common plural endings.',
    tables: [
      {
        id: 'pt-definite-articles',
        title: 'Definite Articles (“the”)',
        note: 'Unlike Italian or English, Brazilian Portuguese often uses definite articles before people’s first names (o Lucas, a Ana) and possessive adjectives (o meu carro).',
        columns: ['Gender', 'Singular', 'Plural', 'Example (sg. / pl.)'],
        rows: [
          {
            label: 'Masculine',
            cells: [
              word('o', 'oo'),
              word('os', 'oos'),
              word('o livro / os livros', 'oo LÌ-vroo / oos LÌ-vroos', 'the book(s)'),
            ],
          },
          {
            label: 'Feminine',
            cells: [
              word('a', 'a'),
              word('as', 'as'),
              word('a casa / as casas', 'a KÀ-za / as KÀ-zas', 'the house(s)'),
            ],
          },
        ],
      },
      {
        id: 'pt-indefinite-articles',
        title: 'Indefinite Articles (“a / an / some”)',
        note: 'The plural forms uns / umas mean “some” or “a few”.',
        columns: ['Gender', 'Singular', 'Plural', 'Example (sg. / pl.)'],
        rows: [
          {
            label: 'Masculine',
            cells: [
              word('um', 'ũ'),
              word('uns', 'ũs'),
              word('um amigo / uns amigos', 'ũ a-MÌ-goo / ũs a-MÌ-goos', 'a friend / some friends'),
            ],
          },
          {
            label: 'Feminine',
            cells: [
              word('uma', 'Ù-ma'),
              word('umas', 'Ù-mas'),
              word('uma praia / umas praias', 'Ù-ma PRÀ-ya / Ù-mas PRÀ-yas', 'a beach / some beaches'),
            ],
          },
        ],
      },
      {
        id: 'pt-plural-rules',
        title: 'Noun Plural Rules',
        note: 'Most nouns just add -s, but endings in -ão, -l, -m, and -r/-s/-z follow predictable patterns.',
        columns: ['Singular Ending', 'Plural Pattern', 'Example (sg.)', 'Example (pl.)'],
        rows: [
          {
            label: 'Vowel',
            cells: [
              '-s',
              word('carro', 'KÀ-hoo', 'car'),
              ex('carro', 's', 'KÀ-hoos', 'cars'),
            ],
          },
          {
            label: '-ão (most common)',
            cells: [
              '-ões',
              word('avião', 'a-vee-ÃW', 'airplane'),
              ex('avi', 'ões', 'a-vee-ÕYS', 'airplanes'),
            ],
          },
          {
            label: '-ão (some nouns)',
            cells: [
              '-ães / -ãos',
              word('pão', 'pãw', 'bread'),
              ex('p', 'ães', 'pãys', 'loaves of bread'),
            ],
          },
          {
            label: '-al / -el / -ol / -ul',
            cells: [
              '-ais / -éis / -óis / -uis',
              word('hotel', 'o-TÉW', 'hotel'),
              ex('hot', 'éis', 'o-TÉYS', 'hotels'),
            ],
          },
          {
            label: '-m',
            cells: [
              '-ns',
              word('viagem', 'vee-À-jẽy', 'trip'),
              ex('viage', 'ns', 'vee-À-jẽys', 'trips'),
            ],
          },
          {
            label: '-r / -z / -s (stressed)',
            cells: [
              '-es',
              word('flor', 'flor', 'flower'),
              ex('flor', 'es', 'FLÓ-rees', 'flowers'),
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
      'Adjectives usually come after the noun and match its gender and number. Brazilian Portuguese also uses two verbs for “to be” — ser and estar — which change an adjective’s meaning.',
    tables: [
      {
        id: 'pt-adj-agreement',
        title: 'Adjective Agreement Patterns',
        note: 'Adjectives ending in -e or consonants like -l and -z stay the same for masculine and feminine.',
        columns: ['Type', 'Masc. Sg.', 'Fem. Sg.', 'Masc. Pl.', 'Fem. Pl.'],
        rows: [
          {
            label: '-o / -a (4 forms)',
            cells: [
              ex('nov', 'o', 'NÓ-voo', 'new'),
              ex('nov', 'a', 'NÓ-va', 'new'),
              ex('nov', 'os', 'NÓ-voos', 'new'),
              ex('nov', 'as', 'NÓ-vas', 'new'),
            ],
          },
          {
            label: '-e (2 forms)',
            cells: [
              ex('grand', 'e', 'GRÃ-jee', 'big'),
              ex('grand', 'e', 'GRÃ-jee', 'big'),
              ex('grand', 'es', 'GRÃ-jees', 'big'),
              ex('grand', 'es', 'GRÃ-jees', 'big'),
            ],
          },
          {
            label: '-l (2 forms)',
            cells: [
              ex('fáci', 'l', 'FÀ-sew', 'easy'),
              ex('fáci', 'l', 'FÀ-sew', 'easy'),
              ex('fáce', 'is', 'FÀ-seys', 'easy'),
              ex('fáce', 'is', 'FÀ-seys', 'easy'),
            ],
          },
          {
            label: '-or / -ês (nationality)',
            cells: [
              ex('brasileir', 'o', 'bra-zee-LÉY-roo', 'Brazilian'),
              ex('brasileir', 'a', 'bra-zee-LÉY-ra', 'Brazilian'),
              ex('brasileir', 'os', 'bra-zee-LÉY-roos', 'Brazilian'),
              ex('brasileir', 'as', 'bra-zee-LÉY-ras', 'Brazilian'),
            ],
          },
          {
            label: '-ão (4 forms)',
            cells: [
              ex('alem', 'ão', 'a-le-MÃW', 'German'),
              ex('alem', 'ã', 'a-le-MÃ', 'German'),
              ex('alem', 'ães', 'a-le-MÃYS', 'German'),
              ex('alem', 'ãs', 'a-le-MÃS', 'German'),
            ],
          },
        ],
      },
      {
        id: 'pt-ser-vs-estar',
        title: 'Ser vs. Estar Meaning Shifts',
        note: 'Use ser for lasting traits, identity, origin, and time. Use estar for temporary states, moods, and locations of people or movable things.',
        columns: ['Adjective', 'With ser (lasting trait)', 'With estar (right now)'],
        rows: [
          {
            label: 'bonito',
            cells: [
              word('bonito', 'bo-NÌ-too', 'pretty / handsome'),
              word('é bonito', 'é bo-NÌ-too', 'is naturally good-looking'),
              word('está bonito', 'es-TÀ bo-NÌ-too', 'looks great today'),
            ],
          },
          {
            label: 'chato',
            cells: [
              word('chato', 'SHÀ-too', 'boring / annoying'),
              word('é chato', 'é SHÀ-too', 'is a boring/annoying person'),
              word('está chato', 'es-TÀ SHÀ-too', 'is being annoying right now'),
            ],
          },
          {
            label: 'nervoso',
            cells: [
              word('nervoso', 'ner-VÓ-zoo', 'nervous / tense'),
              word('é nervoso', 'é ner-VÓ-zoo', 'is an anxious person'),
              word('está nervoso', 'es-TÀ ner-VÓ-zoo', 'feels nervous right now'),
            ],
          },
          {
            label: 'bom',
            cells: [
              word('bom', 'bõ', 'good'),
              word('é bom', 'é bõ', 'is good quality / kind'),
              word('está bom', 'es-TÀ bõ', 'tastes good / is fine now'),
            ],
          },
          {
            label: 'aberto',
            cells: [
              word('aberto', 'a-BÉR-too', 'open'),
              word('é aberto', 'é a-BÉR-too', 'is open-minded'),
              word('está aberto', 'es-TÀ a-BÉR-too', 'is open (a shop/door)'),
            ],
          },
          {
            label: 'pronto',
            cells: [
              word('pronto', 'PRÕ-too', 'ready'),
              word('é pronto', 'é PRÕ-too', 'comes pre-made'),
              word('está pronto', 'es-TÀ PRÕ-too', 'is ready now'),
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
      'In everyday Brazilian Portuguese, você replaces tu and a gente replaces nós — and both take the simpler third-person singular verb form.',
    tables: [
      {
        id: 'pt-subject-pronouns',
        title: 'Subject Pronouns',
        note: 'Spoken BR almost always says “a gente vai” (we go) instead of “nós vamos”. Both are understood everywhere.',
        columns: ['Person', 'Pronoun', 'Verb Form', 'Example'],
        rows: [
          {
            label: 'I',
            cells: [
              word('eu', 'éy-oo'),
              '1st sg.',
              word('eu falo', 'éy-oo FÀ-loo', 'I speak'),
            ],
          },
          {
            label: 'you (sg.)',
            cells: [
              word('você', 'vo-SÉ'),
              '3rd sg.',
              word('você fala', 'vo-SÉ FÀ-la', 'you speak'),
            ],
          },
          {
            label: 'he / she',
            cells: [
              word('ele / ela', 'É-lee / É-la'),
              '3rd sg.',
              word('ela fala', 'É-la FÀ-la', 'she speaks'),
            ],
          },
          {
            label: 'we (everyday BR)',
            cells: [
              word('a gente', 'a JẼ-chee'),
              '3rd sg.',
              word('a gente fala', 'a JẼ-chee FÀ-la', 'we speak'),
            ],
          },
          {
            label: 'we (standard)',
            cells: [
              word('nós', 'nós'),
              '1st pl.',
              word('nós falamos', 'nós fa-LÃ-moos', 'we speak'),
            ],
          },
          {
            label: 'you (pl.)',
            cells: [
              word('vocês', 'vo-SÉS'),
              '3rd pl.',
              word('vocês falam', 'vo-SÉS FÀ-lãw', 'you all speak'),
            ],
          },
          {
            label: 'they',
            cells: [
              word('eles / elas', 'É-lees / É-las'),
              '3rd pl.',
              word('eles falam', 'É-lees FÀ-lãw', 'they speak'),
            ],
          },
        ],
      },
      {
        id: 'pt-object-reflexive',
        title: 'Object & Reflexive Pronouns',
        note: 'In speech, Brazilians place me/te/se/nos before the verb (“ele me viu”). Formal writing uses o/a/os/as; everyday speech often says “eu vi ele”.',
        columns: ['Person', 'Me / To me (direct/indirect)', 'Reflexive', 'Example'],
        rows: [
          {
            label: 'eu',
            cells: [
              word('me', 'mee'),
              word('me', 'mee'),
              word('ele me ligou', 'É-lee mee lee-GÓ', 'he called me'),
            ],
          },
          {
            label: 'você (casual)',
            cells: [
              word('te / você', 'chee / vo-SÉ'),
              word('se', 'see'),
              word('eu te amo', 'éy-oo chee Ã-moo', 'I love you'),
            ],
          },
          {
            label: 'ele / ela',
            cells: [
              word('o, a / lhe', 'oo, a / lyee'),
              word('se', 'see'),
              word('ela se chama Ana', 'É-la see SHÃ-ma Ã-na', 'her name is Ana'),
            ],
          },
          {
            label: 'nós / a gente',
            cells: [
              word('nos', 'noos'),
              word('nos / se', 'noos / see'),
              word('a gente se vê', 'a JẼ-chee see vé', 'see you soon'),
            ],
          },
          {
            label: 'eles / elas',
            cells: [
              word('os, as / lhes', 'oos, as / lyees'),
              word('se', 'see'),
              word('eles se sentam', 'É-lees see SẼ-tãw', 'they sit down'),
            ],
          },
        ],
      },
      {
        id: 'pt-possessives',
        title: 'Possessive Pronouns',
        note: 'Possessives agree with the item owned, not the owner. To remove ambiguity between “your” and “his/her”, Brazilians love dele / dela / deles / delas.',
        columns: ['Owner', 'Masc. Sg.', 'Fem. Sg.', 'Masc. Pl.', 'Fem. Pl.'],
        rows: [
          {
            label: 'my (eu)',
            cells: [
              word('meu', 'méy-oo'),
              word('minha', 'MÌ-nya'),
              word('meus', 'méy-oos'),
              word('minhas', 'MÌ-nyas'),
            ],
          },
          {
            label: 'your (você)',
            cells: [
              word('seu', 'séy-oo'),
              word('sua', 'SÙ-a'),
              word('seus', 'séy-oos'),
              word('suas', 'SÙ-as'),
            ],
          },
          {
            label: 'his / her',
            cells: [
              word('dele / dela', 'DÉ-lee / DÉ-la'),
              word('dele / dela', 'DÉ-lee / DÉ-la'),
              word('dele / dela', 'DÉ-lee / DÉ-la'),
              word('dele / dela', 'DÉ-lee / DÉ-la'),
            ],
          },
          {
            label: 'our (nós)',
            cells: [
              word('nosso', 'NÓ-soo'),
              word('nossa', 'NÓ-sa'),
              word('nossos', 'NÓ-soos'),
              word('nossas', 'NÓ-sas'),
            ],
          },
          {
            label: 'their',
            cells: [
              word('deles / delas', 'DÉ-lees / DÉ-las'),
              word('deles / delas', 'DÉ-lees / DÉ-las'),
              word('deles / delas', 'DÉ-lees / DÉ-las'),
              word('deles / delas', 'DÉ-lees / DÉ-las'),
            ],
          },
        ],
      },
      {
        id: 'pt-demonstratives',
        title: 'Demonstratives (“this / that”)',
        note: 'Spoken Brazilian Portuguese frequently uses esse/essa/isso for both “this” and “that” near you, and aquele/aquela/aquilo for something farther away.',
        columns: ['Distance', 'Masc. Sg.', 'Fem. Sg.', 'Plural (m. / f.)', 'Neuter (“thing”)'],
        rows: [
          {
            label: 'Near me (formal)',
            cells: [
              word('este', 'ÉS-chee'),
              word('esta', 'ÉS-ta'),
              word('estes / estas', 'ÉS-chees / ÉS-tas'),
              word('isto', 'ÌS-too'),
            ],
          },
          {
            label: 'Near you / everyday BR',
            cells: [
              word('esse', 'É-see'),
              word('essa', 'É-sa'),
              word('esses / essas', 'É-sees / É-sas'),
              word('isso', 'Ì-soo'),
            ],
          },
          {
            label: 'Far from both',
            cells: [
              word('aquele', 'a-KÉ-lee'),
              word('aquela', 'a-KÉ-la'),
              word('aqueles / aquelas', 'a-KÉ-lees / a-KÉ-las'),
              word('aquilo', 'a-KÌ-loo'),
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
      'Portuguese verbs fall into three regular endings: -ar, -er, and -ir. With você and a gente sharing the third-person form, you only need four forms per tense in daily conversation.',
    tables: [
      {
        id: 'pt-regular-present',
        title: 'Regular Present Tense',
        note: 'In Brazil, você / ele / ela / a gente all use the exact same form.',
        columns: ['Subject', 'falar (-ar, speak)', 'comer (-er, eat)', 'abrir (-ir, open)'],
        rows: [
          {
            label: 'eu',
            cells: [
              ex('fal', 'o', 'FÀ-loo', 'I speak'),
              ex('com', 'o', 'KÕ-moo', 'I eat'),
              ex('abr', 'o', 'À-broo', 'I open'),
            ],
          },
          {
            label: 'você / ele / ela / a gente',
            cells: [
              ex('fal', 'a', 'FÀ-la', 'speaks'),
              ex('com', 'e', 'KÕ-mee', 'eats'),
              ex('abr', 'e', 'À-bree', 'opens'),
            ],
          },
          {
            label: 'nós',
            cells: [
              ex('fal', 'amos', 'fa-LÃ-moos', 'we speak'),
              ex('com', 'emos', 'ko-MẼ-moos', 'we eat'),
              ex('abr', 'imos', 'a-BRÌ-moos', 'we open'),
            ],
          },
          {
            label: 'vocês / eles / elas',
            cells: [
              ex('fal', 'am', 'FÀ-lãw', 'they speak'),
              ex('com', 'em', 'KÕ-mẽy', 'they eat'),
              ex('abr', 'em', 'À-brẽy', 'they open'),
            ],
          },
        ],
      },
      {
        id: 'pt-irregular-1',
        title: 'Essential Irregular Verbs (Part 1)',
        note: 'These four verbs power the majority of everyday Brazilian Portuguese sentences.',
        columns: ['Subject', 'ser (be)', 'estar (be)', 'ter (have)', 'ir (go)'],
        rows: [
          {
            label: 'eu',
            cells: [
              word('sou', 'sow'),
              word('estou', 'es-TOW'),
              word('tenho', 'TẼ-nyoo'),
              word('vou', 'vow'),
            ],
          },
          {
            label: 'você / ele / a gente',
            cells: [
              word('é', 'é'),
              word('está', 'es-TÀ'),
              word('tem', 'tẽy'),
              word('vai', 'vay'),
            ],
          },
          {
            label: 'nós',
            cells: [
              word('somos', 'SÕ-moos'),
              word('estamos', 'es-TÃ-moos'),
              word('temos', 'TẼ-moos'),
              word('vamos', 'VÃ-moos'),
            ],
          },
          {
            label: 'vocês / eles',
            cells: [
              word('são', 'sãw'),
              word('estão', 'es-TÃW'),
              word('têm', 'tẽy'),
              word('vão', 'vãw'),
            ],
          },
        ],
      },
      {
        id: 'pt-irregular-2',
        title: 'Essential Irregular Verbs (Part 2)',
        note: 'Notice that in casual speech, estar is often shortened to tô / tá / tamo / tão.',
        columns: ['Subject', 'fazer (do/make)', 'poder (can)', 'querer (want)', 'ver (see)'],
        rows: [
          {
            label: 'eu',
            cells: [
              word('faço', 'FÀ-soo'),
              word('posso', 'PÓ-soo'),
              word('quero', 'KÉ-roo'),
              word('vejo', 'VÉ-joo'),
            ],
          },
          {
            label: 'você / ele / a gente',
            cells: [
              word('faz', 'fas'),
              word('pode', 'PÓ-jee'),
              word('quer', 'kér'),
              word('vê', 'vé'),
            ],
          },
          {
            label: 'nós',
            cells: [
              word('fazemos', 'fa-ZẼ-moos'),
              word('podemos', 'po-DẼ-moos'),
              word('queremos', 'ke-RẼ-moos'),
              word('vemos', 'VẼ-moos'),
            ],
          },
          {
            label: 'vocês / eles',
            cells: [
              word('fazem', 'FÀ-zẽy'),
              word('podem', 'PÓ-dẽy'),
              word('querem', 'KÉ-rẽy'),
              word('veem', 'VÉ-ẽy'),
            ],
          },
        ],
      },
      {
        id: 'pt-tenses',
        title: 'Past, Ongoing & Future Tenses',
        note: 'Brazilian Portuguese prefers estar + gerund (-ndo) for actions happening right now and ir + infinitive for the future.',
        columns: ['Tense', 'falar (-ar)', 'comer (-er)', 'Use'],
        rows: [
          {
            label: 'Present Continuous',
            cells: [
              word('estou falando', 'es-TOW fa-LÃ-doo', 'I am speaking'),
              word('estou comendo', 'es-TOW ko-MẼ-doo', 'I am eating'),
              'Happening right now',
            ],
          },
          {
            label: 'Past (eu, completed)',
            cells: [
              ex('fal', 'ei', 'fa-LÉY', 'I spoke'),
              ex('com', 'i', 'ko-MÌ', 'I ate'),
              'Finished past action (perfeito)',
            ],
          },
          {
            label: 'Past (você/ele, completed)',
            cells: [
              ex('fal', 'ou', 'fa-LÓW', 'spoke'),
              ex('com', 'eu', 'ko-MÉY-oo', 'ate'),
              'Finished past action',
            ],
          },
          {
            label: 'Past (habitual / ongoing)',
            cells: [
              ex('fal', 'ava', 'fa-LÀ-va', 'used to speak'),
              ex('com', 'ia', 'ko-MÌ-a', 'used to eat'),
              'Background / habits (imperfeito)',
            ],
          },
          {
            label: 'Near Future (everyday)',
            cells: [
              word('vou falar', 'vow fa-LÀR', 'I am going to speak'),
              word('vou comer', 'vow ko-MÉR', 'I am going to eat'),
              'Most natural future in Brazil',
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
      'Portuguese prepositions fuse tightly with the definite articles o, a, os, and as — learning these contractions immediately makes your speech sound natural.',
    tables: [
      {
        id: 'pt-contractions',
        title: 'Preposition + Article Contractions',
        note: 'Also common in Brazil: em + um/uma → num/numa (“in a”), and de + um/uma → dum/duma (“of a”).',
        columns: ['Preposition', '+ o (m. sg.)', '+ a (f. sg.)', '+ os (m. pl.)', '+ as (f. pl.)'],
        rows: [
          {
            label: 'de (of / from)',
            cells: [
              word('do', 'doo', 'of/from the'),
              word('da', 'da', 'of/from the'),
              word('dos', 'doos', 'of/from the'),
              word('das', 'das', 'of/from the'),
            ],
          },
          {
            label: 'em (in / on / at)',
            cells: [
              word('no', 'noo', 'in/on the'),
              word('na', 'na', 'in/on the'),
              word('nos', 'noos', 'in/on the'),
              word('nas', 'nas', 'in/on the'),
            ],
          },
          {
            label: 'a (to / at)',
            cells: [
              word('ao', 'aw', 'to the'),
              word('à', 'à', 'to the'),
              word('aos', 'aws', 'to the'),
              word('às', 'às', 'to/at the'),
            ],
          },
          {
            label: 'por (by / through)',
            cells: [
              word('pelo', 'PÉ-loo', 'by/for the'),
              word('pela', 'PÉ-la', 'by/for the'),
              word('pelos', 'PÉ-loos', 'by/for the'),
              word('pelas', 'PÉ-las', 'by/for the'),
            ],
          },
        ],
      },
      {
        id: 'pt-por-vs-para',
        title: 'Por vs. Para Quick Guide',
        note: 'In casual Brazilian speech, para is very often pronounced (and informally written) as pra, and para o / para a become pro / pra.',
        columns: ['Preposition', 'Core Idea', 'Example', 'Meaning'],
        rows: [
          {
            label: 'para',
            cells: [
              'Destination / direction',
              word('vou para o Rio', 'vow PRÀ oo HÌ-oo'),
              'I am going to Rio',
            ],
          },
          {
            label: 'para',
            cells: [
              'Recipient / purpose',
              word('isso é para você', 'Ì-soo é PRÀ vo-SÉ'),
              'this is for you',
            ],
          },
          {
            label: 'para',
            cells: [
              'Deadline',
              word('para sexta', 'PRÀ SÉS-ta'),
              'by Friday',
            ],
          },
          {
            label: 'por',
            cells: [
              'Cause / reason',
              word('obrigado por vir', 'o-bree-GÀ-doo por veer'),
              'thanks for coming',
            ],
          },
          {
            label: 'por',
            cells: [
              'Exchange / price',
              word('por dez reais', 'por dés he-ÀYS'),
              'for ten reais',
            ],
          },
          {
            label: 'por',
            cells: [
              'Route / duration',
              word('pela rua', 'PÉ-la HÙ-a'),
              'along the street',
            ],
          },
        ],
      },
    ],
  },
];
