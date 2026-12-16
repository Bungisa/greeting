import type { TieAtomicActivity } from '../data/tieSchemeSyllabi2027';

export interface LessonStageRow {
  key: 'introduction' | 'competence' | 'design' | 'realisation';
  labelEn: string;
  labelSw: string;
  minutes: number;
  teachingActivities: string;
  learningActivities: string;
  assessmentCriteria: string;
}

export interface StageGenerationOptions {
  activity: TieAtomicActivity;
  specificActivity: string;
  durationMins: 40 | 80;
  isSwahili: boolean;
  /** Seed key (e.g. subject + form + code + lessonIndex) to vary phrasing per lesson. */
  lessonSeedKey: string;
  /** Previous variant index (kept for backwards compatibility). */
  previousVariant?: number;
  /** Recent variant indices (up to last 5) so consecutive lesson plans cycle through all distinct templates before repeating. */
  recentVariants?: number[];
  /** Optional manual refresh offset when teacher requests fresh phrasing. */
  manualVariationOffset?: number;
}

export interface GeneratedLessonStagesResult {
  stages: LessonStageRow[];
  variantIndex: number;
}

function cleanBulletPrefix(text: string): string {
  return String(text || '')
    .replace(/^[ivxlcdm]+\.\s*/i, '')
    .replace(/^\([a-z0-9]+\)\s*/i, '')
    .replace(/^\d+\.\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTrailingDot(text: string): string {
  return text.replace(/\.+$/, '').trim();
}

function lowerFirst(text: string): string {
  if (!text) return '';
  if (/^[A-Z]{2,}/.test(text)) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

const ENGLISH_LEADING_VERB_RE =
  /^(explain|describe|identify|analyse|analyze|discuss|demonstrate|perform|apply|evaluate|assess|compare|contrast|classify|calculate|compute|solve|construct|prepare|write|read|listen|speak|use|create|design|develop|investigate|examine|explore|interpret|justify|illustrate|carry out|play|relate|outline|state|define|differentiate|distinguish|determine|measure|observe|draw|sketch|form|pronounce|narrate|participate|conduct|present|search|brainstorm|practise|practice|role-play|debate|dramatise|dramatize|simulate|summarise|summarize|compile|record|collect|verify|test|check|predict|select|choose|match|organise|organize|plan|visit|watch|share|reflect|review|revise|trace|map|locate|label|list|name|mention|show|prove|derive|simplify|factorise|factorize|convert|estimate|convert|balance|separate|extract|synthesize|synthesise|compose|edit|translate|recite|sing|dance|sculpt|paint|weave|sew|cook|grow|rear|manage|operate|install|configure|code|debug|query|model|integrate|differentiate|graph|plot|tabulate|consolidate|reinforce|master)\b/i;

/**
 * Produces a concise, readable noun/action core from the specific activity text
 * so stages talk directly about THIS lesson without awkwardly pasting long sentences or
 * repeating the broad activity title in every cell.
 */
function buildConciseLessonFocus(
  specificActivity: string,
  fallbackTitle: string,
  isSwahili: boolean
): { fullAction: string; shortTopic: string } {
  const cleaned = stripTrailingDot(cleanBulletPrefix(specificActivity || fallbackTitle));
  // Strip any em-dash sub-phase qualifier when forming the concise topic label
  const beforeDash = cleaned.split(/\s+[—–-]\s+/)[0]?.trim() || cleaned;

  let fullAction = cleaned;
  let shortTopic = beforeDash;

  if (isSwahili) {
    fullAction = cleaned
      .replace(/^(kuwaongoza wanafunzi\s+(ili\s+)?|ili\s+)/i, '')
      .trim();
    if (!/^ku[a-z]/i.test(fullAction)) {
      fullAction = `kuchambua ${lowerFirst(fullAction)}`;
    }
    shortTopic = beforeDash
      .replace(
        /^(kuwaongoza wanafunzi\s+)?(ku[a-z']+\s+(juu ya|kuhusu|kwa|katika|namna ya|jinsi ya)\s+|ku[a-z']+\s+)/i,
        ''
      )
      .trim();
  } else {
    fullAction = cleaned
      .replace(/^(guide students (to|through)\s+|in manageable groups,?\s*|to\s+)/i, '')
      .trim();
    if (!ENGLISH_LEADING_VERB_RE.test(fullAction)) {
      fullAction = `explore ${lowerFirst(fullAction)}`;
    }
    shortTopic = beforeDash
      .replace(
        /^(guide students (to|through)\s+|in manageable groups,?\s*|to\s+)/i,
        ''
      )
      .replace(
        /^(explain|describe|identify|analyse|analyze|discuss|demonstrate|perform|apply|evaluate|assess|compare|contrast|classify|calculate|compute|solve|construct|prepare|write|read|listen to|speak|use|create|design|develop|investigate|examine|explore|interpret|justify|illustrate|carry out|play|relate|outline|state|define|differentiate|distinguish|determine|measure|observe|draw|sketch|form|pronounce|narrate|participate in|conduct|present|search for|brainstorm|practise|practice|role-play|debate|dramatise|dramatize|simulate|summarise|summarize|compile|record|collect|verify|test|check|predict|select|choose|match|organise|organize|plan|visit|watch|share|reflect on|review|revise|consolidate|reinforce|master)\s+/i,
        ''
      )
      .replace(/^(in manageable groups,?\s*|on\s+|about\s+|through\s+|how to\s+)/i, '')
      .trim();
  }

  if (shortTopic.length < 5) {
    shortTopic = fallbackTitle.trim() || cleaned;
  }
  if (shortTopic.length > 95) {
    shortTopic = `${shortTopic.slice(0, 92).replace(/\s+\S*$/, '')}`;
  }

  return {
    fullAction: lowerFirst(stripTrailingDot(fullAction)),
    shortTopic: lowerFirst(stripTrailingDot(shortTopic)),
  };
}

function splitListItems(raw: string): string[] {
  return String(raw || '')
    .split(/[,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function pickListSubset(raw: string, seed: number, maxItems = 2): string {
  const items = splitListItems(raw);
  if (items.length <= maxItems) return raw.trim();
  const picked: string[] = [];
  for (let i = 0; i < maxItems; i += 1) {
    picked.push(items[(seed + i) % items.length]);
  }
  return picked.join(' and ');
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

const VARIANT_COUNT = 6;

/**
 * Generates authentic, non-repeating TIE 4-stage Lesson Plan rows where consecutive
 * lesson plans never reuse the same sentence templates and each stage uses distinct
 * classroom methods, resources, and assessment wording.
 */
export function generateVariedLessonStages(
  opts: StageGenerationOptions
): GeneratedLessonStagesResult {
  const {
    activity,
    specificActivity,
    durationMins,
    isSwahili,
    lessonSeedKey,
    previousVariant,
    recentVariants = [],
    manualVariationOffset = 0,
  } = opts;

  const times = durationMins === 40 ? [5, 15, 12, 8] : [10, 30, 25, 15];
  const baseHash = hashSeed(`${lessonSeedKey}::${specificActivity}::${manualVariationOffset}`);
  let variant = baseHash % VARIANT_COUNT;

  const blocked = new Set<number>(recentVariants.slice(-(VARIANT_COUNT - 1)));
  if (typeof previousVariant === 'number') {
    blocked.add(previousVariant);
  }

  // Pick the first unused variant so 6 consecutive lesson plans never repeat any stage template
  for (let step = 0; step < VARIANT_COUNT; step += 1) {
    const candidate = (variant + step) % VARIANT_COUNT;
    if (!blocked.has(candidate)) {
      variant = candidate;
      break;
    }
  }

  const { fullAction, shortTopic } = buildConciseLessonFocus(
    specificActivity,
    activity.title,
    isSwahili
  );

  const methodFocus = pickListSubset(activity.methods, variant, 2);
  const resourceFocus = pickListSubset(activity.resources, variant + 1, 2);
  const assessmentFocus = pickListSubset(activity.assessment, variant + 2, 2);

  if (isSwahili) {
    const introPool = [
      {
        t: `Kuanza somo kwa kuuliza maswali elekezi yanayohusisha uzoefu wa maisha ya kila siku ili kubaini uelewa wa awali wa wanafunzi kuhusu ${shortTopic}.`,
        l: `Kujibu maswali ya mwalimu kwa kutoa mifano halisi kutoka katika mazingira yao inayohusiana na ${shortTopic}.`,
        a: `Uelewa wa awali na uzoefu wa wanafunzi kuhusu ${shortTopic} umebainishwa bayana.`,
      },
      {
        t: `Kuonesha zana halisi au picha (${resourceFocus}) na kuwaongoza wanafunzi kutafakari kwa jozi kile wanachokiona kabla ya kuanzisha mada ya ${shortTopic}.`,
        l: `Kuchunguza zana iliyooneshwa, kujadiliana na mwenzake na kueleza matarajio yao juu ya ${shortTopic}.`,
        a: `Wanafunzi wameunganisha kichocheo cha somo na dhana ya ${shortTopic}.`,
      },
      {
        t: `Kuendesha shughuli fupi ya chati ya KWL (Ninachojua–Ninachotaka Kujua) ili kugundua dhana potofu na kuchochea udadisi kuhusu ${shortTopic}.`,
        l: `Kuandika au kutaja wanachokijua awali na maswali wanayotaka kujibiwa kuhusu ${shortTopic}.`,
        a: `Dhana za awali na maswali ya udadisi kuhusu ${shortTopic} yamekusanywa.`,
      },
      {
        t: `Kusimulia kisa kifupi cha mazingira ya jamii kinachogusa ${shortTopic} na kuwauliza wanafunzi kutoa maoni yao ya mwanzo.`,
        l: `Kusikiliza kisa kwa makini, kujadili kwa ufupi na kuhusianisha kisa hicho na somo la ${shortTopic}.`,
        a: `Uhusiano kati ya kisa cha jamii na mada ya ${shortTopic} umeelezwa kwa usahihi.`,
      },
      {
        t: `Kufanya marudio ya haraka ya kipindi kilichopita kupitia maswali ya mdomo na kuunganisha maarifa hayo na lengo la leo kuhusu ${shortTopic}.`,
        l: `Kukumbuka hoja kuu za somo lililopita na kueleza jinsi zinavyoandaa uelewa wa ${shortTopic}.`,
        a: `Muunganiko wa maarifa ya somo lililopita na ${shortTopic} umedhihirika.`,
      },
      {
        t: `Kuandaa chemshabongo fupi ubaoni yenye maneno muhimu ya ${shortTopic} na kuwaongoza wanafunzi kubashiri maana na matumizi yake.`,
        l: `Kushiriki kutambua maneno muhimu, kubashiri maana zake na kulinganisha na uzoefu wao.`,
        a: `Msamiati na dhana za msingi za ${shortTopic} zimetambuliwa kwa usahihi.`,
      },
    ];

    const compPool = [
      {
        t: `Kupanga wanafunzi katika vikundi vidogo kwa kutumia mbinu ya ${methodFocus} na zana (${resourceFocus}) ili waweze ${fullAction}, kisha kusimamia uwasilishaji wao.`,
        l: `Kushirikiana katika vikundi kutumia ${resourceFocus} ili ${fullAction}, kuandika hoja kuu na kuwasilisha darasani.`,
        a: `Hoja na hatua muhimu kuhusu ${shortTopic} zimefafanuliwa na kuwasilishwa kwa ufasaha.`,
      },
      {
        t: `Kuonesha mfano wa hatua kwa hatua ubaoni/darasani kwa kutumia ${resourceFocus}, kisha kuwaongoza wanafunzi kwa jozi ${fullAction} kupitia ${methodFocus}.`,
        l: `Kufuatilia mfano wa mwalimu, kuuliza maswali ya ufafanuzi na kufanya mazoezi ya jozi ili ${fullAction}.`,
        a: `Wanafunzi wameonesha uwezo wa kufuata hatua sahihi za ${shortTopic}.`,
      },
      {
        t: `Kugawia kila kikundi kipengele maalum kwa mtindo wa mijadala ya wataalamu (${methodFocus}) wakitumia ${resourceFocus} ili ${fullAction} na kubadilishana uzoefu.`,
        l: `Kuchambua kipengele walichopewa, kujadili kwa kina na kuelimishana na vikundi vingine kuhusu ${shortTopic}.`,
        a: `Kila kikundi kimeeleza na kutetea kwa usahihi vipengele vya ${shortTopic}.`,
      },
      {
        t: `Kuongoza uchunguzi elekezi kwa kutumia ${resourceFocus} na mbinu za ${methodFocus} ili wanafunzi wagundue kanuni kuu na ${fullAction}.`,
        l: `Kuchunguza nyenzo zilizotolewa, kurekodi matokeo muhimu na kueleza hitimisho lao juu ya ${shortTopic}.`,
        a: `Matokeo ya uchunguzi na kanuni za ${shortTopic} yamebainishwa ipasavyo.`,
      },
      {
        t: `Kuanzisha mjadala shirikishi darasani kupitia ${methodFocus} na kuelekeza wanafunzi kurejelea ${resourceFocus} wanapojaribu ${fullAction}.`,
        l: `Kuchangia hoja kwa zamu, kulinganisha maoni ya wenzao na kufupisha misingi ya ${shortTopic} kwenye daftari.`,
        a: `Ushiriki hai na uelewa wa misingi ya ${shortTopic} umedhihirishwa darasani.`,
      },
      {
        t: `Kuandaa vituo vya ujifunzaji darasani vyenye ${resourceFocus} na kuwaongoza wanafunzi kuzunguka kwa vikundi (${methodFocus}) ili ${fullAction}.`,
        l: `Kutembelea vituo vya ujifunzaji, kuandika dondoo muhimu na kutoa maoni ya pamoja juu ya ${shortTopic}.`,
        a: `Dondoo na uchambuzi wa wanafunzi kuhusu ${shortTopic} ni sahihi na kamili.`,
      },
    ];

    const designPool = [
      {
        t: `Kuwapa wanafunzi changamoto halisi ya kijamii/shuleni inayohitaji kutumia uelewa wa ${shortTopic} kubuni suluhisho au kielelezo kinachoeleweka.`,
        l: `Kubuni na kuandaa kielelezo, chati au mpango wa utatuzi unaoonesha matumizi halisi ya ${shortTopic}.`,
        a: `Kielelezo au suluhisho bunifu linalohusu ${shortTopic} limeandaliwa kwa usahihi.`,
      },
      {
        t: `Kuwaelekeza wanafunzi katika vikundi kuandaa mchoro, jedwali au bango la muhtasari linalounganisha vipengele vya ${shortTopic} na mazingira yao.`,
        l: `Kuchora na kupanga taarifa muhimu kwa ubunifu kwenye chati au daftari na kueleza maana ya kazi yao.`,
        a: `Bango au mchoro wa ${shortTopic} unaonesha usahihi wa dhana na ubunifu.`,
      },
      {
        t: `Kutoa tatizo jipya la kivitendo linalotofautiana na mifano ya awali ili kupima jinsi wanafunzi wanavyoweza kutumia stadi za ${shortTopic} katika muktadha mpya.`,
        l: `Kutumia maarifa waliyojifunza kutatua tatizo jipya hatua kwa hatua na kulinganisha majibu na wenzao.`,
        a: `Stadi za ${shortTopic} zimetumika ipasavyo kutatua tatizo jipya.`,
      },
      {
        t: `Kuwaongoza wanafunzi kufanya igizo fupi au uwasilishaji wa kiutendaji unaoonesha matumizi chanya ya ${shortTopic} katika maisha ya kila siku.`,
        l: `Kupanga majukumu, kuigiza au kuonesha kwa vitendo namna ${shortTopic} inavyotumika katika hali halisi.`,
        a: `Onyesho la vitendo limedhihirisha umahiri katika kutumia ${shortTopic}.`,
      },
      {
        t: `Kuelekeza wanafunzi kuandaa muhtasari wa hoja au rasimu fupi ya ripoti inayochambua umuhimu na matumizi ya ${shortTopic}.`,
        l: `Kuandika rasimu binafsi au ya jozi, kuihariri pamoja na mwenzake na kutoa mifano halisi ya ${shortTopic}.`,
        a: `Rasimu iliyoandaliwa inaonesha mpangilio mzuri na uelewa wa kina wa ${shortTopic}.`,
      },
      {
        t: `Kuwahamasisha wanafunzi kutengeneza maswali mawili ya matumizi halisi kuhusu ${shortTopic} na kuyabadilishana na kikundi jirani kwa ajili ya utatuzi.`,
        l: `Kutunga maswali bunifu, kujibu maswali ya wenzao na kujadili ubora wa majibu yaliyotolewa.`,
        a: `Maswali na majibu ya wanafunzi yanathibitisha uwezo wa kutumia ${shortTopic}.`,
      },
    ];

    const realPool = [
      {
        t: `Kutoa zoezi fupi la mwisho kwa kutumia ${assessmentFocus}, kupitia kazi za wanafunzi darasani na kutoa msaada wa haraka kwa wenye changamoto.`,
        l: `Kufanya zoezi la ${assessmentFocus} binafsi, kujisahihisha kwa mwongozo wa mwalimu na kunakili kazi ya nyumbani.`,
        a: `Zoezi la ${assessmentFocus} limekamilishwa kwa usahihi na ushahidi wa umahiri umepatikana.`,
      },
      {
        t: `Kuongoza upimaji rika ambapo wanafunzi hukagua kazi za wenzao kwa vigezo vilivyokubaliwa (${assessmentFocus}) na kuhitimisha hoja kuu za somo.`,
        l: `Kukagua kazi ya mwenzake kwa heshima, kutoa maoni ya kuboresha na kueleza mambo mapya aliyojifunza.`,
        a: `Upimaji rika na mrejesho wa wanafunzi unaonesha uelewa thabiti wa ${shortTopic}.`,
      },
      {
        t: `Kufanya tathmini ya papo kwa papo kwa kutumia kadi za majibu/maswali mafupi (${assessmentFocus}) ili kupima kiwango cha ufaulu kabla ya kufunga kipindi.`,
        l: `Kujibu maswali ya tathmini ya haraka, kubaini maeneo yanayohitaji marudio na kurekodi muhtasari wa mwisho.`,
        a: `Zaidi ya asilimia kubwa ya wanafunzi wamejibu kwa usahihi maswali ya ${assessmentFocus}.`,
      },
      {
        t: `Kusikiliza tafakuri fupi ya wanafunzi ("Nilichojifunza leo na nitakachotumia") sambamba na kukusanya ushahidi wa ${assessmentFocus}.`,
        l: `Kushiriki tafakuri ya kujipima binafsi, kulinganisha uelewa wa mwanzo na wa sasa na kupokea zoezi la ziada.`,
        a: `Tafakuri binafsi na matokeo ya ${assessmentFocus} yanathibitisha mafanikio ya somo.`,
      },
      {
        t: `Kusimamia uwasilishaji mfupi wa matokeo ya kazi ya vitendo kwa kutumia orodha hakiki (${assessmentFocus}) na kutoa mrejesho wa kujenga.`,
        l: `Kuonesha matokeo ya kazi yao, kupokea mrejesho wa mwalimu na wenzao na kufanya marekebisho stahiki.`,
        a: `Vigezo vya orodha hakiki (${assessmentFocus}) vimefikiwa ipasavyo.`,
      },
      {
        t: `Kukagua daftari za wanafunzi na kuwapa jaribio dogo la kuandika (${assessmentFocus}) ili kuthibitisha umilisi wa ${shortTopic} kabla ya kipindi kijacho.`,
        l: `Kukamilisha jaribio la kuandika kwa utulivu, kuwasilisha daftari kwa ukaguzi na kuuliza swali lolote lililosalia.`,
        a: `Majibu ya jaribio (${assessmentFocus}) yanaonesha umilisi wa ${shortTopic}.`,
      },
    ];

    const iPick = introPool[variant];
    const cPick = compPool[(variant + 1) % VARIANT_COUNT];
    const dPick = designPool[(variant + 2) % VARIANT_COUNT];
    const rPick = realPool[(variant + 3) % VARIANT_COUNT];

    return {
      variantIndex: variant,
      stages: [
        {
          key: 'introduction',
          labelEn: 'Introduction',
          labelSw: 'Utangulizi',
          minutes: times[0],
          teachingActivities: iPick.t,
          learningActivities: iPick.l,
          assessmentCriteria: iPick.a,
        },
        {
          key: 'competence',
          labelEn: 'Competence Development',
          labelSw: 'Kujenga Umahiri',
          minutes: times[1],
          teachingActivities: cPick.t,
          learningActivities: cPick.l,
          assessmentCriteria: cPick.a,
        },
        {
          key: 'design',
          labelEn: 'Design',
          labelSw: 'Kubuni / Kutumia',
          minutes: times[2],
          teachingActivities: dPick.t,
          learningActivities: dPick.l,
          assessmentCriteria: dPick.a,
        },
        {
          key: 'realisation',
          labelEn: 'Realisation',
          labelSw: 'Kutathmini / Uthibitisho',
          minutes: times[3],
          teachingActivities: rPick.t,
          learningActivities: rPick.l,
          assessmentCriteria: rPick.a,
        },
      ],
    };
  }

  // English TIE Competence-Based 4-Stage Varied Pools
  const introPool = [
    {
      t: `Open the lesson with quick probing questions linking everyday Tanzanian experiences to ${shortTopic}, surfacing prior ideas and checking for common misconceptions.`,
      l: `Respond orally with real-life examples and share what they already know about ${shortTopic}.`,
      a: `Relevant prior knowledge and misconceptions regarding ${shortTopic} are identified.`,
    },
    {
      t: `Display a stimulus item (${resourceFocus}) and prompt a brief Think-Pair-Share asking students to observe and predict how it relates to ${shortTopic}.`,
      l: `Inspect the displayed resource, exchange initial observations with a partner, and state expectations for ${shortTopic}.`,
      a: `Students accurately connect the opening stimulus to ${shortTopic}.`,
    },
    {
      t: `Run a rapid KWL warm-up on the board (What we Know / Want to know) focused on ${shortTopic} to spark curiosity and establish lesson focus.`,
      l: `Contribute existing ideas and formulate curiosity questions about ${shortTopic} for the board chart.`,
      a: `Key baseline ideas and inquiry questions on ${shortTopic} are clearly voiced.`,
    },
    {
      t: `Present a short, relatable classroom scenario involving ${shortTopic} and ask learners to diagnose what is happening before introducing formal terms.`,
      l: `Listen closely to the scenario, suggest plausible explanations, and link them to ${shortTopic}.`,
      a: `Meaningful connections between the opening scenario and ${shortTopic} are articulated.`,
    },
    {
      t: `Conduct a fast 3-question oral recap of the preceding lesson and bridge students' answers directly into today's focus on ${shortTopic}.`,
      l: `Recall essential ideas from previous work and explain how they prepare for ${shortTopic}.`,
      a: `Continuity between prior learning and ${shortTopic} is clearly established.`,
    },
    {
      t: `Write three anchor keywords on the board connected to ${shortTopic} and invite pairs to brainstorm their meanings and everyday relevance.`,
      l: `Discuss the anchor keywords in pairs, share working definitions, and relate them to ${shortTopic}.`,
      a: `Core starter vocabulary for ${shortTopic} is correctly recognized.`,
    },
  ];

  const compPool = [
    {
      t: `Organize manageable groups using ${methodFocus} alongside ${resourceFocus} so learners can ${fullAction}; circulate to scaffold reasoning and invite brief group reporting.`,
      l: `Collaborate in groups with ${resourceFocus} to ${fullAction}, record key findings, and share clear explanations with peers.`,
      a: `Group explanations accurately reflect the core steps and ideas of ${shortTopic}.`,
    },
    {
      t: `Model a clear step-by-step demonstration using ${resourceFocus}, then guide pairs via ${methodFocus} to ${fullAction} while clarifying emerging questions.`,
      l: `Observe the teacher's walkthrough, ask clarifying questions, and work in pairs to ${fullAction}.`,
      a: `Learners accurately replicate and explain the demonstrated steps for ${shortTopic}.`,
    },
    {
      t: `Assign distinct sub-tasks across expert groups (${methodFocus}) supported by ${resourceFocus} to ${fullAction}, followed by cross-group sharing and synthesis.`,
      l: `Investigate the assigned sub-task, prepare concise notes, and teach peers during structured group exchanges on ${shortTopic}.`,
      a: `Each group accurately explains and defends its assigned aspect of ${shortTopic}.`,
    },
    {
      t: `Facilitate a guided inquiry session using ${resourceFocus} and ${methodFocus} enabling students to discover patterns and ${fullAction}.`,
      l: `Examine the provided materials, note observations systematically, and summarize key conclusions on ${shortTopic}.`,
      a: `Evidence-based conclusions about ${shortTopic} are accurately formulated.`,
    },
    {
      t: `Lead an interactive class analysis through ${methodFocus}, prompting learners to consult ${resourceFocus} as they ${fullAction} and justify their reasoning.`,
      l: `Engage actively in structured dialogue, cross-check ideas against ${resourceFocus}, and compile organized notes on ${shortTopic}.`,
      a: `Reasoned arguments and accurate concepts on ${shortTopic} are demonstrated.`,
    },
    {
      t: `Set up focused learning stations stocked with ${resourceFocus} and guide rotating groups (${methodFocus}) to ${fullAction} before moderating a short plenary.`,
      l: `Rotate through stations, complete targeted prompts on ${shortTopic}, and contribute takeaways during the plenary wrap-up.`,
      a: `Station outputs demonstrate accurate understanding of ${shortTopic}.`,
    },
  ];

  const designPool = [
    {
      t: `Challenge learners to transfer their understanding of ${shortTopic} to a fresh school or community problem by drafting a practical solution or action plan.`,
      l: `Create a practical response or step-by-step solution applying ${shortTopic} to a real-world situation.`,
      a: `Practical application task demonstrates accurate transfer of ${shortTopic}.`,
    },
    {
      t: `Guide students to construct a labelled diagram, structured chart, or visual organizer illustrating how key elements of ${shortTopic} work together.`,
      l: `Sketch and annotate a clear diagram or chart for ${shortTopic} and briefly explain its components to a neighbour.`,
      a: `Visual organizer or diagram on ${shortTopic} is accurate, complete, and well labelled.`,
    },
    {
      t: `Pose an unfamiliar applied problem requiring learners to independently adapt the principles of ${shortTopic} beyond the classroom examples.`,
      l: `Work through the novel task step by step, verify logic with a partner, and justify the final result.`,
      a: `Unfamiliar problem on ${shortTopic} is solved accurately using sound reasoning.`,
    },
    {
      t: `Facilitate a brief hands-on simulation, role-play, or practical mini-task where teams enact correct procedures related to ${shortTopic}.`,
      l: `Take active roles in the practical simulation, apply proper techniques for ${shortTopic}, and refine performance.`,
      a: `Hands-on performance accurately demonstrates competence in ${shortTopic}.`,
    },
    {
      t: `Ask learners to compose a concise structured brief, worked example, or mini-poster showing how ${shortTopic} solves an everyday challenge.`,
      l: `Draft and polish a concise applied brief or mini-poster on ${shortTopic} incorporating concrete local examples.`,
      a: `Student-created brief or poster clearly and accurately applies ${shortTopic}.`,
    },
    {
      t: `Have each pair design two realistic application questions on ${shortTopic}, exchange them with another pair, and evaluate each other's worked solutions.`,
      l: `Formulate original application prompts, solve peers' questions on ${shortTopic}, and compare solution quality.`,
      a: `Peer-created questions and worked responses show mastery of ${shortTopic}.`,
    },
  ];

  const realPool = [
    {
      t: `Administer a focused formative check using ${assessmentFocus}, monitor individual progress around the room, and give immediate corrective coaching where needed.`,
      l: `Complete the ${assessmentFocus} task independently, review answers with guidance, and note follow-up practice.`,
      a: `Individual ${assessmentFocus} responses confirm attainment of ${shortTopic}.`,
    },
    {
      t: `Guide structured peer assessment against clear success criteria (${assessmentFocus}), then consolidate the core lesson takeaways before dismissal.`,
      l: `Review a classmate's work constructively using ${assessmentFocus} criteria and articulate one key improvement.`,
      a: `Peer review evidence and revised outputs show solid mastery of ${shortTopic}.`,
    },
    {
      t: `Use a quick exit-ticket check (${assessmentFocus}) to capture each student's grasp of ${shortTopic} and identify any points needing reinforcement next lesson.`,
      l: `Write concise exit-ticket answers for ${assessmentFocus}, self-rate confidence, and record the home assignment.`,
      a: `Exit-ticket evidence confirms accurate understanding of ${shortTopic}.`,
    },
    {
      t: `Lead a brief self-reflection comparing initial ideas with current understanding while collecting evidence via ${assessmentFocus}.`,
      l: `Reflect on personal learning gains on ${shortTopic}, complete the ${assessmentFocus} check, and ask remaining questions.`,
      a: `Self-reflection and ${assessmentFocus} evidence verify measurable learning progress.`,
    },
    {
      t: `Observe brief group demonstrations/presentations against a practical checklist (${assessmentFocus}) and provide specific constructive feedback.`,
      l: `Present final outputs clearly, listen to feedback from teacher and peers, and note refinements on ${shortTopic}.`,
      a: `Checklist criteria (${assessmentFocus}) are met accurately during student presentations.`,
    },
    {
      t: `Spot-check notebooks and deliver a short written checkpoint (${assessmentFocus}) to confirm individual readiness before advancing to the next lesson.`,
      l: `Complete the brief written checkpoint calmly, submit work for quick inspection, and note targeted revision points.`,
      a: `Written checkpoint (${assessmentFocus}) confirms reliable mastery of ${shortTopic}.`,
    },
  ];

  const iPick = introPool[variant];
  const cPick = compPool[(variant + 1) % VARIANT_COUNT];
  const dPick = designPool[(variant + 2) % VARIANT_COUNT];
  const rPick = realPool[(variant + 3) % VARIANT_COUNT];

  return {
    variantIndex: variant,
    stages: [
      {
        key: 'introduction',
        labelEn: 'Introduction',
        labelSw: 'Utangulizi',
        minutes: times[0],
        teachingActivities: iPick.t,
        learningActivities: iPick.l,
        assessmentCriteria: iPick.a,
      },
      {
        key: 'competence',
        labelEn: 'Competence Development',
        labelSw: 'Kujenga Umahiri',
        minutes: times[1],
        teachingActivities: cPick.t,
        learningActivities: cPick.l,
        assessmentCriteria: cPick.a,
      },
      {
        key: 'design',
        labelEn: 'Design',
        labelSw: 'Kubuni / Kutumia',
        minutes: times[2],
        teachingActivities: dPick.t,
        learningActivities: dPick.l,
        assessmentCriteria: dPick.a,
      },
      {
        key: 'realisation',
        labelEn: 'Realisation',
        labelSw: 'Kutathmini / Uthibitisho',
        minutes: times[3],
        teachingActivities: rPick.t,
        learningActivities: rPick.l,
        assessmentCriteria: rPick.a,
      },
    ],
  };
}

export function generateVariedRemarks(
  activity: TieAtomicActivity,
  specificActivity: string,
  presentTotal: number,
  isSwahili: boolean,
  variantIndex: number
): string {
  const { shortTopic } = buildConciseLessonFocus(specificActivity, activity.title, isSwahili);
  const idx = Math.abs(variantIndex) % 5;

  if (isSwahili) {
    const swPool = [
      `Wanafunzi ${presentTotal} waliohudhuria walishiriki vema katika somo la ${shortTopic} na kufikia vigezo vya upimaji. Wachache waliohitaji ufafanuzi zaidi watapewa mazoezi elekezi kabla ya kipindi kijacho.`,
      `Somo kuhusu ${shortTopic} lilifanikiwa kwa kiwango kizuri miongoni mwa wanafunzi ${presentTotal} waliokuwepo; kazi za vikundi zilionesha uelewa thabiti na msaada wa ziada utatolewa kwa wanafunzi wachache waliochelewa kukamilisha zoezi.`,
      `Kupitia zoezi la upimaji, wengi wa wanafunzi ${presentTotal} walidhihirisha umahiri katika ${shortTopic}. Katika kipindi kijacho nitatenga dakika chache kufanya marudio mafupi ya hatua zilizoleta changamoto.`,
      `Ushiriki wa wanafunzi ${presentTotal} ulikuwa wa kuridhisha wakati wa kuchambua ${shortTopic}. Matumizi ya zana za darasani yalisaidia uelewa; wanafunzi wanaohitaji usaidizi wa karibu watafuatiliwa kwenye kazi ya nyumbani.`,
      `Malengo ya somo la ${shortTopic} yalifikiwa kwa ufanisi kwa wanafunzi ${presentTotal} waliohudhuria. Mbinu shirikishi ziliongeza kujiamini, na mazoezi ya ziada yametolewa kuimarisha umahiri uliopatikana.`,
    ];
    return swPool[idx];
  }

  const enPool = [
    `All ${presentTotal} present students engaged actively in ${shortTopic}, with the majority meeting the formative assessment criteria. A small group needing extra clarity will receive brief guided practice at the start of the next lesson.`,
    `The lesson on ${shortTopic} progressed smoothly for the ${presentTotal} learners in attendance; group tasks produced accurate outputs, while follow-up coaching is planned for learners who needed more time on the applied step.`,
    `Formative checks confirmed that most of the ${presentTotal} students grasped ${shortTopic} effectively. Visual resources boosted participation, and targeted homework has been assigned to reinforce key skills.`,
    `Strong classroom collaboration was observed among the ${presentTotal} present learners while tackling ${shortTopic}. Minor misconceptions surfaced during peer review and will be revisited briefly in the next session.`,
    `Lesson objectives for ${shortTopic} were largely achieved across the ${presentTotal} students present. Practical application strengthened confidence, and additional scaffolded exercises will support slower-paced learners.`,
  ];
  return enPool[idx];
}
