import type { TieAtomicActivity, TieFormKey, TieFormSyllabus } from './tieSchemeSyllabi2027';

function A(
  code: string,
  title: string,
  mainComp: string,
  specComp: string,
  mainAct: string,
  specActs: string[],
  periods: number,
  methods: string,
  resources: string,
  assessment: string
): TieAtomicActivity {
  return { code, title, mainComp, specComp, mainAct, specActs, periods, methods, resources, assessment };
}

const BOOK_HISTORIA_MAADILI =
  'Wizara ya Elimu, Sayansi na Teknolojia (2023). Muhtasari wa Somo la Historia ya Tanzania na Maadili Elimu ya Msingi Darasa la III - VI. Taasisi ya Elimu Tanzania.';

const BOOK_ENGLISH =
  'Ministry of Education, Science and Technology (2023). English Language Syllabus for Primary Education Standard III - VI. Tanzania Institute of Education.';

export const PRIMARY_HISTORIA_MAADILI_SYLLABI: Partial<Record<TieFormKey, TieFormSyllabus>> = {
  'STANDARD THREE': {
    ppw: 5,
    orient: false,
    book: BOOK_HISTORIA_MAADILI,
    activities: [
      A(
        '1.1(a)',
        'Dhana ya Historia ya Tanzania, urithi na maadili',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.1 Kumudu dhana ya Historia ya Tanzania, urithi na maadili',
        'Kueleza dhana ya Historia ya Tanzania, urithi na maadili (maana, umuhimu)',
        [
          'i. Kueleza maana ya Historia ya Tanzania, urithi na maadili',
          'ii. Kufafanua umuhimu wa kujifunza Historia ya Tanzania, urithi na maadili',
        ],
        5,
        'Bunguabongo, Changanyakete, Kutumia TEHAMA',
        'Matini ya Historia ya Tanzania na Maadili, picha zinazoonesha historia ya Tanzania maadili na urithi, filamu zinazoonesha vitendo vya kimaadili',
        'Dhana ya Historia ya Tanzania, urithi na maadili imeelezwa'
      ),
      A(
        '1.1(b)',
        'Vitendo vya kimaadili na umuhimu wake',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.1 Kumudu dhana ya Historia ya Tanzania, urithi na maadili',
        'Kubaini vitendo vya kimaadili na umuhimu wake',
        [
          'i. Kubaini vitendo vya kimaadili nyumbani, shuleni na katika jamii',
          'ii. Kuigiza na kueleza umuhimu wa vitendo vya kimaadili katika maisha ya kila siku',
        ],
        5,
        'Kisamafunzo, Igizodhima, Kutumia TEHAMA',
        'Matini ya Historia ya Tanzania na Maadili, michoro/picha/picha mguso zinazoonesha vitendo vya kimaadili, filamu zinazoonesha vitendo vya kimaadili',
        'Vitendo vya kimaadili na umuhimu wake vimebainishwa'
      ),
      A(
        '1.2(a)',
        'Wajibu na haki za mtoto katika familia na shuleni',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.2 Kumudu maarifa ya jamii inayomzunguka',
        'Kubaini wajibu na haki zake katika familia na shuleni',
        [
          'i. Kubaini haki za mtoto katika familia na shuleni',
          'ii. Kueleza wajibu wa mtoto katika familia na shuleni',
          'iii. Kutathmini umuhimu wa kutimiza wajibu ili kulinda haki za kila mmoja',
        ],
        16,
        'Utafiti mdogo, Changanyakete',
        'Matini ya Historia ya Tanzania na Maadili, chati yenye kuonesha wajibu wa mtoto katika shule na familia',
        'Amebainisha wajibu na haki zake katika familia na shuleni'
      ),
      A(
        '1.2(b)',
        'Matendo ya kuheshimu wengine, kutii sheria na kushirikiana',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.2 Kumudu maarifa ya jamii inayomzunguka',
        'Kuonesha matendo ya kuheshimu wengine, kutii sheria, kujithamini, kujali na kushirikiana na watu wengine nyumbani na shuleni',
        [
          'i. Kubaini matendo ya heshima, kujithamini na kutii sheria za shule na nyumbani',
          'ii. Kuigiza matendo ya kujali na kushirikiana na wenzake na walimu',
          'iii. Kueleza manufaa ya kuheshimiana na kutii sheria katika jamii',
        ],
        17,
        'Igizo dhima, Maswali na Majibu, Majadiliano',
        'Matini yenye sheria za shule, Matini ya Historia ya Tanzania na Maadili, picha zenye kuonesha matendo ya kuheshimu, kuheshimiana na kushirikiana',
        'Matendo ya kuheshimu wengine, kutii sheria, kujithamini, kujali na kushirikiana na watu wengine nyumbani na shuleni yameoneshwa'
      ),
      A(
        '1.2(c)',
        'Maarifa na ujuzi wa asili wa jamii',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.2 Kumudu maarifa ya jamii inayomzunguka',
        'Kueleza maarifa na ujuzi wa asili wa jamii inayomzunguka (katika kilimo, utunzaji wa mazingira, dawa na dini)',
        [
          'i. Kueleza maarifa na ujuzi wa asili katika kilimo na utunzaji wa mazingira',
          'ii. Kueleza matumizi ya dawa za asili na nafasi ya dini katika jamii',
          'iii. Kujadili namna maarifa ya asili yanavyosaidia maisha ya jamii',
        ],
        17,
        'Utafiti mdogo, Matembezi ya galari',
        'Mazao mbalimbali, picha zenye kuonesha mazao ya kilimo, dawa na utunzaji wa mazingira, filamu na matini ya Historia ya Tanzania na Maadili',
        'Maarifa na ujuzi wa asili wa jamii inayomzunguka katika kilimo, utunzaji wa mazingira, dawa na dini yameelezwa'
      ),
      A(
        '1.3(a)',
        'Asili za jamii zinazomzunguka',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.3 Kutumia maarifa na ujuzi wa asili wa jamii inayomzunguka kusimulia asili, urithi, na maadili ya jamii husika',
        'Kubaini asili za jamii zinazomzunguka (tamaduni, mavazi, chakula, ngoma, michezo na nyimbo)',
        [
          'i. Kubaini tamaduni, mavazi na vyakula vya asili vya jamii zinazomzunguka',
          'ii. Kutambua ngoma, michezo na nyimbo za asili za makabila ya Kitanzania',
          'iii. Kuigiza na kuwasilisha mambo yanayotambulisha asili za jamii',
        ],
        11,
        'Igizo dhima, Utafiti mdogo, Kutumia TEHAMA',
        'Michoro/picha yenye ngoma za asili na michezo ya jamii, mavazi ya makabila ya Kitanzania, picha za vyakula na filamu za asili za jamii',
        'Asili za jamii (tamaduni, mavazi, chakula, ngoma, michezo na nyimbo) zinazomzunguka zimebainishwa'
      ),
      A(
        '1.3(b)',
        'Umuhimu wa maarifa ya asili na urithi wa kihistoria',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.3 Kutumia maarifa na ujuzi wa asili wa jamii inayomzunguka kusimulia asili, urithi, na maadili ya jamii husika',
        'Kufafanua umuhimu wa maarifa, ujuzi wa asili na urithi wa kihistoria kwa maendeleo ya kiuchumi na kijamii',
        [
          'i. Kueleza mchango wa maarifa na ujuzi wa asili katika maendeleo ya kijamii',
          'ii. Kufafanua namna urithi wa kihistoria unavyochangia maendeleo ya kiuchumi',
        ],
        11,
        'Mtaalamu mwalikwa, Maswali na majibu',
        'Picha/video zenye kuonesha urithi wa Historia na ujuzi wa asili, Matini ya Historia ya Tanzania na Maadili',
        'Umuhimu wa maarifa, ujuzi wa asili na urithi wa kihistoria kwa maendeleo ya kiuchumi na kijamii umefafanuliwa'
      ),
      A(
        '1.3(c)',
        'Mbinu za kutumia maarifa na ujuzi wa asili',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.3 Kutumia maarifa na ujuzi wa asili wa jamii inayomzunguka kusimulia asili, urithi, na maadili ya jamii husika',
        'Kubaini mbinu za kutumia maarifa na ujuzi wa asili (katika kilimo, utunzaji wa mazingira, dawa, dini) katika kuboresha ustawi wa jamii',
        [
          'i. Kubaini mbinu za kutumia maarifa ya asili katika kilimo na utunzaji wa mazingira',
          'ii. Kujadili matumizi sahihi ya dawa za asili na mafunzo ya kidini kuboresha ustawi wa jamii',
        ],
        11,
        'Utafiti mdogo, Changanyakete',
        'Picha/picha mguso/michoro yenye kuonesha shughuli za kilimo, utunzaji wa mazingira na dawa za asili, video za utunzaji wa mazingira',
        'Mbinu za kutumia maarifa na ujuzi wa asili (katika kilimo, utunzaji wa mazingira, dawa, dini) katika kuboresha ustawi wa jamii zimebainishwa'
      ),
      A(
        '1.3(d)',
        'Kusimulia maarifa ya asili na urithi wa kihistoria',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.3 Kutumia maarifa na ujuzi wa asili wa jamii inayomzunguka kusimulia asili, urithi, na maadili ya jamii husika',
        'Kusimulia maarifa na ujuzi wa asili, asili za jamii na urithi wa kihistoria katika mazingira yake (mf. nyumbani, shuleni)',
        [
          'i. Kuandaa masimulizi mafupi kuhusu asili ya jamii na urithi wa kihistoria',
          'ii. Kusimulia maarifa na ujuzi wa asili mbele ya wenzake shuleni na nyumbani',
        ],
        11,
        'Fikiri-Andika-Jozisha-Shirikisha, Maswali na majibu',
        'Matini ya Historia ya Tanzania na Maadili, picha za vitu vya asili, filamu au michoro yenye maudhui ya urithi wa kihistoria',
        'Anasimulia maarifa na ujuzi wa asili, asili za jamii na urithi wa kihistoria katika mazingira ya shule na nyumbani'
      ),
      A(
        '1.3(e)',
        'Thamani ya asili na urithi wa kihistoria',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.3 Kutumia maarifa na ujuzi wa asili wa jamii inayomzunguka kusimulia asili, urithi, na maadili ya jamii husika',
        'Kueleza thamani ya asili na urithi wa kihistoria katika jamii inayomzunguka',
        [
          'i. Kutembelea au kuchunguza maeneo na vitu vya urithi wa kihistoria katika jamii',
          'ii. Kueleza thamani ya kuvitunza na kuvilinda vitu vya asili na urithi wa kihistoria',
        ],
        11,
        'Ziara za kimasomo, Mgeni mwalikwa, Maswali na majibu',
        'Matini ya Historia ya Tanzania na Maadili, vitu vya asili na urithi wa kihistoria, picha/picha mguso za maeneo ya urithi wa kihistoria',
        'Thamani ya asili na urithi wa kihistoria katika jamii imeelezwa'
      ),
      A(
        '1.4(a)',
        'Uhusiano na jamii nyumbani na shuleni',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.4 Kutathmini ushirikiano baina ya jamii za Kitanzania katika kujenga uhusiano wa kijamii na kiuchumi',
        'Kueleza uhusiano wake na jamii inayomzunguka (nyumbani na shuleni)',
        [
          'i. Kueleza uhusiano kati ya mwanafunzi na wanafamilia (baba, mama, ndugu)',
          'ii. Kuigiza na kueleza uhusiano mzuri na walimu, wanafunzi wenzake na majirani',
        ],
        10,
        'Uhalisishaji wa tukio, Maswali na majibu',
        'Picha/picha mguso/michoro yenye kuonesha matendo ya kuhusiana, Matini ya Historia ya Tanzania na Maadili',
        'Uhusiano wake na jamii inayomzunguka nyumbani na shuleni umeelezwa'
      ),
      A(
        '1.4(b)',
        'Umuhimu wa uhusiano na ushirikiano wa familia na marafiki',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.4 Kutathmini ushirikiano baina ya jamii za Kitanzania katika kujenga uhusiano wa kijamii na kiuchumi',
        'Kubaini umuhimu wa uhusiano na ushirikiano wa familia na rafiki zake',
        [
          'i. Kubaini matendo yanayoonesha ushirikiano kati ya familia na marafiki',
          'ii. Kueleza umuhimu wa kuwa na uhusiano na ushirikiano mwema katika familia na marafiki',
        ],
        10,
        'Kisamafunzo, Maswali na majibu',
        'Picha/picha mguso/michoro yenye kuonesha matendo ya kuhusiana na ushirikiano, Matini ya Historia ya Tanzania na Maadili',
        'Umuhimu wa uhusiano na ushirikiano wa familia na rafiki zake umebainishwa'
      ),
      A(
        '1.4(c)',
        'Matendo ya kijamii na kiuchumi yanayojenga ushirikiano',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.4 Kutathmini ushirikiano baina ya jamii za Kitanzania katika kujenga uhusiano wa kijamii na kiuchumi',
        'Kueleza matendo ya kijamii na kiuchumi yanayojenga uhusiano na ushirikiano katika jamii',
        [
          'i. Kubaini matendo ya kijamii yanayojenga ushirikiano (sherehe, misiba, ujenzi wa shule)',
          'ii. Kueleza shughuli za kiuchumi (kilimo cha pamoja, masoko) zinazoimarisha ushirikiano',
        ],
        10,
        'Utafiti mdogo, Mtaalamu mwalikwa',
        'Picha/picha mguso/michoro yenye kuonesha shughuli za kijamii na kiuchumi, Matini ya Historia ya Tanzania na Maadili',
        'Matendo ya kijamii na kiuchumi yanayojenga uhusiano na ushirikiano katika jamii yameelezwa'
      ),
      A(
        '2.1(a)',
        'Mifumo ya uongozi ngazi ya familia, ukoo na shule',
        '2.0 Kumudu Historia ya Tanzania na Maadili kabla ya ukoloni',
        '2.1 Kuelezea mifumo mbalimbali ya utunzaji na ukuzaji wa maadili ya jamii za Kitanzania kabla ya ukoloni',
        'Kueleza mifumo ya uongozi katika ngazi ya familia, ukoo na shule',
        [
          'i. Kueleza muundo na majukumu ya uongozi katika ngazi ya familia na ukoo',
          'ii. Kueleza mfumo wa uongozi wa shule na nafasi yake katika kukuza maadili',
        ],
        8,
        'Igizo dhima, Utafiti mdogo, Kutumia TEHAMA',
        'Chati yenye kuonesha mifumo ya uongozi katika ngazi ya familia, ukoo na shule, Matini ya Historia ya Tanzania na Maadili, makala za midia',
        'Mifumo ya uongozi katika ngazi ya familia, ukoo na shule imeelezwa'
      ),
      A(
        '2.1(b)',
        'Misingi ya ukuzaji na utunzaji wa maadili',
        '2.0 Kumudu Historia ya Tanzania na Maadili kabla ya ukoloni',
        '2.1 Kuelezea mifumo mbalimbali ya utunzaji na ukuzaji wa maadili ya jamii za Kitanzania kabla ya ukoloni',
        'Kueleza misingi ya ukuzaji na utunzaji wa maadili katika jamii inayomzunguka',
        [
          'i. Kutaja misingi ya ukuzaji na utunzaji wa maadili nyumbani na shuleni',
          'ii. Kuimba nyimbo na kujadili namna ya kuendeleza misingi ya maadili katika jamii',
        ],
        8,
        'Changanyakete, Mbinu za kutaja (snowball), Nyimbo',
        'Picha/picha mguso na michoro yenye kuonesha misingi ya maadili, Matini ya Historia ya Tanzania na Maadili, nyimbo za misingi ya maadili',
        'Misingi ya ukuzaji na utunzaji wa maadili katika jamii inayomzunguka shuleni na nyumbani imeelezwa'
      ),
      A(
        '2.1(c)',
        'Mchango wa uongozi wa ukoo kabla ya ukoloni',
        '2.0 Kumudu Historia ya Tanzania na Maadili kabla ya ukoloni',
        '2.1 Kuelezea mifumo mbalimbali ya utunzaji na ukuzaji wa maadili ya jamii za Kitanzania kabla ya ukoloni',
        'Kueleza mchango wa uongozi wa ukoo katika utunzaji na ukuzaji wa maadili ya jamii kabla ya ukoloni',
        [
          'i. Kubaini viongozi wa ukoo na majukumu yao kabla ya ukoloni',
          'ii. Kueleza mchango wa viongozi wa ukoo katika kusuluhisha migogoro na kulinda maadili',
        ],
        7,
        'Utafiti mdogo, Mtaalamu mwalikwa',
        'Chati yenye kuonesha mifumo ya uongozi katika ngazi ya familia na ukoo, Matini ya Historia ya Tanzania na Maadili',
        'Michango ya uongozi wa ukoo katika utunzaji na ukuzaji wa maadili ya jamii kabla ya ukoloni umeelezwa'
      ),
      A(
        '2.1(d)',
        'Wajibu wa jamii katika ujenzi wa maadili ya familia',
        '2.0 Kumudu Historia ya Tanzania na Maadili kabla ya ukoloni',
        '2.1 Kuelezea mifumo mbalimbali ya utunzaji na ukuzaji wa maadili ya jamii za Kitanzania kabla ya ukoloni',
        'Kubaini wajibu wa jamii katika ujenzi wa maadili ya familia',
        [
          'i. Kubaini wajibu wa wazazi, majirani na jamii katika malezi ya kimaadili ya watoto',
          'ii. Kuigiza matendo ya jamii yanayojenga na kulinda maadili ya familia',
        ],
        7,
        'Bunguabongo, Igizodhima, Maswali na majibu',
        'Matini ya Historia ya Tanzania na Maadili, chati zenye kuonesha wajibu wa jamii katika ujenzi wa maadili',
        'Wajibu wa jamii katika ujenzi wa maadili ya familia umebainishwa'
      ),
    ],
  },
  'STANDARD FOUR': {
    ppw: 5,
    orient: false,
    book: BOOK_HISTORIA_MAADILI,
    activities: [
      A(
        '1.1(a)',
        'Wajibu na haki za mtoto katika jamii na Taifa',
        '1.0 Kulinda Historia ya Tanzania, urithi na maadili ya Taifa',
        '1.1 Kumudu maarifa ya jamii inayomzunguka',
        'Kutambua wajibu na haki zake katika jamii na Taifa',
        [
          'i. Kubaini haki za msingi za mtoto katika jamii na Taifa',
          'ii. Kueleza wajibu wa mtoto na mwanafunzi kwa jamii na Taifa',
        ],
        10,
        'Utafiti mdogo, Kisamafunzo, Majadiliano, Kutumia TEHAMA',
        'Chatipindu na manila zenye kuonesha haki na wajibu wa mtoto na wanafunzi, filamu zenye makala za haki na wajibu wa mtoto',
        'Mwanafunzi ametambua wajibu na haki zake katika jamii na Taifa'
      ),
      A(
        '2.1(a)',
        'Mamlaka za kijadi kabla ya ukoloni',
        '2.0 Kumudu historia ya Tanzania na maadili kabla ya ukoloni',
        '2.1 Kuelezea mifumo mbalimbali ya utunzaji na ukuzaji wa maadili ya jamii za Kitanzania kabla ya ukoloni',
        'Kueleza mamlaka mbalimbali za kijadi kabla ya ukoloni (uchifu, usultani, utemi nk)',
        [
          'i. Kubaini aina za mamlaka za kijadi zilizokuwepo Tanzania kabla ya ukoloni',
          'ii. Kueleza muundo na majukumu ya machifu, masultani na watemi',
          'iii. Kuigiza nafasi na utendaji wa viongozi wa mamlaka za kijadi',
        ],
        18,
        'Mtaalamu mwalikwa, Oneshombinu',
        'Matini zenye kuonesha matukio ya kihistoria, picha na michoro inayohusu mamlaka za kijadi',
        'Mamlaka mbalimbali za kijadi kabla ya ukoloni (uchifu, usultani, utemi nk) zimeelezwa'
      ),
      A(
        '2.1(b)',
        'Michango ya mamlaka za kijadi katika maadili na maendeleo',
        '2.0 Kumudu historia ya Tanzania na maadili kabla ya ukoloni',
        '2.1 Kuelezea mifumo mbalimbali ya utunzaji na ukuzaji wa maadili ya jamii za Kitanzania kabla ya ukoloni',
        'Kueleza michango ya mamlaka mbalimbali za kijadi katika utunzaji na ukuzaji wa maadili na maendeleo ya jamii kabla ya ukoloni',
        [
          'i. Kuchambua mchango wa mamlaka za kijadi katika kudumisha amani na utunzaji wa maadili',
          'ii. Kueleza mchango wa viongozi wa jadi katika ulinzi, shughuli za uchumi na ustawi wa jamii',
          'iii. Kujadili mafunzo tunayoweza kuchukua kutoka mamlaka za kijadi kwa jamii ya sasa',
        ],
        20,
        'Bunguabongo, Majadiliano, Matembezi ya galari',
        'Chati zenye michoro yenye kuonesha mamlaka mbalimbali za kijadi, matini zenye taarifa za viongozi wa jadi',
        'Michango ya mamlaka mbalimbali za kijadi katika utunzaji na ukuzaji wa maadili na maendeleo ya jamii kabla ya ukoloni imeelezwa'
      ),
      A(
        '2.1(c)',
        'Wajibu wa mwanafunzi katika utunzaji wa maadili ya jamii',
        '2.0 Kumudu historia ya Tanzania na maadili kabla ya ukoloni',
        '2.1 Kuelezea mifumo mbalimbali ya utunzaji na ukuzaji wa maadili ya jamii za Kitanzania kabla ya ukoloni',
        'Kufafanua wajibu wake katika utunzaji na ukuzaji wa maadili ya jamii',
        [
          'i. Kubaini matendo yanayomwajibisha mwanafunzi kutunza maadili ya jamii',
          'ii. Kufafanua njia za kuzuia mmomonyoko wa maadili shuleni na nyumbani',
        ],
        18,
        'Utafiti mdogo, Maswali na majibu',
        'Matini au chati pindu zenye matendo ya wajibu wa mwanafunzi katika utunzaji na ukuzaji wa maadili',
        'Mwanafunzi amefafanua wajibu wake katika utunzaji na ukuzaji wa maadili ya jamii'
      ),
      A(
        '2.2(a)',
        'Dhana ya maendeleo ya jamii',
        '2.0 Kumudu historia ya Tanzania na maadili kabla ya ukoloni',
        '2.2 Kueleza maendeleo ya jamii za Kitanzania na maadili yake kabla ya ukoloni',
        'Kueleza dhana ya maendeleo ya jamii (maana, viashiria na umuhimu)',
        [
          'i. Kueleza maana ya maendeleo ya jamii',
          'ii. Kubaini viashiria vya maendeleo ya jamii kabla ya ukoloni na umuhimu wake',
        ],
        16,
        'Bunguabongo, Kutumia TEHAMA',
        'Matini zinazohusu maendeleo ya jamii, filamu zenye makala kuhusu maendeleo na maadili ya jamii za Kitanzania kabla ya ukoloni',
        'Dhana ya maendeleo ya jamii imeelezwa kwa kuzingatia maana, viashiria vya maendeleo ya jamii na umuhimu'
      ),
      A(
        '2.2(b)',
        'Shughuli za maendeleo ya jamii na uchumi kabla ya ukoloni',
        '2.0 Kumudu historia ya Tanzania na maadili kabla ya ukoloni',
        '2.2 Kueleza maendeleo ya jamii za Kitanzania na maadili yake kabla ya ukoloni',
        'Kueleza shughuli za maendeleo ya jamii na uchumi (mfano kilimo, ufugaji, uhunzi, ususi, ufinyanzi, uvuvi na makazi) na maadili yake kabla ya ukoloni',
        [
          'i. Kutambua shughuli kuu za uzalishaji mali (kilimo, ufugaji, uhunzi, ususi, ufinyanzi, uvuvi)',
          'ii. Kueleza mbinu za ujenzi wa makazi na maadili ya kazi yaliyozingatiwa kabla ya ukoloni',
          'iii. Kuwakilisha taarifa za shughuli za kiuchumi za jamii za Kitanzania kabla ya ukoloni',
        ],
        17,
        'Ziara ya kimasomo, Mtaalamu mwalikwa, Maswali na majibu',
        'Picha na filamu zenye kuonesha shughuli za uchumi (kilimo, ufugaji, uhunzi, ususi, ufinyanzi, uvuvi na makazi)',
        'Shughuli za maendeleo ya jamii na uchumi na maadili yake kabla ya ukoloni zimeelezwa'
      ),
      A(
        '2.2(c)',
        'Michango ya shughuli za uchumi katika maendeleo ya jamii',
        '2.0 Kumudu historia ya Tanzania na maadili kabla ya ukoloni',
        '2.2 Kueleza maendeleo ya jamii za Kitanzania na maadili yake kabla ya ukoloni',
        'Kubaini michango ya shughuli za uchumi kabla ya ukoloni katika maendeleo ya jamii kabla ya ukoloni (mfano kilimo, ufugaji, uhunzi, ususi, ufinyanzi na uvuvi)',
        [
          'i. Kuchambua mchango wa kilimo, ufugaji na uvuvi katika upatikanaji wa chakula na biashara',
          'ii. Kubaini mchango wa uhunzi, ususi na ufinyanzi katika kuboresha zana na maisha ya jamii',
        ],
        17,
        'Fikiri-Andika-Jozisha-Shirikisha, Kutumia TEHAMA',
        'Picha au chati pindu na filamu zenye makala kuhusu shughuli za uchumi kabla ya ukoloni',
        'Michango ya shughuli za uchumi kabla ya ukoloni katika maendeleo ya jamii imebainishwa'
      ),
      A(
        '2.2(d)',
        'Ushirikiano na uhusiano baina ya jamii kabla ya ukoloni',
        '2.0 Kumudu historia ya Tanzania na maadili kabla ya ukoloni',
        '2.2 Kueleza maendeleo ya jamii za Kitanzania na maadili yake kabla ya ukoloni',
        'Kubaini ushirikiano na uhusiano wa kiuchumi na kijamii baina ya jamii kabla ya ukoloni',
        [
          'i. Kubaini aina za ushirikiano wa kiuchumi (biashara ya kubadilishana bidhaa, ubadilishanaji wa zana)',
          'ii. Kueleza uhusiano wa kijamii (ndoa, sherehe, ujirani mwema) baina ya jamii za Kitanzania',
        ],
        16,
        'Mgeni mtaalamu, Kutumia TEHAMA',
        'Makala za filamu yenye maudhui kuhusu ushirikiano na uhusiano wa kiuchumi na kijamii baina ya jamii kabla ya ukoloni',
        'Ushirikiano na uhusiano wa kiuchumi na kijamii baina ya jamii kabla ya ukoloni umebainishwa'
      ),
      A(
        '2.2(e)',
        'Sayansi na teknolojia ya asili kabla ya ukoloni',
        '2.0 Kumudu historia ya Tanzania na maadili kabla ya ukoloni',
        '2.2 Kueleza maendeleo ya jamii za Kitanzania na maadili yake kabla ya ukoloni',
        'Kubaini mchango wa maendeleo ya sayansi na teknolojia ya asili katika kuendeleza shughuli za uchumi na maadili kabla ya ukoloni (mfano kilimo, ufugaji, uhunzi, ususi, ufinyanzi na uvuvi)',
        [
          'i. Kutambua teknolojia za asili zilizotumika katika uhunzi, ufinyanzi, ususi, kilimo na uvuvi',
          'ii. Kueleza mchango wa sayansi na teknolojia ya asili katika maendeleo ya uchumi na maadili',
        ],
        17,
        'Ziara mafunzo, Kutumia TEHAMA',
        'Picha au chatipindu na makala za filamu kuhusu maendeleo ya sayansi na teknolojia ya asili',
        'Mwanafunzi amebaini mchango wa maendeleo ya sayansi na teknolojia ya asili katika kuendeleza shughuli za uchumi na maadili kabla ya ukoloni'
      ),
      A(
        '2.2(f)',
        'Wajibu wa jamii katika kuendeleza shughuli za uchumi kwa sasa',
        '2.0 Kumudu historia ya Tanzania na maadili kabla ya ukoloni',
        '2.2 Kueleza maendeleo ya jamii za Kitanzania na maadili yake kabla ya ukoloni',
        'Kubaini wajibu wa jamii katika kuendeleza shughuli za uchumi na maadili yake kwa sasa (mfano kilimo, ufugaji, uhunzi, ususi, ufinyanzi na uvuvi)',
        [
          'i. Kubaini wajibu wa wanajamii katika kuendeleza shughuli za uchumi kwa uadilifu',
          'ii. Kuigiza na kujadili namna ya kulinda maadili na mazingira katika shughuli za kiuchumi za sasa',
        ],
        16,
        'Igizo dhima, Maswali na majibu',
        'Picha/filamu zenye kuonesha shughuli za uchumi (kilimo, ufugaji, uhunzi, ususi, ufinyanzi na uvuvi)',
        'Mwanafunzi amebaini wajibu wa jamii katika kuendeleza shughuli za uchumi na maadili yake kwa sasa'
      ),
      A(
        '3.1(a)',
        'Matumizi ya Alama za Taifa',
        '3.0 Kumudu historia ya ujenzi wa Taifa na maadili katika kipindi cha 1961-1966',
        '3.1 Kutumia Alama za Taifa kama utambulisho wa Tanzania',
        'Kueleza matumizi ya Alama za Taifa',
        [
          'i. Kutaja Alama za Taifa (Bendera ya Taifa, Wimbo wa Taifa, Ngao ya Taifa, Mwenge wa Uhuru, Fedha ya Taifa)',
          'ii. Kueleza maana na matumizi rasmi ya kila Alama ya Taifa',
        ],
        5,
        'Ziara za mafunzo, Maswali na Majibu',
        'Picha/picha mguso au michoro yenye kuonesha Alama za Taifa',
        'Matumizi ya Alama za Taifa yameelezwa'
      ),
      A(
        '3.1(b)',
        'Kuthamini Alama za Taifa Kitaifa na Kimataifa',
        '3.0 Kumudu historia ya ujenzi wa Taifa na maadili katika kipindi cha 1961-1966',
        '3.1 Kutumia Alama za Taifa kama utambulisho wa Tanzania',
        'Kuthamini Alama za Taifa katika kutambulisha Tanzania Kitaifa na Kimataifa',
        [
          'i. Kuigiza matendo ya kuheshimu na kulinda Alama za Taifa',
          'ii. Kueleza namna Alama za Taifa zinavyoitambulisha Tanzania kitaifa na kimataifa',
        ],
        5,
        'Igizo dhima, Maswali na majibu',
        'Picha/picha mguso au michoro yenye kuonesha Alama za Taifa',
        'Mwanafunzi anathamini Alama za Taifa katika kutambulisha Tanzania Kitaifa na Kimataifa'
      ),
    ],
  },
  'STANDARD FIVE': {
    ppw: 5,
    orient: false,
    book: BOOK_HISTORIA_MAADILI,
    activities: [
      A(
        '1.1(a)',
        'Dhana ya ukoloni',
        '1.0 Kumudu Historia ya Tanzania na Maadili wakati wa ukoloni 1890-1960',
        '1.1 Kuelezea historia ya Tanzania na urithi wakati wa ukoloni',
        'Kueleza dhana ya ukoloni',
        [
          'i. Kueleza maana ya ukoloni na chimbuko lake nchini Tanzania',
          'ii. Kubaini mataifa ya kikoloni yaliyotawala Tanzania (Wajerumani na Waingereza) na sababu za ujio wao',
        ],
        18,
        'Bunguabongo, Kisamafunzo, Fikiri-andika-jozisha-shirikisha',
        'Matini yenye kuonesha matukio ya kihistoria wakati wa ukoloni, picha zenye kuonesha matukio ya kikoloni',
        'Dhana ya ukoloni imeelezwa'
      ),
      A(
        '1.1(b)',
        'Mifumo ya kiutawala na kijamii wakati wa ukoloni',
        '1.0 Kumudu Historia ya Tanzania na Maadili wakati wa ukoloni 1890-1960',
        '1.1 Kuelezea historia ya Tanzania na urithi wakati wa ukoloni',
        'Kufafanua mifumo ya kiutawala na kijamii wakati wa ukoloni (mfano mahakama, ulinzi, uongozi, afya na elimu)',
        [
          'i. Kufafanua mifumo ya kiutawala wakati wa ukoloni (uongozi, mahakama na ulinzi)',
          'ii. Kueleza huduma za kijamii wakati wa ukoloni (elimu, afya na miundombinu)',
          'iii. Kulinganisha malengo ya mifumo ya kikoloni na mahitaji ya jamii ya Kitanzania',
        ],
        19,
        'Fikiri-andika-jozisha-shirikisha, Kutumia TEHAMA',
        'Nakala za visa mafunzo kuhusu ukoloni, chati na machapisho kuhusu ukoloni, filamu za mifumo ya kiutawala na jamii wakati wa ukoloni',
        'Mifumo ya kiutawala na kijamii wakati wa ukoloni imefafanuliwa'
      ),
      A(
        '1.1(c)',
        'Athari za mifumo ya kikoloni katika maadili na urithi',
        '1.0 Kumudu Historia ya Tanzania na Maadili wakati wa ukoloni 1890-1960',
        '1.1 Kuelezea historia ya Tanzania na urithi wakati wa ukoloni',
        'Kufafanua athari za mifumo ya kikoloni katika maadili na urithi wa Kitanzania',
        [
          'i. Kubaini athari hasi za mifumo ya kikoloni kwa maadili, mila na desturi za Kitanzania',
          'ii. Kufafanua athari za ukoloni katika urithi wa kihistoria na rasilimali za Tanzania',
        ],
        18,
        'Maswali na majibu, Majadiliano',
        'Chati/kisamafunzo, machapisho kuhusu ukoloni, filamu zenye makala kuhusu mifumo ya ukoloni',
        'Athari za mifumo ya kikoloni katika maadili na urithi wa Kitanzania zimefafanuliwa'
      ),
      A(
        '1.1(d)',
        'Athari za ukoloni katika mifumo ya mamlaka za kijadi',
        '1.0 Kumudu Historia ya Tanzania na Maadili wakati wa ukoloni 1890-1960',
        '1.1 Kuelezea historia ya Tanzania na urithi wakati wa ukoloni',
        'Kutathmini athari za ukoloni katika mifumo ya mamlaka za kijadi katika jamii',
        [
          'i. Kuchunguza jinsi utawala wa kikoloni ulivyodhoofisha mamlaka za kijadi',
          'ii. Kutathmini mabadiliko ya nafasi ya viongozi wa jadi wakati wa ukoloni',
        ],
        18,
        'Bunguabongo, Maswali na majibu, Utafiti mdogo',
        'Nakala za visa mafunzo na machapisho kuhusu athari za ukoloni katika mifumo ya mamlaka za kijadi',
        'Mwanafunzi ametathmini athari za ukoloni katika mifumo ya mamlaka za kijadi katika jamii'
      ),
      A(
        '1.2(a)',
        'Mabadiliko na mwendelezo wa maadili kabla na wakati wa ukoloni',
        '1.0 Kumudu Historia ya Tanzania na Maadili wakati wa ukoloni 1890-1960',
        '1.2 Kulinganisha mabadiliko na mwendelezo wa maadili kabla na wakati wa ukoloni',
        'Kufafanua mabadiliko na mwendelezo wa maadili ya Kitanzania kabla na wakati wa ukoloni',
        [
          'i. Kulinganisha maadili ya jamii kabla ya ukoloni na wakati wa ukoloni',
          'ii. Kufafanua maadili yaliyobadilika na yale yaliyoendelea kudumishwa wakati wa ukoloni',
        ],
        16,
        'Bunguabongo, Majadiliano',
        'Picha/picha mguso/michoro yenye kuonesha vitendo vya maadili, matini za matukio ya maadili ya Tanzania kabla na wakati wa ukoloni',
        'Mabadiliko na mwendelezo wa maadili ya Kitanzania kabla na wakati wa ukoloni yamefafanuliwa'
      ),
      A(
        '1.2(b)',
        'Nafasi ya ukoloni katika mabadiliko na mwendelezo wa maadili',
        '1.0 Kumudu Historia ya Tanzania na Maadili wakati wa ukoloni 1890-1960',
        '1.2 Kulinganisha mabadiliko na mwendelezo wa maadili kabla na wakati wa ukoloni',
        'Kutathmini nafasi ya ukoloni katika kuleta mabadiliko na mwendelezo wa maadili',
        [
          'i. Kuchambua mbinu zilizotumiwa na wakoloni kubadili maadili ya jamii za Kitanzania',
          'ii. Kutathmini matokeo ya mabadiliko na mwendelezo huo katika maisha ya Watanzania',
        ],
        16,
        'Kisamafunzo, Majadiliano, Kutumia TEHAMA',
        'Picha/michoro yenye kuonesha vitendo vya maadili katika nyakati tofauti, matini ya Historia ya Tanzania kipindi cha ukoloni',
        'Mwanafunzi ametathmini nafasi ya ukoloni katika kuleta mabadiliko na mwendelezo wa maadili'
      ),
      A(
        '1.3(a)',
        'Jitihada za kulinda maadili ya Kitanzania wakati wa ukoloni',
        '1.0 Kumudu Historia ya Tanzania na Maadili wakati wa ukoloni 1890-1960',
        '1.3 Kuelezea jitihada za kulinda maadili ya Kitanzania dhidi ya maadili ya kigeni yaliyoletwa wakati wa ukoloni',
        'Kubaini jitihada zilizotumika kulinda maadili ya Kitanzania dhidi ya maadili ya kigeni',
        [
          'i. Kubaini njia mbalimbali zilizotumika na jamii za Kitanzania kulinda maadili na tamaduni zao',
          'ii. Kueleza mchango wa elimu ya jadi, lugha na sanaa katika kukabili maadili ya kigeni',
        ],
        20,
        'Bunguabongo, Majadiliano',
        'Picha/picha mguso au michoro yenye kuonesha vitendo vya maadili, Matini ya Historia ya Tanzania',
        'Mwanafunzi anabaini jitihada zilizotumika kulinda maadili ya Kitanzania dhidi ya maadili ya kigeni'
      ),
      A(
        '2.1(a)',
        'Historia ya Tunu za Taifa',
        '2.0 Kumudu historia ya ujenzi wa Taifa na maadili katika kipindi cha 1961-1966',
        '2.1 Kuelezea mchango wa Tunu na Alama za Taifa katika kujenga umoja wa kitaifa na uzalendo',
        'Kufafanua historia ya Tunu za Taifa (utu, uzalendo, uadilifu, umoja, uwazi, uwajibikaji na lugha ya Taifa) nchini',
        [
          'i. Kutaja Tunu za Taifa la Tanzania na maana yake',
          'ii. Kufafanua chimbuko na historia ya Tunu za Taifa nchini Tanzania',
          'iii. Kueleza nafasi ya lugha ya Kiswahili kama Tunu ya Taifa',
        ],
        17,
        'Bunguabongo, Utafiti mdogo, Majadiliano',
        'Chati au matini kuhusu historia ya Tunu za Taifa, picha/picha mguso au michoro yenye kuonesha matendo ya Tunu za Taifa',
        'Historia ya Tunu za Taifa (utu, uzalendo, uadilifu, umoja, uwazi, uwajibikaji na lugha ya Taifa) nchini imefafanuliwa'
      ),
      A(
        '2.1(b)',
        'Umuhimu wa kuenzi Tunu za Taifa',
        '2.0 Kumudu historia ya ujenzi wa Taifa na maadili katika kipindi cha 1961-1966',
        '2.1 Kuelezea mchango wa Tunu na Alama za Taifa katika kujenga umoja wa kitaifa na uzalendo',
        'Kueleza umuhimu wa kuenzi Tunu za Taifa',
        [
          'i. Kueleza mchango wa Tunu za Taifa katika kujenga amani, mshikamano na uzalendo',
          'ii. Kujadili athari za kutokuzingatia Tunu za Taifa katika jamii',
        ],
        16,
        'Kisamafunzo, Fikiri-andika-jozisha-shirikisha, Majadiliano',
        'Chati au matini zenye historia ya Tunu za Taifa, picha/michoro yenye matendo ya Tunu za Taifa',
        'Umuhimu wa kuenzi Tunu za Taifa umeelezwa'
      ),
      A(
        '2.1(c)',
        'Matendo ya kutetea, kulinda na kudumisha Tunu na Alama za Taifa',
        '2.0 Kumudu historia ya ujenzi wa Taifa na maadili katika kipindi cha 1961-1966',
        '2.1 Kuelezea mchango wa Tunu na Alama za Taifa katika kujenga umoja wa kitaifa na uzalendo',
        'Kueleza matendo ya kushiriki kutetea, kulinda na kudumisha Tunu, Alama za Taifa, umoja wa Kitaifa na uzalendo',
        [
          'i. Kubaini matendo ya kuheshimu na kulinda Tunu na Alama za Taifa',
          'ii. Kuigiza matendo ya kizalendo yanayoimarisha umoja wa kitaifa shuleni na katika jamii',
        ],
        17,
        'Bunguabongo, Matembezi ya Galari, Igizo dhima',
        'Picha/picha mguso au michoro yenye matendo ya kuheshimu na kulinda Tunu na Alama za Taifa, matini husika',
        'Mwanafunzi ameeleza matendo ya kushiriki kutetea, kulinda na kudumisha Tunu, Alama za Taifa, umoja wa Kitaifa na uzalendo'
      ),
    ],
  },
  'STANDARD SIX': {
    ppw: 5,
    orient: false,
    book: BOOK_HISTORIA_MAADILI,
    activities: [
      A(
        '1.1(a)',
        'Historia ya ujenzi wa Taifa na maadili 1961-1966',
        '1.0 Kumudu Historia ya Ujenzi wa Taifa na Maadili katika Kipindi cha 1961-1966',
        '1.1 Kumudu historia ya ujenzi wa Taifa na maadili baada ya uhuru katika kipindi cha 1961-1966',
        'Kueleza historia ya ujenzi wa Taifa na maadili baada ya uhuru katika kipindi cha 1961-1966 (kiuchumi, kisiasa na kijamii)',
        [
          'i. Kueleza matukio muhimu ya kisiasa ya 1961-1966 ikiwemo Uhuru, Jamhuri na Muungano wa 1964',
          'ii. Kueleza hatua za ujenzi wa uchumi, huduma za kijamii na maadili mara baada ya uhuru',
        ],
        12,
        'Bunguabongo, Changanyakete, Maswali na majibu',
        'Matini, picha/picha mguso au michoro yenye kuonesha matukio na shughuli za kiuchumi, kisiasa na kijamii 1961-1966',
        'Historia ya ujenzi wa Taifa na maadili baada ya uhuru katika kipindi cha 1961-1966 kiuchumi, kisiasa na kijamii imeelezwa'
      ),
      A(
        '1.1(b)',
        'Mafanikio ya ujenzi wa Taifa na maadili 1961-1966',
        '1.0 Kumudu Historia ya Ujenzi wa Taifa na Maadili katika Kipindi cha 1961-1966',
        '1.1 Kumudu historia ya ujenzi wa Taifa na maadili baada ya uhuru katika kipindi cha 1961-1966',
        'Kubaini mafanikio yaliyofikiwa katika historia ya ujenzi wa Taifa na maadili',
        [
          'i. Kubaini mafanikio ya kisiasa, kiuchumi na kijamii yaliyopatikana 1961-1966',
          'ii. Kueleza jinsi mafanikio hayo yalivyoimarisha umoja na maadili ya kitaifa',
        ],
        11,
        'Fikiri-andika-jozisha-shirikisha, Kutumia TEHAMA',
        'Makala za filamu, matini na picha/picha mguso kuhusu mafanikio ya ujenzi wa Taifa 1961-1966',
        'Mwanafunzi anabaini mafanikio yaliyofikiwa katika historia ya ujenzi wa Taifa na maadili'
      ),
      A(
        '1.1(c)',
        'Changamoto za ujenzi wa Taifa na maadili baada ya uhuru',
        '1.0 Kumudu Historia ya Ujenzi wa Taifa na Maadili katika Kipindi cha 1961-1966',
        '1.1 Kumudu historia ya ujenzi wa Taifa na maadili baada ya uhuru katika kipindi cha 1961-1966',
        'Kuelezea changamoto zilizojitokeza wakati wa ujenzi wa Taifa na maadili baada ya uhuru',
        [
          'i. Kubaini changamoto za kiuchumi, kijamii na kisiasa zilizojitokeza 1961-1966',
          'ii. Kueleza namna Taifa lilivyokabiliana na changamoto hizo kwa kulinda maadili',
        ],
        11,
        'Maswali na Majibu, Majadiliano',
        'Makala za filamu, picha/picha mguso zinazohusu historia ya ujenzi wa Taifa na maadili 1961-1966',
        'Changamoto zilizojitokeza wakati wa ujenzi wa Taifa na maadili baada ya uhuru zimeelezwa'
      ),
      A(
        '2.1(a)',
        'Dhana ya Azimio la Arusha na Siasa ya Ujamaa na Kujitegemea',
        '2.0 Kutathmini ujenzi wa Taifa na Maadili wakati wa Azimio la Arusha 1967-1985',
        '2.1 Kuelezea Misingi na Maadili ya Azimio la Arusha na Siasa ya Ujamaa na Kujitegemea',
        'Kueleza dhana ya Azimio la Arusha na Siasa ya Ujamaa na Kujitegemea (lengo na umuhimu)',
        [
          'i. Kueleza maana na chimbuko la Azimio la Arusha la mwaka 1967',
          'ii. Kufafanua lengo na umuhimu wa Siasa ya Ujamaa na Kujitegemea',
        ],
        10,
        'Bunguabongo, Changanyakete',
        'Matini yenye taarifa za Azimio la Arusha, picha/picha mguso au michoro yenye kuonesha matukio ya Azimio la Arusha',
        'Dhana ya Azimio la Arusha na Siasa ya Ujamaa na Kujitegemea imeelezwa kwa kuzingatia lengo na umuhimu wake'
      ),
      A(
        '2.1(b)',
        'Misingi ya Azimio la Arusha katika ujenzi wa Taifa huru',
        '2.0 Kutathmini ujenzi wa Taifa na Maadili wakati wa Azimio la Arusha 1967-1985',
        '2.1 Kuelezea Misingi na Maadili ya Azimio la Arusha na Siasa ya Ujamaa na Kujitegemea',
        'Kufafanua misingi ya Azimio la Arusha (Ujamaa na Kujitegemea) katika harakati za ujenzi wa Taifa huru na maadili nchini (ushirikiano, haki na usawa, heshima, utu, uwajibikaji, miiko ya uongozi, umoja wa Kitaifa na uzalendo n.k)',
        [
          'i. Kubaini misingi mikuu ya Azimio la Arusha (usawa, utu, uwajibikaji na miiko ya uongozi)',
          'ii. Kufafanua mchango wa misingi hiyo katika kujenga maadili na umoja wa kitaifa',
        ],
        11,
        'Kisamafunzo, Majadiliano, Kutumia TEHAMA',
        'Matini, picha/picha mguso na filamu za hotuba zinazohusu matukio ya Azimio la Arusha',
        'Misingi ya Azimio la Arusha katika harakati za ujenzi wa Taifa huru na maadili nchini imefafanuliwa'
      ),
      A(
        '2.1(c)',
        'Mchango wa Azimio la Arusha katika mapambano dhidi ya rushwa',
        '2.0 Kutathmini ujenzi wa Taifa na Maadili wakati wa Azimio la Arusha 1967-1985',
        '2.1 Kuelezea Misingi na Maadili ya Azimio la Arusha na Siasa ya Ujamaa na Kujitegemea',
        'Kueleza mchango wa Azimio la Arusha katika harakati za mapambano dhidi ya rushwa',
        [
          'i. Kueleza maana ya rushwa na madhara yake katika jamii na ujenzi wa Taifa',
          'ii. Kufafanua mchango wa miiko ya uongozi ya Azimio la Arusha katika kuzuia na kupambana na rushwa',
        ],
        10,
        'Maswali na majibu, Changanyakete, Kisa mafunzo',
        'Matini yanayohusu matukio ya kihistoria, visa mafunzo kuhusu rushwa, hotuba zinazohusu Azimio la Arusha',
        'Mchango wa Azimio la Arusha katika harakati za mapambano dhidi ya rushwa umeelezwa'
      ),
      A(
        '2.1(d)',
        'Tathmini ya harakati za ujenzi wa Taifa 1967-1985',
        '2.0 Kutathmini ujenzi wa Taifa na Maadili wakati wa Azimio la Arusha 1967-1985',
        '2.1 Kuelezea Misingi na Maadili ya Azimio la Arusha na Siasa ya Ujamaa na Kujitegemea',
        'Kutathmini harakati za ujenzi wa Taifa na maadili wakati wa kipindi cha 1967-1985',
        [
          'i. Kuchambua mafanikio na changamoto za ujenzi wa Taifa wakati wa 1967-1985',
          'ii. Kutathmini mafunzo ya kimaadili na kimaendeleo kutoka kipindi cha 1967-1985',
        ],
        11,
        'Utafiti mdogo, Changanyakete',
        'Matini na hotuba zenye taarifa za harakati za ujenzi wa Taifa na maadili wakati wa kipindi cha 1967-1985',
        'Mwanafunzi ametathmini harakati za ujenzi wa Taifa na maadili wakati wa kipindi cha 1967-1985'
      ),
      A(
        '2.2(a)',
        'Mchango wa Tanzania katika ukombozi wa Afrika',
        '2.0 Kutathmini ujenzi wa Taifa na Maadili wakati wa Azimio la Arusha 1967-1985',
        '2.2 Kuelezea mchango wa Tanzania katika mapambano dhidi ya ukoloni na ukandamizaji',
        'Kueleza mchango wa Tanzania katika ukombozi wa Afrika dhidi ya ukoloni na ukandamizaji (lengo na umuhimu wake kwa Tanzania)',
        [
          'i. Kueleza sababu na malengo ya Tanzania kushiriki ukombozi wa nchi za Afrika',
          'ii. Kufafanua umuhimu wa ukombozi wa Afrika kwa usalama, heshima na maadili ya Tanzania',
        ],
        11,
        'Mgeni mtaalamu, Kisa mafunzo',
        'Visa mafunzo, hotuba au matini zinazohusu mapambano dhidi ya ukoloni na ukandamizaji Afrika',
        'Mchango wa Tanzania katika ukombozi wa Afrika dhidi ya ukoloni na ukandamizaji umeelezwa kwa kuzingatia lengo na umuhimu wake kwa Tanzania'
      ),
      A(
        '2.2(b)',
        'Njia zilizotumika na Tanzania katika mapambano ya ukombozi',
        '2.0 Kutathmini ujenzi wa Taifa na Maadili wakati wa Azimio la Arusha 1967-1985',
        '2.2 Kuelezea mchango wa Tanzania katika mapambano dhidi ya ukoloni na ukandamizaji',
        'Kubaini mchango wa Tanzania katika mapambano dhidi ya ukoloni na ukandamizaji',
        [
          'i. Kubaini aina ya msaada uliotolewa na Tanzania kwa vyama vya ukombozi Kusini mwa Afrika',
          'ii. Kueleza mchango wa viongozi na wananchi wa Tanzania katika ukombozi wa Afrika',
        ],
        12,
        'Majadiliano, Maswali na Majibu',
        'Hotuba na matini zenye taarifa za harakati za ukombozi wa Afrika dhidi ya ukoloni na ukandamizaji',
        'Mwanafunzi anabaini mchango wa Tanzania katika mapambano dhidi ya ukoloni na ukandamizaji'
      ),
      A(
        '3.1(a)',
        'Dhana ya uliberali',
        '3.0 Kutathmini Historia ya Tanzania na Maadili wakati wa Uliberali 1986 hadi sasa',
        '3.1 Kufafanua dhana ya uliberali kwa kuhusianisha na maadili ya Kitanzania',
        'Kuelezea dhana ya uliberali (maana na sifa)',
        [
          'i. Kueleza maana na chimbuko la kipindi cha uliberali nchini Tanzania tangu 1986',
          'ii. Kubaini sifa kuu za uliberali katika uchumi, siasa na maisha ya jamii',
        ],
        12,
        'Changanyakete, Bunguabongo',
        'Matini zenye taarifa za uliberali',
        'Dhana ya uliberali imeelezwa kwa kuzingatia maana na sifa'
      ),
      A(
        '3.1(b)',
        'Athari za uliberali katika maadili na ujenzi wa Taifa',
        '3.0 Kutathmini Historia ya Tanzania na Maadili wakati wa Uliberali 1986 hadi sasa',
        '3.1 Kufafanua dhana ya uliberali kwa kuhusianisha na maadili ya Kitanzania',
        'Kubaini athari za uliberali katika maadili na ujenzi wa Taifa',
        [
          'i. Kubaini athari chanya za uliberali na utandawazi katika ujenzi wa Taifa',
          'ii. Kubaini athari hasi za uliberali katika maadili na utamaduni wa Kitanzania',
        ],
        13,
        'Utafiti mdogo, Kutumia TEHAMA, Mdahalo',
        'Matini zenye taarifa za uliberali, filamu zenye makala zinazohusu uliberali na maadili',
        'Athari za uliberali katika maadili na ujenzi wa Taifa zimebainishwa'
      ),
      A(
        '3.1(c)',
        'Mikakati ya kukabiliana na changamoto za kimaadili',
        '3.0 Kutathmini Historia ya Tanzania na Maadili wakati wa Uliberali 1986 hadi sasa',
        '3.1 Kufafanua dhana ya uliberali kwa kuhusianisha na maadili ya Kitanzania',
        'Kutathmini mikakati ya kukabiliana na changamoto za kimaadili katika ujenzi wa Taifa katika nyakati za uliberali na wakati uliopo',
        [
          'i. Kubaini mikakati ya kulinda maadili ya Kitanzania katika enzi za uliberali na sasa',
          'ii. Kuigiza na kutathmini ufanisi wa mikakati hiyo katika ngazi ya familia, shule na Taifa',
        ],
        13,
        'Igizodhima, Mdahalo',
        'Matini na filamu zenye makala zinazohusu athari za uliberali katika ujenzi wa Taifa na maadili',
        'Mwanafunzi anatathmini mikakati ya kukabiliana na changamoto za kimaadili katika ujenzi wa Taifa katika nyakati za uliberali na wakati uliopo'
      ),
      A(
        '3.2(a)',
        'Mkinzano wa maadili nyakati za uliberali',
        '3.0 Kutathmini Historia ya Tanzania na Maadili wakati wa Uliberali 1986 hadi sasa',
        '3.2 Kutumia maarifa na ujuzi wa historia ya Tanzania na maadili kufanya uamuzi sahihi katika nyakati za uliberali',
        'Kubaini uwepo wa mkinzano wa maadili nyakati za uliberali',
        [
          'i. Kueleza maana ya mkinzano wa maadili na visababishi vyake katika nyakati za uliberali',
          'ii. Kubaini mifano ya mkinzano wa maadili kutokana na utandawazi na teknolojia',
        ],
        12,
        'Mtaalamu mwalikwa, Utafiti mdogo, Mdahalo',
        'Matini zenye taarifa za athari za utandawazi katika maadili, filamu kuhusu mkinzano wa maadili nyakati za uliberali',
        'Mwanafunzi amebaini uwepo wa mkinzano wa maadili nyakati za uliberali'
      ),
      A(
        '3.2(b)',
        'Athari za uliberali katika kufanya uamuzi sahihi',
        '3.0 Kutathmini Historia ya Tanzania na Maadili wakati wa Uliberali 1986 hadi sasa',
        '3.2 Kutumia maarifa na ujuzi wa historia ya Tanzania na maadili kufanya uamuzi sahihi katika nyakati za uliberali',
        'Kueleza athari za uliberali kwa Taifa katika kufanya uamuzi sahihi',
        [
          'i. Kuchambua namna uliberali unavyoathiri maamuzi ya mtu binafsi na ya Taifa',
          'ii. Kueleza misingi ya kihistoria na kimaadili ya kuzingatia ili kufanya uamuzi sahihi',
        ],
        13,
        'Mdahalo, Maswali na majibu',
        'Matini na filamu zenye maudhui yanayohusu uliberali, ujenzi wa Taifa na maadili',
        'Athari za uliberali kwa Taifa katika kufanya maamuzi sahihi zimeelezwa'
      ),
      A(
        '3.2(c)',
        'Mbinu za kukabili mkinzano wa maadili',
        '3.0 Kutathmini Historia ya Tanzania na Maadili wakati wa Uliberali 1986 hadi sasa',
        '3.2 Kutumia maarifa na ujuzi wa historia ya Tanzania na maadili kufanya uamuzi sahihi katika nyakati za uliberali',
        'Kubaini mbinu zinazotumika kukabili mkinzano wa maadili katika ujenzi wa Taifa',
        [
          'i. Kubaini mbinu za kijamii, kielimu na kisheria za kukabili mkinzano wa maadili',
          'ii. Kujadili wajibu wa mwanafunzi na taasisi za serikali za mitaa katika kulinda maadili',
        ],
        13,
        'Ziara mafunzo, Mdahalo',
        'Matini na filamu zenye maudhui yanayohusu uliberali, ujenzi wa Taifa na maadili',
        'Mbinu zinazotumika kukabili mkinzano wa maadili katika ujenzi wa Taifa zimebainishwa'
      ),
      A(
        '4.1(a)',
        'Dhana ya Katiba',
        '4.0 Kumudu Katiba ya Jamhuri ya Muungano wa Tanzania',
        '4.1 Kufafanua dhana ya Katiba ya Jamhuri ya Muungano wa Tanzania',
        'Kueleza dhana ya Katiba (maana, aina, umuhimu na upatikanaji wake)',
        [
          'i. Kueleza maana ya Katiba na aina zake (iliyoandikwa na isiyoandikwa)',
          'ii. Kufafanua umuhimu wa Katiba na hatua za upatikanaji wake',
        ],
        8,
        'Mtaalamu mwalikwa, Utafiti mdogo, Mdahalo',
        'Matini zenye taarifa kuhusu dhana ya Katiba',
        'Dhana ya Katiba kwa kuzingatia maana, aina, umuhimu na upatikanaji wake imeelezwa'
      ),
      A(
        '4.1(b)',
        'Historia ya Katiba ya Jamhuri ya Muungano wa Tanzania',
        '4.0 Kumudu Katiba ya Jamhuri ya Muungano wa Tanzania',
        '4.1 Kufafanua dhana ya Katiba ya Jamhuri ya Muungano wa Tanzania',
        'Kuelezea historia ya Katiba ya Jamhuri ya Muungano wa Tanzania',
        [
          'i. Kueleza hatua kuu za kihistoria za Katiba ya Tanzania tangu 1961 hadi Katiba ya 1977',
          'ii. Kubaini marekebisho muhimu yaliyofanywa katika Katiba ya Jamhuri ya Muungano wa Tanzania',
        ],
        8,
        'Mtaalamu mwalikwa, Maswali na majibu',
        'Matini zenye taarifa kuhusu Katiba na historia ya Katiba, Katiba ya Jamhuri ya Muungano wa Tanzania',
        'Historia ya Katiba ya Jamhuri ya Muungano wa Tanzania imeelezwa'
      ),
      A(
        '4.2(a)',
        'Kazi za Katiba ya Jamhuri ya Muungano wa Tanzania',
        '4.0 Kumudu Katiba ya Jamhuri ya Muungano wa Tanzania',
        '4.2 Kuelezea utekelezaji wa Katiba ya Jamhuri ya Muungano wa Tanzania katika jamii',
        'Kufafanua kazi za Katiba ya Jamhuri ya Muungano wa Tanzania',
        [
          'i. Kufafanua kazi za Katiba katika kulinda haki za binadamu, amani na utawala bora',
          'ii. Kujadili namna wananchi wanavyotekeleza na kutii Katiba katika maisha ya kila siku',
        ],
        8,
        'Maswali na majibu, Utafiti mdogo, Mdahalo',
        'Matini zenye taarifa kuhusu kazi za Katiba, Katiba ya Jamhuri ya Muungano wa Tanzania',
        'Kazi za Katiba ya Jamhuri ya Muungano wa Tanzania zimeelezwa'
      ),
      A(
        '4.2(b)',
        'Mihimili ya dola katika utekelezaji wa Katiba ya JMT',
        '4.0 Kumudu Katiba ya Jamhuri ya Muungano wa Tanzania',
        '4.2 Kuelezea utekelezaji wa Katiba ya Jamhuri ya Muungano wa Tanzania katika jamii',
        'Kubaini mihimili ya dola (Serikali, Bunge na Mahakama) inavyotekeleza Katiba ya JMT',
        [
          'i. Kutaja mihimili mitatu ya dola (Serikali, Bunge na Mahakama)',
          'ii. Kueleza majukumu ya kila mhimili katika kutekeleza na kulinda Katiba ya JMT',
        ],
        7,
        'Maswali na majibu, Ziara mafunzo',
        'Matini zenye taarifa kuhusu mihimili ya dola',
        'Mihimili ya dola imebainishwa'
      ),
      A(
        '4.2(c)',
        'Rasilimali za Taifa zinazolindwa na Katiba ya JMT',
        '4.0 Kumudu Katiba ya Jamhuri ya Muungano wa Tanzania',
        '4.2 Kuelezea utekelezaji wa Katiba ya Jamhuri ya Muungano wa Tanzania katika jamii',
        'Kubainisha rasilimali mbalimbali za Taifa (ardhi, madini, maji, nishati, rasilimali za majini, wanyamapori, misitu nk) zinazolindwa na Katiba ya JMT',
        [
          'i. Kubaini rasilimali mbalimbali za Taifa zinazolindwa na Katiba ya JMT',
          'ii. Kueleza wajibu wa mwananchi katika kulinda na kutumia rasilimali za Taifa kwa uendelevu',
        ],
        7,
        'Maswali na majibu, Utafiti mdogo',
        'Matini zenye taarifa kuhusu rasilimali mbalimbali za Taifa',
        'Rasilimali mbalimbali za Taifa zimebainishwa'
      ),
    ],
  },
};

export const PRIMARY_ENGLISH_SYLLABI: Partial<Record<TieFormKey, TieFormSyllabus>> = {
  'STANDARD THREE': {
    ppw: 7,
    orient: false,
    book: BOOK_ENGLISH,
    activities: [
      A(
        '1.1(a)',
        'Writing dictated words',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop listening and speaking skills',
        'Write dictated words',
        [
          'i. Listen attentively to pronounced familiar English words',
          'ii. Spell and write dictated grade-appropriate words accurately',
          'iii. Review and correct spellings of written words',
        ],
        14,
        'Dictation',
        'Texts and audio/audiovisual materials for listening and speaking',
        'Dictated words are written correctly'
      ),
      A(
        '1.1(b)',
        'Listening and responding to simple stories',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop listening and speaking skills',
        'Listen and respond to questions based on simple stories from familiar contexts (home, school)',
        [
          'i. Predict what a simple story is about from book covers and pictures',
          'ii. Listen to simple stories from home and school contexts',
          'iii. Answer oral comprehension questions based on stories heard',
        ],
        16,
        'Prediction, Storytelling',
        'Texts and audio/audiovisual materials for listening and speaking',
        'Questions on simple stories in a familiar environment are responded to correctly'
      ),
      A(
        '1.2(a)',
        'Reading aloud simple short stories',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Develop phonemic awareness and pronunciation of English letters',
        'Read aloud simple short stories',
        [
          'i. Pronounce target English letter sounds and familiar words correctly',
          'ii. Sing songs featuring targeted English words and phonemes',
          'iii. Read aloud simple short stories with clear pronunciation and fluency',
        ],
        32,
        'Discussion, Songs',
        'Manila paper, cards, texts and audio/audiovisual materials with phonemes',
        'Simple and short texts are read aloud fluently'
      ),
      A(
        '1.2(b)',
        'Reading short simple texts for comprehension',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Develop phonemic awareness and pronunciation of English letters',
        'Read short, simple texts for comprehension',
        [
          'i. Scan short simple texts to pick key words and main ideas',
          'ii. Read short simple texts and answer comprehension questions accurately',
          'iii. Retell the general idea of short texts read',
        ],
        32,
        'Demonstration, Scanning',
        'Manila paper, cards, texts and audio/audiovisual materials with phonemes',
        'Short texts are read for comprehension'
      ),
      A(
        '1.3(a)',
        'Using personal pronouns',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.3 Use appropriate grammar and vocabulary both orally and in writing',
        'Use personal pronouns',
        [
          'i. Identify personal pronouns (I, you, he, she, it, we, they, him, her, them) using pictures',
          'ii. Construct simple oral and written sentences using personal pronouns',
        ],
        9,
        'Matching, Songs',
        'Texts and audio/audiovisual materials with grammar and vocabulary',
        'Personal pronouns are used correctly'
      ),
      A(
        '1.3(b)',
        'Expressing possession using have and has',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.3 Use appropriate grammar and vocabulary both orally and in writing',
        'Express possession using the verbs have and has',
        [
          'i. Distinguish the use of have and has with singular and plural subjects',
          'ii. Draw and describe objects owned using have and has orally and in writing',
        ],
        9,
        'Describing, Draw and Describe',
        'Texts and audio/audiovisual materials with grammar and vocabulary',
        'Possessions are well expressed using the verbs have and has'
      ),
      A(
        '1.3(c)',
        'Expressing routines and ongoing activities',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.3 Use appropriate grammar and vocabulary both orally and in writing',
        'Express routines and ongoing activities in school and home contexts (target: simple present tense, present continuous tense)',
        [
          'i. Express daily routines at home and school using simple present tense (-s, -es, -ies)',
          'ii. Describe ongoing actions in pictures using present continuous tense',
          'iii. Contrast simple present and present continuous sentences accurately',
        ],
        11,
        'Demonstration, Chart, Pictures',
        'Texts and audio/audiovisual materials with grammar and vocabulary',
        'Routines and ongoing activities in school and home contexts are expressed correctly'
      ),
      A(
        '1.3(d)',
        'Using conjunctions and and but',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.3 Use appropriate grammar and vocabulary both orally and in writing',
        'Use conjunctions in oral and written contexts (target: and, but)',
        [
          'i. Identify conjunctions and and but in songs and short sentences',
          'ii. Join pairs of simple sentences using and and but orally and in writing',
        ],
        9,
        'Songs, Explanation',
        'Texts and audio/audiovisual materials with grammar and vocabulary',
        'Conjunctions are used in oral and written contexts'
      ),
      A(
        '2.1(a)',
        'Reading two-syllable words',
        '2.0 Comprehend oral and written information',
        '2.1 Read a variety of simple texts appropriately',
        'Read two-syllable and grade-appropriate words',
        [
          'i. Identify syllable structure in simple English words',
          'ii. Match single-syllable cards to form and read two-syllable words',
        ],
        18,
        'Explain and demonstrate, Syllable Match-Ups',
        'Various reading texts',
        'Two syllables and grade-appropriate words are read correctly'
      ),
      A(
        '2.1(b)',
        'Reading multi-syllable words',
        '2.0 Comprehend oral and written information',
        '2.1 Read a variety of simple texts appropriately',
        'Read multi-syllable and grade-appropriate words',
        [
          'i. Segment spoken words into syllables using clapping games and songs',
          'ii. Blend syllables to read multi-syllable grade-appropriate words from texts and pictures',
        ],
        19,
        'Clapping Games, Jumping syllables, Songs, Using pictures',
        'Various reading texts',
        'Multi-syllable and grade-appropriate words are read correctly'
      ),
      A(
        '2.1(c)',
        'Reading aloud grade-level texts',
        '2.0 Comprehend oral and written information',
        '2.1 Read a variety of simple texts appropriately',
        'Read aloud a variety of grade-level texts',
        [
          'i. Practise modelled reading aloud of grade-level passages',
          'ii. Answer pre-reading, while-reading and post-reading questions accurately',
        ],
        19,
        'Modelling, Question and Answer',
        'Various reading texts',
        'A variety of grade-level texts are read aloud'
      ),
      A(
        '3.1(a)',
        'Identifying words with short and long vowels',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Identify words with short and long vowels (e.g., ship/sheep, full/fool, to/too)',
        [
          'i. Distinguish short and long vowel sounds in minimal pairs (e.g., ship/sheep)',
          'ii. Sort and write words according to short and long vowel spellings',
        ],
        18,
        'Read and write, Sort the words',
        'Wallcharts, texts and audio/audiovisual materials with features of spoken language',
        'Words with short and long vowels are identified'
      ),
      A(
        '3.1(b)',
        'Pronouncing words with long vowel sounds',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Pronounce words with long vowel sounds with speed and fluency',
        [
          'i. Identify correct spellings of words containing long vowel sounds',
          'ii. Pronounce words with long vowel sounds clearly with speed and fluency',
        ],
        19,
        'Discussion',
        'Wallcharts, texts and audio/audiovisual materials with features of spoken language',
        'Words with long vowels are pronounced with speed and fluency'
      ),
      A(
        '3.1(c)',
        'Reading phrases and simple sentences with short and long vowels',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Read short phrases and simple sentences with short and long vowels',
        [
          'i. Read short phrases containing short and long vowels using touch and say routines',
          'ii. Read simple sentences with short and long vowels accurately and fluently',
        ],
        19,
        'Instructional routines',
        'Wallcharts, texts and audio/audiovisual materials with features of spoken language',
        'Short phrases and simple sentences with short and long vowels are read correctly'
      ),
    ],
  },
  'STANDARD FOUR': {
    ppw: 7,
    orient: false,
    book: BOOK_ENGLISH,
    activities: [
      A(
        '1.1(a)',
        'Associating words with objects in different contexts',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop vocabulary by relating words with objects in the environment',
        'Associate words with objects found in different contexts (e.g., home, hospital, market, bus station)',
        [
          'i. Identify and name objects found at home, school, hospital, market and bus station',
          'ii. Group vocabulary words according to their respective settings',
        ],
        8,
        'Direct/explicit instruction, Repetition and multiple exposures',
        'Realia, word lists, charts and audio/audiovisual materials with environmental vocabulary',
        'Words are associated with objects found in different contexts'
      ),
      A(
        '1.1(b)',
        'Matching objects with their characteristics',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop vocabulary by relating words with objects in the environment',
        'Match objects with their respective characteristics',
        [
          'i. Describe colour, size, shape and uses of familiar objects',
          'ii. Match object names with their descriptive characteristics in vocabulary games',
        ],
        7,
        'Vocabulary 7-up game',
        'Realia, word lists, charts and audio/audiovisual materials with environmental vocabulary',
        'Words are matched with their respective characteristics'
      ),
      A(
        '1.1(c)',
        'Constructing short sentences with environmental vocabulary',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop vocabulary by relating words with objects in the environment',
        'Construct short sentences using vocabulary referring to objects found in different settings',
        [
          'i. Select vocabulary from the word wall referring to objects in familiar settings',
          'ii. Construct accurate short oral and written sentences using the target vocabulary',
        ],
        7,
        'Word walls',
        'Realia, word lists, charts and audio/audiovisual materials with environmental vocabulary',
        'Short sentences are constructed by using vocabulary referring to objects found in different settings'
      ),
      A(
        '1.2(a)',
        'Talking about quantity (some, many, any, much)',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Talk about quantity using appropriate words (e.g., some, many, any, much)',
        [
          'i. Distinguish countable and uncountable nouns with some, many, any and much',
          'ii. Role-play shopping dialogues using How much and How many accurately',
        ],
        10,
        'Explanation, Role play',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Quantities are expressed using appropriate words'
      ),
      A(
        '1.2(b)',
        'Expressing location with prepositions of place and time',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Express location using appropriate prepositions of place and time (target: in, at, on, under, inside, outside, over, near)',
        [
          'i. Respond to classroom commands using prepositions of place and time',
          'ii. Construct sentences expressing location and time using in, at, on, under, inside, outside, over and near',
        ],
        10,
        'Games, Preposition race',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Location is expressed using appropriate prepositions of place and time'
      ),
      A(
        '1.2(c)',
        'Expressing past events (simple past and past continuous)',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Express past events (target: simple past tense, past continuous tense)',
        [
          'i. Change regular and irregular verbs from present to simple past tense',
          'ii. Construct oral and written sentences about past events using simple past and past continuous tenses',
        ],
        10,
        'Game',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Past events are expressed correctly'
      ),
      A(
        '1.2(d)',
        'Using conjunctions so and because',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Use conjunctions in oral and written contexts (target: so, because)',
        [
          'i. Distinguish cause and result when using because and so',
          'ii. Join simple sentences accurately using so and because orally and in writing',
        ],
        10,
        'Link-Up Game, SLAP-IT Game',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Conjunctions are well used in oral and written contexts'
      ),
      A(
        '2.1(a)',
        'Participating in simple dialogues',
        '2.0 Comprehend oral and written information',
        '2.1 Respond appropriately in a familiar communicative context',
        'Participate in simple dialogues about school, market and home contexts',
        [
          'i. Practise polite expressions and vocabulary for school, market and home conversations',
          'ii. Role-play teacher-pupil, parent-child and buyer-seller dialogues fluently',
          'iii. Compose and perform short dialogues on familiar everyday topics',
        ],
        42,
        'Dialogue, Roleplay',
        'Wallcharts, texts and audio/audiovisual materials with communicative contexts',
        'Simple dialogues are produced on school, market and home contexts'
      ),
      A(
        '2.2(a)',
        'Reading aloud grade-level texts with intonation',
        '2.0 Comprehend oral and written information',
        '2.2 Read appropriately a variety of simple texts',
        'Read aloud grade-level simple texts with appropriate intonation',
        [
          'i. Imitate modelled rising and falling intonation in statements and questions',
          'ii. Perform group Reader\'s Theatre readings with appropriate expression and intonation',
        ],
        15,
        'Demonstration, Reader\'s Theatre',
        'Simple texts with a variety of issues',
        'Grade-level simple texts are read aloud with appropriate intonation'
      ),
      A(
        '2.2(b)',
        'Reading simple texts of different natures fluently',
        '2.0 Comprehend oral and written information',
        '2.2 Read appropriately a variety of simple texts',
        'Read grade-level simple texts of different natures fluently',
        [
          'i. Read stories, notices and informational passages smoothly with appropriate pace',
          'ii. Demonstrate understanding of different types of grade-level simple texts',
        ],
        15,
        'Modelling',
        'Simple texts with a variety of issues',
        'Grade-level simple texts of different natures are read fluently'
      ),
      A(
        '3.1(a)',
        'Pronouncing words with similar sounds (homophones)',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Pronounce words with similar sounds (e.g., see/sea, by/bye/buy, right/write)',
        [
          'i. Listen and repeat homophones (see/sea, by/bye/buy, right/write) accurately',
          'ii. Recite tongue twisters featuring words with similar sounds',
        ],
        12,
        'Listen and Repeat, Tongue twisters',
        'Wallcharts, texts and audio/audiovisual materials with features of spoken language',
        'Words with the same sound are pronounced correctly'
      ),
      A(
        '3.1(b)',
        'Conveying ideas using words with similar sounds',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Convey simple ideas using words with similar sounds',
        [
          'i. Differentiate meanings and spellings of homophones in context',
          'ii. Construct and speak simple sentences using pairs of words with similar sounds',
        ],
        11,
        'Modelling, Discussion',
        'Wallcharts, texts and audio/audiovisual materials with features of spoken language',
        'Simple ideas are conveyed using words with the same sound'
      ),
      A(
        '3.1(c)',
        'Using words with opposite meanings (antonyms)',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Use words with opposite meanings in spoken contexts',
        [
          'i. Match common words with their antonyms using memory games and lists',
          'ii. Compose oral sentences using antonyms appropriately',
        ],
        12,
        'Brainstorming, Matching, Complete the list, Memory games',
        'Wallcharts, texts and audio/audiovisual materials with features of spoken language',
        'Words with opposite meanings are used in spoken contexts'
      ),
      A(
        '3.2(a)',
        'Identifying form and content of wishes and messages',
        '3.0 Communicate effectively in different contexts',
        '3.2 Produce short written messages using appropriate grammar and vocabulary',
        'Identify the form and content of wishes and messages',
        [
          'i. Examine sample greeting cards and short messages to identify salutation, body and closing',
          'ii. Identify key vocabulary used in wishes and short messages',
        ],
        10,
        'Task-based learning',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'The form and content of wishes and messages are identified'
      ),
      A(
        '3.2(b)',
        'Writing wishes and messages to parents, teachers and friends',
        '3.0 Communicate effectively in different contexts',
        '3.2 Produce short written messages using appropriate grammar and vocabulary',
        'Write wishes and messages to parents, teachers and friends',
        [
          'i. Draft short birthday, holiday and goodwill wishes in groups',
          'ii. Write neat, polite personal wishes and messages to parents, teachers and friends',
        ],
        10,
        'Guided writing, Games',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'Wishes and messages are written to parents, teachers and friends correctly'
      ),
      A(
        '3.2(c)',
        'Preparing a schedule of daily routines',
        '3.0 Communicate effectively in different contexts',
        '3.2 Produce short written messages using appropriate grammar and vocabulary',
        'Prepare a schedule of daily routines',
        [
          'i. Match times of the day with everyday home and school activities',
          'ii. Compose a personal daily routine timetable using clear time expressions',
        ],
        10,
        'Match up, Composing',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'Schedules of daily routines are prepared correctly'
      ),
      A(
        '3.3(a)',
        'Writing simple sentences using visual stimuli',
        '3.0 Communicate effectively in different contexts',
        '3.3 Demonstrate basic skills in creative writing',
        'Write simple sentences using visual/audiovisual stimuli (e.g., pictures, charts, diagrams)',
        [
          'i. Rearrange jumbled sentence parts to form meaningful sentences',
          'ii. Observe pictures, charts and diagrams and write descriptive simple sentences',
        ],
        17,
        'Pictures, Mix and fix sentences, What\'s missing?',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Simple sentences are written using visual/audiovisual stimuli'
      ),
      A(
        '3.3(b)',
        'Writing simple guided paragraphs with punctuation',
        '3.0 Communicate effectively in different contexts',
        '3.3 Demonstrate basic skills in creative writing',
        'Write simple guided paragraphs using appropriate conjunctions and punctuation marks (target: and, but, comma, full stop, question marks)',
        [
          'i. Brainstorm ideas on a familiar topic and link sentences logically using and and but',
          'ii. Write and edit a simple guided paragraph using commas, full stops and question marks correctly',
        ],
        18,
        'Brainstorming, Hook-On Sentences',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Simple guided paragraphs are written using appropriate conjunctions and punctuation marks'
      ),
    ],
  },
  'STANDARD FIVE': {
    ppw: 6,
    orient: false,
    book: BOOK_ENGLISH,
    activities: [
      A(
        '1.1(a)',
        'Finding synonyms and antonyms in texts',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop vocabulary by relating words with objects in the environment',
        'Find synonyms and antonyms of targeted words in different texts',
        [
          'i. Distinguish synonyms from antonyms using word pairs and matching cards',
          'ii. Rewrite short sentences by replacing targeted words with appropriate synonyms',
        ],
        8,
        'Matching, Word Pairs Game, Rewriting History',
        'Realia, word lists, charts and audio/audiovisual materials with environmental vocabulary',
        'Synonyms and antonyms of the targeted words are found in different texts'
      ),
      A(
        '1.1(b)',
        'Solving word puzzles from various media',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop vocabulary by relating words with objects in the environment',
        'Solve word puzzles from various media',
        [
          'i. Read clues to solve simple crossword and word-search puzzles collaboratively',
          'ii. Use newly found words from puzzles in simple sentences',
        ],
        7,
        'Modelling, Collaborative',
        'Realia, word lists, charts and audio/audiovisual materials with environmental vocabulary',
        'Word puzzles from various media are solved'
      ),
      A(
        '1.1(c)',
        'Constructing short passages with environmental vocabulary',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop vocabulary by relating words with objects in the environment',
        'Construct short passages using vocabulary referring to objects found in different settings',
        [
          'i. Compose short rhymes or songs featuring vocabulary from different settings',
          'ii. Write short coherent passages incorporating selected environmental vocabulary',
        ],
        7,
        'Sing or rhyme it, Use song/poem to write',
        'Realia, word lists, charts and audio/audiovisual materials with environmental vocabulary',
        'Short passages are constructed using vocabulary referring to objects found in different settings'
      ),
      A(
        '1.2(a)',
        'Comparing things (comparatives and superlatives)',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Compare things based on size, quality and quantity (e.g., big-bigger-biggest, much-more-most)',
        [
          'i. Form regular and irregular comparative and superlative adjectives',
          'ii. Compare real objects by size, quality and quantity orally and in writing',
        ],
        4,
        'Defining concept, Brainstorming, Word chart, Fill in the blanks, Observation',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Things are compared based on size, quality and quantity'
      ),
      A(
        '1.2(b)',
        'Expressing location with prepositions of direction',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Express location using appropriate prepositions of direction (target: towards, between, beside, from, into, onto, through, across)',
        [
          'i. Identify prepositions of direction in descriptive passages and movement games',
          'ii. Construct oral and written sentences using towards, between, beside, from, into, onto, through and across',
        ],
        4,
        'Descriptive passage, Do As I Say Game, The List Challenger',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Location is expressed using appropriate prepositions of direction'
      ),
      A(
        '1.2(c)',
        'Expressing possession with adjectives and pronouns',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Express possession using adjectives and pronouns (target: my, mine, yours, his, her, hers, their, theirs)',
        [
          'i. Distinguish possessive adjectives from possessive pronouns',
          'ii. Practise expressing ownership accurately in drills, songs and written sentences',
        ],
        4,
        'Songs, Games (Stop me drills, Hot-chair)',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Possessions are expressed using adjectives and pronouns'
      ),
      A(
        '1.2(d)',
        'Expressing completed and unfinished actions (perfect tenses)',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Express completed and unfinished actions (structure: present perfect, past perfect tense)',
        [
          'i. Use has/have + past participle to express unfinished or recent actions',
          'ii. Use had + past participle to express actions completed before another past event',
        ],
        4,
        'Dialogue, I know What You Will Say Game',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Completed and unfinished actions are expressed correctly'
      ),
      A(
        '1.2(e)',
        'Using correlative conjunctions (too...to, either...or, neither...nor)',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Use conjunctions in oral and written contexts (target: too...to, either...or, neither...nor)',
        [
          'i. Explain the usage of too...to, either...or and neither...nor in sample sentences',
          'ii. Combine pairs of simple sentences accurately using the target conjunctions',
        ],
        4,
        'Songs, Describing, Discussion',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Conjunctions are used in oral and written contexts'
      ),
      A(
        '1.2(f)',
        'Using active and passive voices',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Use active and passive voices to communicate in different contexts',
        [
          'i. Identify subject, verb and object in active voice sentences',
          'ii. Transform simple sentences from active voice to passive voice to report community events',
        ],
        4,
        'Active Approach, Brainstorming, Construction, Transformation',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Active and passive voices are used appropriately to communicate in different contexts'
      ),
      A(
        '2.1(a)',
        'Following oral instructions to accomplish tasks',
        '2.0 Comprehend oral and written information',
        '2.1 Comprehend information presented orally',
        'Follow oral instructions to accomplish a task (e.g., operating equipment and making objects)',
        [
          'i. Listen carefully to sequenced oral steps for making objects or operating simple devices',
          'ii. Execute step-by-step instructions accurately in hands-on tasks and clue games',
        ],
        6,
        'Demonstration, Building Blocks, Scavenger Hunt Game',
        'Realia, audio/audiovisual materials, special pencils, stickers, texts with various information',
        'Oral instructions are followed to accomplish tasks'
      ),
      A(
        '2.1(b)',
        'Listening to myths, fairy tales and fables',
        '2.0 Comprehend oral and written information',
        '2.1 Comprehend information presented orally',
        'Listen to grade-appropriate myths, fairy tales and fables presented through audio/audiovisual channels and respond accordingly',
        [
          'i. Listen to and discuss characters, events and lessons from myths, fairy tales and fables',
          'ii. Dramatise key scenes from stories heard in manageable groups',
        ],
        6,
        'Brainstorming, Storytelling, Dramatising',
        'Realia, audio/audiovisual materials, special pencils, stickers, texts with various information',
        'Grade-appropriate myths, fairy tales, and fables are listened to and understood well'
      ),
      A(
        '2.1(c)',
        'Identifying major and minor ideas in a story',
        '2.0 Comprehend oral and written information',
        '2.1 Comprehend information presented orally',
        'Identify major and minor ideas in a story',
        [
          'i. Distinguish central ideas from supporting details in oral stories',
          'ii. List and justify major and minor facts in team comprehension games',
        ],
        6,
        'Play a Game',
        'Realia, audio/audiovisual materials, special pencils, stickers, texts with various information',
        'Major and minor ideas are identified from a story'
      ),
      A(
        '2.1(d)',
        'Summarising issues found in oral texts',
        '2.0 Comprehend oral and written information',
        '2.1 Comprehend information presented orally',
        'Summarise issues found in the texts heard',
        [
          'i. Note main points while listening to short oral passages',
          'ii. Connect central ideas to present a concise oral or written summary',
        ],
        6,
        'Summarisation',
        'Realia, audio/audiovisual materials, special pencils, stickers, texts with various information',
        'Issues found in the text heard are summarised'
      ),
      A(
        '2.1(e)',
        'Retelling oral texts',
        '2.0 Comprehend oral and written information',
        '2.1 Comprehend information presented orally',
        'Retell oral texts',
        [
          'i. Sequence events from an oral text using picture cards or props',
          'ii. Retell short stories coherently in own words',
        ],
        6,
        'Modelling, Using pictures/props to retell, Sequence retelling',
        'Realia, audio/audiovisual materials, special pencils, stickers, texts with various information',
        'Oral texts are retold correctly'
      ),
      A(
        '2.2(a)',
        'Identifying basic components and contents of texts',
        '2.0 Comprehend oral and written information',
        '2.2 Construct meaning from simple texts',
        'Read grade-appropriate texts to identify their basic components and contents',
        [
          'i. Identify title, paragraphs, characters and key information in grade-appropriate texts',
          'ii. Answer comprehension questions and complete sentences based on texts read',
        ],
        8,
        'Sentence completion, Discussion',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Grade-appropriate texts are read properly and their basic components and contents are identified correctly'
      ),
      A(
        '2.2(b)',
        'Deducing the general meaning of a text',
        '2.0 Comprehend oral and written information',
        '2.2 Construct meaning from simple texts',
        'Deduce the general meaning of a text',
        [
          'i. Read a paragraph and predict upcoming events using contextual clues',
          'ii. State the overarching message or theme of a short text',
        ],
        7,
        'Prediction',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'General meaning is deduced from a text'
      ),
      A(
        '2.2(c)',
        'Summarising issues found in texts read',
        '2.0 Comprehend oral and written information',
        '2.2 Construct meaning from simple texts',
        'Summarise issues found in the texts read',
        [
          'i. Use Who, What, When, Where and Why questions to extract essential details',
          'ii. Write brief, accurate summaries of issues read in simple texts',
        ],
        7,
        'Direct explanation, Modelling, Using Wh-Questions',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Issues are summarized from the texts read'
      ),
      A(
        '2.3(a)',
        'Identifying main points in conversations',
        '2.0 Comprehend oral and written information',
        '2.3 Respond appropriately in a familiar communicative context',
        'Identify main points in conversations',
        [
          'i. Listen to or read everyday conversations and identify key points discussed',
          'ii. Respond to open-ended questions explaining ideas raised in conversations',
        ],
        12,
        'Open-ended questions',
        'Wall charts, texts and audio/audiovisual materials with communicative contexts',
        'Main points are identified in conversations'
      ),
      A(
        '2.3(b)',
        'Responding to compliments, apologies, wishes and sympathy',
        '2.0 Comprehend oral and written information',
        '2.3 Respond appropriately in a familiar communicative context',
        'Respond to compliments, apologies, wishes and sympathy messages',
        [
          'i. Identify polite expressions for giving and responding to compliments, apologies, wishes and sympathy',
          'ii. Role-play real-life situations requiring polite social responses',
        ],
        12,
        'Explanation, Brainstorming, Roleplay',
        'Wall charts, texts and audio/audiovisual materials with communicative contexts',
        'Compliments, apologies, wishes and sympathy messages are responded to appropriately'
      ),
      A(
        '2.4(a)',
        'Reading aloud grade-level texts with correct rhythm',
        '2.0 Comprehend oral and written information',
        '2.4 Read appropriately a variety of simple texts',
        'Read aloud grade-level simple texts with the correct rhythm',
        [
          'i. Use K-W-L strategy to explore simple texts before and after reading',
          'ii. Read grade-level passages aloud observing stress, pauses and natural rhythm',
        ],
        12,
        'Discussion, K-W-L',
        'Simple texts with a variety of issues',
        'Grade-level simple texts are read aloud with the correct rhythm'
      ),
      A(
        '2.4(b)',
        'Reading grade-level prose and poetry accurately',
        '2.0 Comprehend oral and written information',
        '2.4 Read appropriately a variety of simple texts',
        'Reading grade-level prose and poetry with accuracy and appropriate speed',
        [
          'i. Sequence mixed verses of a simple poem and recite it with proper rhythm',
          'ii. Read grade-level prose and poetry passages with accuracy and appropriate speed',
        ],
        12,
        'Ordering, Watch Poetry Videos, Plant a poetree',
        'Simple texts with a variety of issues',
        'Grade-level prose and poetry are read with accuracy and appropriate speed'
      ),
      A(
        '3.1(a)',
        'Connected speech: linking words',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Practise connected speech by linking words (e.g. they\'ll, won\'t, there\'s)',
        [
          'i. Pronounce common contractions and linked word boundaries naturally',
          'ii. Practise catenation, intrusion and assimilation through tongue twisters and audio clips',
        ],
        12,
        'Tongue Twisters, Catenation or linking, Intrusion, Assimilation, Using podcasts',
        'Wallcharts, texts and audio/audiovisual materials with features of spoken language',
        'Words are linked in connected speech'
      ),
      A(
        '3.1(b)',
        'Connected speech: deleting sounds (elision)',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Practise connected speech by deleting some sounds (e.g. next door, most common, used to)',
        [
          'i. Recognise elision in natural spoken English phrases',
          'ii. Practise smooth spoken utterances applying natural sound elision',
        ],
        11,
        'Elision',
        'Wallcharts, texts and audio/audiovisual materials with features of spoken language',
        'Utterances are produced in connected speech by deleting some sounds'
      ),
      A(
        '3.1(c)',
        'Using question tags',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Use question tags',
        [
          'i. Form positive and negative question tags matching statement tenses',
          'ii. Ask and respond to question tags accurately in group card games',
        ],
        11,
        'How much can you remember game',
        'Wallcharts, texts and audio/audiovisual materials with features of spoken language',
        'Question tags are used correctly'
      ),
      A(
        '3.2(a)',
        'Making true or false statements about objects and ideas',
        '3.0 Communicate effectively in different contexts',
        '3.2 Produce short and basic oral messages with a logical structure and intelligible pronunciation',
        'Make statements about objects and ideas that can be judged as true or false',
        [
          'i. Describe familiar objects and facts using clear declarative statements',
          'ii. Formulate and evaluate true or false oral statements in pairs and groups',
        ],
        5,
        'Brainstorming, Describing objects',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'Statements about objects and ideas that can be judged true or false are made'
      ),
      A(
        '3.2(b)',
        'Presenting simple speeches about self and family',
        '3.0 Communicate effectively in different contexts',
        '3.2 Produce short and basic oral messages with a logical structure and intelligible pronunciation',
        'Present simple speeches about self and family members on familiar topics (e.g. my pet, my brother, birthday party, wedding)',
        [
          'i. Organise brief speech notes describing self, family photos and familiar events',
          'ii. Deliver a short, well-structured oral speech with clear pronunciation',
        ],
        5,
        'Modelling or demonstration, Family Photos',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'Simple speeches about self and family members are presented'
      ),
      A(
        '3.3(a)',
        'Form and content of appreciation, thanks and apology notes',
        '3.0 Communicate effectively in different contexts',
        '3.3 Produce short written messages using appropriate grammar and vocabulary',
        'Identify the form and content of appreciation, thanks and apology notes',
        [
          'i. Distinguish vocabulary and structure of appreciation, thanks and apology notes',
          'ii. Dramatise short scripts showing appreciation, gratitude and sincere apologies',
        ],
        10,
        'Explanation, Dramatising',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'The form and content of appreciation, thanks and apology notes are identified'
      ),
      A(
        '3.3(b)',
        'Writing appreciation, thanks and apology notes',
        '3.0 Communicate effectively in different contexts',
        '3.3 Produce short written messages using appropriate grammar and vocabulary',
        'Write appreciation, thanks and apology notes to teachers, friends and parents',
        [
          'i. Practise polite expressions and magic words in paired dialogues and poems',
          'ii. Write well-formatted appreciation, thank-you and apology notes to parents, teachers and friends',
        ],
        10,
        'Brainstorming, Dialogue, Recite a poem',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'Appreciation, thanks and apology notes are written to teachers, friends and parents'
      ),
      A(
        '3.4(a)',
        'Creating a journal to record inspiring things',
        '3.0 Communicate effectively in different contexts',
        '3.4 Demonstrate basic skills in creative writing',
        'Create a journal to record inspiring things (at home, at school, from TV and radio programmes, etc.)',
        [
          'i. Write personalised journal entries introducing self and recording daily reflections',
          'ii. Record inspiring ideas from stories, school life and media programmes in a journal',
        ],
        5,
        'Personalised journal entry, Reflective learning, Character writing, Happiness diary, Vocabulary stories',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'A journal is created to record inspiring things'
      ),
      A(
        '3.4(b)',
        'Devising a poem topic from journal ideas',
        '3.0 Communicate effectively in different contexts',
        '3.4 Demonstrate basic skills in creative writing',
        'Devise a topic for a poem from the ideas recorded in a journal',
        [
          'i. Review recorded journal entries to select inspiring themes',
          'ii. Formulate concise, creative titles and topics for poems',
        ],
        4,
        'Gallery Walk',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'A topic for a poem is developed from ideas recorded in a journal'
      ),
      A(
        '3.4(c)',
        'Using figures of speech to write a four-line stanza',
        '3.0 Communicate effectively in different contexts',
        '3.4 Demonstrate basic skills in creative writing',
        'Use basic figures of speech (simile, metaphor, personification) to write a four-line stanza',
        [
          'i. Identify and distinguish similes, metaphors and personification in sample lines',
          'ii. Compose a four-line stanza using basic figures of speech',
        ],
        5,
        'Explanation, Paper Bag Poetry Activity, Collaborative Poetry',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Basic figures of speech are used correctly to write a four-line stanza'
      ),
    ],
  },
  'STANDARD SIX': {
    ppw: 6,
    orient: false,
    book: BOOK_ENGLISH,
    activities: [
      A(
        '1.1(a)',
        'Composing dialogues using setting-based vocabulary',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop vocabulary by relating words with objects in the environment',
        'Compose a dialogue using vocabulary referring to objects found in different settings',
        [
          'i. Brainstorm vocabulary referring to objects in varied community settings',
          'ii. Compose and act out dialogues incorporating target setting vocabulary',
        ],
        10,
        'Brainstorming, Dialogue, Composing, Acting',
        'Realia, word lists, charts and audio/audiovisual materials with environmental vocabulary',
        'Dialogue is composed using vocabulary referring to objects found in different settings'
      ),
      A(
        '1.1(b)',
        'Composing stories using setting-based vocabulary',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.1 Develop vocabulary by relating words with objects in the environment',
        'Compose a story using vocabulary referring to objects found in different settings',
        [
          'i. Identify target setting words in sample stories and guided outlines',
          'ii. Write a coherent short story using specified vocabulary accurately',
        ],
        10,
        'Finding a target word, Guided composition, Composing',
        'Realia, word lists, charts and audio/audiovisual materials with environmental vocabulary',
        'A story is composed using vocabulary referring to objects found in different settings'
      ),
      A(
        '1.2(a)',
        'Expressing nationalities with adjectives',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Express nationalities using appropriate adjectives (e.g. Tanzanian, Japanese, Norwegian)',
        [
          'i. Match countries with their nationality adjectives (e.g., Tanzania-Tanzanian, Japan-Japanese)',
          'ii. Role-play introductions expressing nationalities orally and in writing',
        ],
        5,
        'Brainstorming, Spot the word, Dialogue, Role play, Self-introduction',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Nationalities are expressed using appropriate adjectives'
      ),
      A(
        '1.2(b)',
        'Using relative pronouns (who, whose, whom)',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Use relative pronouns in appropriate contexts (e.g., who, whose, whom)',
        [
          'i. Identify who, whose and whom in reading passages and explain their functions',
          'ii. Construct sentences and tell short stories using relative pronouns accurately',
        ],
        5,
        'Reading, Sentence construction, Storytelling',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Relative pronouns are used in appropriate contexts'
      ),
      A(
        '1.2(c)',
        'Expressing future actions (will, shall, going to)',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Express future actions (structure: will, shall, going to)',
        [
          'i. Distinguish uses of will, shall and going to for future plans and predictions',
          'ii. Construct oral and written sentences expressing future activities accurately',
        ],
        5,
        'Brainstorming, Description, Sentence construction',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Future actions are expressed correctly'
      ),
      A(
        '1.2(d)',
        'Using conjunctions (yet, despite, in spite of, so...that)',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Use conjunctions in oral and written contexts (target: yet, despite, in spite of, so...that)',
        [
          'i. Spot yet, despite, in spite of and so...that in sample passages and dialogues',
          'ii. Reconstruct and write oral/written sentences using the target conjunctions',
        ],
        5,
        'Finding target grammar, Sentence re-construction, Sentence construction',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Conjunctions are used in oral and written contexts'
      ),
      A(
        '1.2(e)',
        'Expressing concession (although, though)',
        '1.0 Demonstrate mastery of basic English language skills',
        '1.2 Use appropriate grammar and vocabulary both orally and in writing',
        'Express concession (target: although, though)',
        [
          'i. Identify although and though expressing contrast in passages',
          'ii. Construct sentences expressing concession accurately in grammar challenges',
        ],
        4,
        'Finding target grammar, Sentence re-construction, Grammar Challenge',
        'Charts, texts and audio/audiovisual materials with grammar and vocabulary',
        'Concessions are expressed correctly'
      ),
      A(
        '2.1(a)',
        'Reporting information heard from a speech',
        '2.0 Comprehend oral and written information',
        '2.1 Comprehend information presented orally',
        'Report information heard from a speech',
        [
          'i. Listen attentively to a short speech and identify its main ideas',
          'ii. Summarise and report the key points heard from the speech orally',
        ],
        6,
        'Presentation, Summary',
        'Realia, audio/audiovisual materials, special pencils, stickers, texts with various information',
        'Information heard from a speech is reported correctly'
      ),
      A(
        '2.1(b)',
        'Participating in dialogues on topical issues',
        '2.0 Comprehend oral and written information',
        '2.1 Comprehend information presented orally',
        'Participate in dialogues on grade appropriate topical issues',
        [
          'i. Read and understand dialogues on grade-appropriate topical issues',
          'ii. Act out topical dialogues with clear delivery and appropriate responses',
        ],
        6,
        'Dialogue',
        'Realia, audio/audiovisual materials, special pencils, stickers, texts with various information',
        'Dialogues are made on grade-appropriate topical issues'
      ),
      A(
        '2.1(c)',
        'Engaging in oral discussions on topical issues',
        '2.0 Comprehend oral and written information',
        '2.1 Comprehend information presented orally',
        'Engage in oral discussions on topical issues (e.g. environment, gender, corruption)',
        [
          'i. Brainstorm vocabulary and viewpoints on environment, gender and anti-corruption',
          'ii. Participate in chain discussions and team debates expressing ideas clearly',
        ],
        6,
        'Brainstorming, Debate, Chain discussion',
        'Realia, audio/audiovisual materials, special pencils, stickers, texts with various information',
        'Topical issues are discussed orally'
      ),
      A(
        '2.2(a)',
        'Interpreting figurative and idiomatic language',
        '2.0 Comprehend oral and written information',
        '2.2 Construct meaning from simple texts',
        'Interpret figurative and idiomatic language from a text (e.g. idioms, riddles, proverbs)',
        [
          'i. Identify idioms, riddles and proverbs in passages and dialogues',
          'ii. Explain their meanings and use them in newly constructed sentences',
        ],
        7,
        'Finding target words, Sentence re-construction, Questions and answers',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Figurative and idiomatic language is properly interpreted from a text'
      ),
      A(
        '2.2(b)',
        'Inferring meaning from a text',
        '2.0 Comprehend oral and written information',
        '2.2 Construct meaning from simple texts',
        'Infer meaning from a text',
        [
          'i. Use think-aloud strategies and prior knowledge to interpret implied ideas',
          'ii. Answer inferential comprehension questions supporting answers with text clues',
        ],
        6,
        'Think aloud, Brainstorming',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Meaning is inferred from a text meaningfully'
      ),
      A(
        '2.2(c)',
        'Relating text content to real life',
        '2.0 Comprehend oral and written information',
        '2.2 Construct meaning from simple texts',
        'Relate the content of a text with real life',
        [
          'i. Read age-appropriate passages and identify key themes and lessons',
          'ii. Connect events and lessons in the text to personal and community experiences',
        ],
        7,
        'Brainstorming, Reading, Questions and answers',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'The content of a text is related to real life'
      ),
      A(
        '2.3(a)',
        'Giving logical conclusions to conversations',
        '2.0 Comprehend oral and written information',
        '2.3 Respond appropriately in a familiar communicative context',
        'Give an appropriate and logical conclusion to a conversation',
        [
          'i. Identify concluding statements in dialogues on road safety, corruption, gender and pollution',
          'ii. Prepare conversations and provide logical, polite conclusions',
        ],
        7,
        'Spot the conclusion, Dialogue, Conversation',
        'Wallcharts, texts and audio/audiovisual materials with communicative contexts',
        'The conclusion to conversation is given appropriately and logically'
      ),
      A(
        '2.3(b)',
        'Debating on topical issues',
        '2.0 Comprehend oral and written information',
        '2.3 Respond appropriately in a familiar communicative context',
        'Debate on topical issues (e.g. gender, entrepreneurship, corruption, education)',
        [
          'i. Prepare supporting points for or against a motion on topical issues',
          'ii. Conduct structured team debates observing turn-taking and respectful rebuttal',
        ],
        7,
        'Debate',
        'Wallcharts, texts and audio/audiovisual materials with communicative contexts',
        'Topical issues are debated'
      ),
      A(
        '2.3(c)',
        'Giving appropriate responses to riddles',
        '2.0 Comprehend oral and written information',
        '2.3 Respond appropriately in a familiar communicative context',
        'Give appropriate responses to riddles',
        [
          'i. Identify structure and clues used in English riddles',
          'ii. Solve and respond to riddles accurately in team riddle games',
        ],
        6,
        'Brainstorming, Riddle list, Riddle game, Code break',
        'Wallcharts, texts and audio/audiovisual materials with communicative contexts',
        'Appropriate responses are made to riddles'
      ),
      A(
        '3.1(a)',
        'Expressing feelings using intonation patterns',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Express feelings using appropriate intonation patterns (e.g., surprise, shock, happiness, sadness)',
        [
          'i. Identify words and expressions conveying surprise, shock, happiness and sadness',
          'ii. Role-play spoken expressions using appropriate pitch and intonation patterns',
        ],
        10,
        'Spot it, Description, Role play',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Feelings are expressed using appropriate intonation patterns'
      ),
      A(
        '3.1(b)',
        'Using backchannels in conversations',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Use appropriate backchannels in conversations (e.g. so, well, right, uh-huh, wow, yeah, really)',
        [
          'i. Recognise conversational backchannels showing active listening in dialogues',
          'ii. Practise natural conversations (e.g. bookings and reservations) using appropriate backchannels',
        ],
        10,
        'Dialogue, Conversation',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Backchannels are used in conversations'
      ),
      A(
        '3.1(c)',
        'Reporting messages received orally',
        '3.0 Communicate effectively in different contexts',
        '3.1 Demonstrate knowledge of the basic features of spoken language',
        'Report messages received orally (virtually and face to face)',
        [
          'i. Relay short oral messages accurately through whispering/telephone exercises',
          'ii. Deliver clear oral announcements and report spoken messages accurately',
        ],
        10,
        'Whispering/Telephone exercise, Announcement',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'Messages received orally are reported correctly'
      ),
      A(
        '3.2(a)',
        'Engaging in discussions and defending arguments',
        '3.0 Communicate effectively in different contexts',
        '3.2 Produce short and basic oral messages with a logical structure and intelligible pronunciation',
        'Engage in discussions on a variety of topical issues and defend arguments',
        [
          'i. Research and organise logical points on a selected topical issue',
          'ii. Present arguments clearly in roundtable discussions',
          'iii. Defend viewpoints respectfully with supporting reasons',
        ],
        20,
        'Modelling, Brainstorming, Discussion, Library search, Round table, Discussion Leader',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'Discussions and defences are made on a variety of topical issues'
      ),
      A(
        '3.3(a)',
        'Developing note-taking skills from oral presentations',
        '3.0 Communicate effectively in different contexts',
        '3.3 Produce short written messages using appropriate grammar and vocabulary',
        'Develop skills for taking notes from oral presentations',
        [
          'i. Identify key techniques for note-taking (keywords, headings, abbreviations, bullet points)',
          'ii. Practise spotting key information while listening to short audio/audiovisual clips',
        ],
        14,
        'Modelling, Discussion',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'Skills for taking notes from oral presentations are developed'
      ),
      A(
        '3.3(b)',
        'Taking notes from oral presentations',
        '3.0 Communicate effectively in different contexts',
        '3.3 Produce short written messages using appropriate grammar and vocabulary',
        'Taking notes from various oral presentations (e.g. speech, lecture, discussion and audio/audiovisual materials)',
        [
          'i. Listen to speeches, discussions and audio clips and jot down main ideas and supporting details',
          'ii. Organise and review taken notes for clarity and accuracy',
        ],
        14,
        'Note taking',
        'Realia, word lists, charts, calendars, cards and audio/audiovisual materials with appropriate vocabulary',
        'Notes are taken from various oral presentations'
      ),
      A(
        '3.4(a)',
        'Developing a plan for a story (setting and plot)',
        '3.0 Communicate effectively in different contexts',
        '3.4 Demonstrate basic skills in creative writing',
        'Develop a plan for a story (target: setting & plot)',
        [
          'i. Brainstorm creative story settings, characters and central conflicts',
          'ii. Map out the beginning, middle, climax and ending of a story using a story map',
          'iii. Present and refine a structured story plan ready for drafting',
        ],
        30,
        'Brainstorming, Discussion, Story map',
        'Picture, charts, diagrams and simple texts with a variety of issues',
        'A plan for a story is developed correctly'
      ),
    ],
  },
};
