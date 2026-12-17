import type { TieAtomicActivity, TieFormKey, TieFormSyllabus } from './tieSchemeSyllabi2027';

const A = (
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
): TieAtomicActivity => ({
  code,
  title,
  mainComp,
  specComp,
  mainAct,
  specActs,
  periods,
  methods,
  resources,
  assessment,
});

const KISWAHILI_PRIMARY_BOOK =
  'Wizara ya Elimu, Sayansi na Teknolojia (2023). Muhtasari wa Somo la Kiswahili Elimu ya Msingi Darasa la III - VI. Taasisi ya Elimu Tanzania.';

export const PRIMARY_KISWAHILI_SYLLABI: Partial<Record<TieFormKey, TieFormSyllabus>> = {
  'STANDARD THREE': {
    ppw: 5,
    orient: false,
    book: KISWAHILI_PRIMARY_BOOK,
    activities: [
      A(
        '1.1(a)',
        'Kutamka Sauti za Herufi Mwambatano (ngw, ndw, njw, mbw, nzw)',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kutambua matamshi ya sauti mbalimbali katika silabi, maneno, sentensi na habari',
        '(a) Kutamka sauti za herufi mwambatano ngw, ndw, njw, mbw na nzw',
        [
          'i. Kubaini na kusikiliza matamshi sahihi ya sauti za herufi mwambatano ngw, ndw, njw, mbw na nzw kwa kutumia kadi na video',
          'ii. Kutamka kwa sauti herufi mwambatano ngw, ndw, njw, mbw na nzw katika vikundi na mmoja mmoja',
          'iii. Kucheza michezo ya kadi za herufi ili kutofautisha sauti mwambatano ngw, ndw, njw, mbw na nzw',
        ],
        11,
        'Oneshombinu, Maswali na majibu, Uchambuzi wa matini, Mchezo',
        'Kadi za herufi mwambatano, matini zenye vifungu vya habari vyenye sauti za herufi mwambatano ngw, ndw, njw, mbw na nzw, manila, kalamu rashasha, chatipindu, video na tableti',
        'Sauti za herufi mwambatano ngw, ndw, njw, mbw na nzw zimetamkwa kwa usahihi'
      ),
      A(
        '1.1(b)',
        'Kutamka Sauti Mwambatano katika Silabi, Maneno, Sentensi na Habari',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kutambua matamshi ya sauti mbalimbali katika silabi, maneno, sentensi na habari',
        '(b) Kutamka sauti mwambatano katika silabi, maneno, sentensi na habari',
        [
          'i. Kuunda na kutamka silabi na maneno yenye sauti mwambatano ngw, ndw, njw, mbw na nzw',
          'ii. Kutamka sentensi na vitanza ndimi vyenye sauti mwambatano kwa ufasaha',
          'iii. Kusoma na kutamka vifungu vifupi vya habari vyenye sauti mwambatano kupitia igizodhima',
        ],
        10,
        'Igizodhima, Kitanza ndimi',
        'Kadi za herufi mwambatano, matini zenye vifungu vya habari vyenye sauti za herufi mwambatano ngw, ndw, njw, mbw na nzw, manila, kalamu rashasha, chatipindu, video na tableti',
        'Sauti za herufi mwambatano katika silabi, maneno, sentensi na habari zimetamkwa kwa usahihi'
      ),
      A(
        '1.2(a)',
        'Kutumia Msamiati wa Maisha ya Kila Siku katika Mazungumzo',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(a) Kutumia msamiati unaohusiana na maisha ya kila siku katika kuanzisha na kuendeleza mazungumzo kwa kujiamini katika miktadha mbalimbali',
        [
          'i. Kubaini msamiati unaohusiana na maisha ya kila siku nyumbani, shuleni na sokoni kwa kutumia picha na vitu halisi',
          'ii. Kuanzisha na kuendeleza mazungumzo kwa kujiamini kupitia igizodhima na mchezo wa maneno',
        ],
        4,
        'Igizodhima, Mchezo wa maneno',
        'Picha, michoro, vitu halisi, sidii, kinasasauti na kompyuta',
        'Msamiati unaohusiana na maisha ya kila siku umetumika katika kuanzisha na kuendeleza mazungumzo katika miktadha mbalimbali kwa kujiamini'
      ),
      A(
        '1.2(b)',
        'Kubaini Maneno yenye Maana Sawa na Kinyume katika Mazungumzo',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(b) Kubaini maneno yenye maana sawa na kinyume katika mazungumzo',
        [
          'i. Kusikiliza hadithi fupi na kubaini maneno yenye maana sawa (visawe) na yenye maana kinyume',
          'ii. Kutumia visawe na vinyume katika mazungumzo ya jozi na shughuli za ziara fupi',
        ],
        4,
        'Hadithi, Ziara',
        'Picha, michoro, vitu halisi, sidii, kinasasauti na kompyuta',
        'Maneno yenye maana sawa na kinyume yamebainishwa kwa usahihi katika mazungumzo'
      ),
      A(
        '1.2(c)',
        'Kuelezea Vitu Vilivyomo kwenye Mazingira katika Umoja na Wingi',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(c) Kuelezea vitu vilivyomo kwenye mazingira katika umoja na wingi',
        [
          'i. Kuchunguza vitu halisi na picha za mazingira na kuvitaja katika umoja na wingi',
          'ii. Kuelezea vitu vilivyomo darasani na nje ya darasa kwa kutumia sentensi sahihi za umoja na wingi',
        ],
        4,
        'Uchunguzi, Oneshombinu',
        'Picha, michoro, vitu halisi, sidii, kinasasauti na kompyuta',
        'Vitu vilivyomo kwenye mazingira vimeelezewa kwa usahihi katika umoja na wingi'
      ),
      A(
        '1.2(d)',
        'Kuuliza na Kujibu Maswali kwa Ufasaha',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(d) Kuuliza na kujibu maswali',
        [
          'i. Kutumia maneno ya kuulizia maswali (nani, nini, wapi, lini, kwa nini) katika mazungumzo',
          'ii. Kuuliza na kujibu maswali kwa zamu na ufasaha kupitia majadiliano na mbinu ya mkufu',
        ],
        3,
        'Majadiliano, Mkufu',
        'Picha, michoro, vitu halisi, sidii, kinasasauti na kompyuta',
        'Maswali yameulizwa na kujibiwa kwa ufasaha'
      ),
      A(
        '1.2(e)',
        'Kubadili Kiimbo Kulingana na Hisia au Muktadha',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(e) Kubadili kiimbo kulingana na hisia au muktadha wa mazungumzo',
        [
          'i. Kusikiliza masimulizi yaliyorekodiwa na kutambua mabadiliko ya kiimbo katika furaha, huzuni, mshangao na swali',
          'ii. Kusimulia matukio mafupi kwa kubadili kiimbo kulingana na hisia na muktadha wa mazungumzo',
        ],
        3,
        'Masimulizi',
        'Picha, michoro, vitu halisi, sidii, kinasasauti na kompyuta',
        'Kiimbo kimebadilishwa kulingana na hisia au muktadha wa mazungumzo kwa usahihi'
      ),
      A(
        '1.2(f)',
        'Kuanzisha na Kumalizia Vitendawili, Methali na Nahau',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(f) Kuanzisha na kumalizia vitendawili, methali na nahau katika mazungumzo',
        [
          'i. Kuanzisha na kutegua vitendawili sahili pamoja na kumalizia methali zinazojulikana',
          'ii. Kutumia methali na nahau fupi kwa usahihi katika michezo ya mazungumzo darasani',
        ],
        4,
        'Uchunguzi, Mchezo',
        'Picha, michoro, vitu halisi, sidii, kinasasauti na kompyuta',
        'Vitendawili, methali na nahau vimeanzishwa na kumaliziwa kwa usahihi katika mazungumzo'
      ),
      A(
        '1.3(a)',
        'Kuandika Kifungu cha Habari kwa Alama za Uakifishaji',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.3 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(a) Kuandika kifungu cha habari kwa kutumia alama za uakifishaji: nukta (.), mshangao (!), kiulizo (?) na mkato (,)',
        [
          'i. Kutambua matumizi sahihi ya alama za uakifishaji: nukta (.), mshangao (!), kiulizo (?) na mkato (,) kwa kutumia kadi',
          'ii. Kuandika sentensi na kifungu kifupi cha habari kwa kuweka alama za uakifishaji kwa usahihi',
        ],
        6,
        'Imla',
        'Kompyuta, tableti, kadi za alama za uakifishaji, picha, kifungu cha habari na vitu halisi',
        'Kifungu cha habari kimeandikwa kwa kutumia alama za uakifishaji kwa usahihi: nukta (.), mshangao (!), kiulizo (?) na mkato (,)'
      ),
      A(
        '1.3(b)',
        'Kuandika Kifungu cha Habari kwa Viunganishi vya Ushikamani',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.3 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(b) Kuandika kifungu cha habari kwa kutumia viunganishi vya ushikamani',
        [
          'i. Kubaini viunganishi vya ushikamani (na, lakini, kwa sababu, pia, kisha) katika kifungu cha habari',
          'ii. Kuandika kifungu kifupi cha habari kinachounganisha mawazo kwa kutumia viunganishi vya ushikamani',
        ],
        5,
        'Majadiliano',
        'Kompyuta, tableti, kadi za alama za uakifishaji, picha, kifungu cha habari na vitu halisi',
        'Kifungu cha habari kimeandikwa kwa kutumia viunganishi vya ushikamani'
      ),
      A(
        '1.3(c)',
        'Kutumia Alama za Uakifishaji wakati wa Kuandika Imla',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.3 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(c) Kutumia alama za uakifishaji kwa usahihi wakati wa kuandika imla',
        [
          'i. Kusikiliza sentensi na vifungu vifupi vinavyosomwa na kutambua mahali pa kuweka alama za uakifishaji',
          'ii. Kuandika imla fupi kwa tahajia sahihi na alama za uakifishaji kisha kujisahihisha kwa vikundi',
        ],
        6,
        'Majadiliano, Masimulizi',
        'Kompyuta, tableti, kadi za alama za uakifishaji, picha, kifungu cha habari na vitu halisi',
        'Alama za uakifishaji zimetumika kwa usahihi wakati wa kuandika imla'
      ),
      A(
        '1.3(d)',
        'Kutumia Vihusishi vya Mahali katika Uandishi',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.3 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(d) Kutumia vihusishi (nyuma ya, mbele ya, juu ya, kando ya, chini ya, katikati ya na pembeni ya) katika uandishi',
        [
          'i. Kuonesha nafasi ya vitu halisi darasani kwa kutumia vihusishi nyuma ya, mbele ya, juu ya, kando ya, chini ya, katikati ya na pembeni ya',
          'ii. Kuandika sentensi na kifungu kifupi kinachotumia vihusishi vya mahali kwa usahihi',
        ],
        5,
        'Oneshombinu',
        'Kompyuta, tableti, kadi za alama za uakifishaji, picha, kifungu cha habari na vitu halisi',
        'Vihusishi (nyuma ya, mbele ya, juu ya, kando ya, chini ya, katikati ya na pembeni ya) vimetumika katika uandishi kwa usahihi'
      ),
      A(
        '2.1(a)',
        'Kusikiliza Mazungumzo kwa Kuzingatia Mambo ya Msingi',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(a) Kusikiliza mazungumzo kwa kuzingatia mambo ya msingi katika miktadha mbalimbali',
        [
          'i. Kusikiliza mazungumzo mafupi kutoka redioni au kinasasauti kwa umakini',
          'ii. Kutaja wahusika, mahali na mambo ya msingi yaliyojitokeza katika mazungumzo aliyoyasikiliza',
        ],
        6,
        'Masimulizi',
        'Sidii, kompyuta, redio, tableti na kamusi',
        'Mazungumzo kwa kuzingatia mambo ya msingi katika miktadha mbalimbali yamesikilizwa'
      ),
      A(
        '2.1(b)',
        'Kutumia Maneno Aliyoyasikia katika Miktadha Mingine',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(b) Kutumia maneno aliyoyasikia katika miktadha mingine ya mazungumzo',
        [
          'i. Kubaini msamiati mpya kutoka katika mazungumzo aliyoyasikiliza darasani',
          'ii. Kutunga na kutamka sentensi mpya kwa kutumia maneno aliyoyasikia katika miktadha mingine',
        ],
        5,
        'Oneshombinu',
        'Sidii, kompyuta, redio, tableti na kamusi',
        'Maneno aliyoyasikia katika miktadha mingine ya mazungumzo yametumika kwa usahihi'
      ),
      A(
        '2.1(c)',
        'Kutumia Kamusi Kupata Maana ya Msamiati Mpya',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(c) Kutumia kamusi kupata maana ya msamiati mpya uliojitokeza katika matini fupi sahili',
        [
          'i. Kujifunza mpangilio wa alfabeti katika kamusi ili kutafuta maneno kwa urahisi',
          'ii. Kutumia kamusi kutafuta maana ya msamiati mpya uliojitokeza katika hadithi na matini fupi sahili',
        ],
        6,
        'Hadithi, Kazimradi',
        'Sidii, kompyuta, redio, tableti na kamusi',
        'Kamusi imetumika kupata maana ya msamiati mpya uliojitokeza katika matini fupi sahili'
      ),
      A(
        '2.1(d)',
        'Kujibu Maswali Yanayotokana na Matini',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(d) Kujibu kwa usahihi maswali yanayotokana na matini',
        [
          'i. Kusikiliza matini fupi kupitia midia na kujadili ujumbe wake katika vikundi',
          'ii. Kujibu maswali ya mdomo na ya kuandika yanayotokana na matini kwa usahihi',
        ],
        5,
        'Midia, Majadiliano',
        'Sidii, kompyuta, redio, tableti na kamusi',
        'Maswali yanayotokana na matini yamejibiwa kwa usahihi'
      ),
      A(
        '2.2(a)',
        'Kusoma Matini Fupi na Sahili kwa Kasi Mwafaka na Matamshi Sahihi',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(a) Kusoma matini fupi na sahili kwa kasi mwafaka na matamshi sahihi',
        [
          'i. Kufuatilia oneshombinu la usomaji bora wa matini fupi sahili kwa kasi mwafaka',
          'ii. Kusoma matini fupi sahili kwa sauti na matamshi sahihi huku muda ukipimwa kwa saa',
        ],
        8,
        'Oneshombinu',
        'Matini fupi sahili, saa, kinasasauti, simujanja, redio, kompyuta, tableti na kinyonyi',
        'Matini fupi na sahili zimesomwa kwa kasi mwafaka na matamshi sahihi'
      ),
      A(
        '2.2(b)',
        'Kusoma Sentensi kwa Kupanda na Kushuka kwa Mawimbi ya Sauti',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(b) Kusoma sentensi kwa kuzingatia kupanda na kushuka kwa mawimbi ya sauti',
        [
          'i. Kuchunguza na kusikiliza sentensi za maelezo, maswali na mshangao zikisomwa kwa kiimbo sahihi',
          'ii. Kusoma sentensi mbalimbali kwa kuzingatia kupanda na kushuka kwa mawimbi ya sauti kwa ufasaha',
        ],
        7,
        'Uchunguzi, Maswali na Majibu',
        'Matini fupi sahili, saa, kinasasauti, simujanja, redio, kompyuta, tableti na kinyonyi',
        'Sentensi zimesomwa kwa kuzingatia kupanda na kushuka kwa mawimbi ya sauti kwa ufasaha'
      ),
      A(
        '2.2(c)',
        'Kueleza Ujumbe Mkuu katika Matini Fupi Aliyoisoma',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(c) Kueleza ujumbe mkuu uliomo katika matini fupi aliyoisoma',
        [
          'i. Kusoma matini fupi sahili kimyakimya na kubaini taarifa muhimu',
          'ii. Kueleza ujumbe mkuu wa matini aliyoisoma kupitia maswali na majibu darasani',
        ],
        7,
        'Maswali na majibu',
        'Matini fupi sahili, saa, kinasasauti, simujanja, redio, kompyuta, tableti na kinyonyi',
        'Ujumbe mkuu uliomo katika matini fupi iliyosomwa umeelezwa kwa ufasaha'
      ),
      A(
        '3.1(a)',
        'Kuandika Sentensi Mbalimbali kwa Usahihi',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.1 Kuandika matini mbalimbali',
        '(a) Kuandika sentensi mbalimbali kwa usahihi',
        [
          'i. Kutazama picha za matukio na kadi za maneno ili kuunda sentensi sahili zenye maana',
          'ii. Kuandika sentensi mbalimbali kwa mwandiko nadhifu, tahajia sahihi na alama za uakifishaji',
        ],
        8,
        'Mchezo',
        'Kadi za sentensi na picha za matukio',
        'Sentensi mbalimbali zimeandikwa kwa usahihi'
      ),
      A(
        '3.1(b)',
        'Kupanga Sentensi Zilizochanganywa katika Mtiririko Sahihi',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.1 Kuandika matini mbalimbali',
        '(b) Kupanga katika mtiririko sahihi sentensi zilizochanganywa',
        [
          'i. Kusoma kadi za sentensi zilizochanganywa na kubaini mwanzo, kati na mwisho wa tukio',
          'ii. Kupanga na kuandika sentensi hizo katika mtiririko sahihi wenye kuleta maana kamili',
        ],
        7,
        'Maswali na majibu, Ziara',
        'Kadi za sentensi na picha za matukio',
        'Sentensi zilizochanganywa zimepangwa katika mtiririko sahihi'
      ),
      A(
        '3.1(c)',
        'Kuandika Matini Fupi kwa Mpangilio Sahihi wa Maneno na Uakifishaji',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.1 Kuandika matini mbalimbali',
        '(c) Kuandika matini fupi kwa kuzingatia mpangilio sahihi wa maneno na alama za uakifishaji',
        [
          'i. Kujadili mpangilio wa mawazo katika aya fupi kulingana na picha za matukio',
          'ii. Kuandika matini fupi kwa kuzingatia mpangilio sahihi wa maneno na alama za uakifishaji',
        ],
        7,
        'Majadiliano',
        'Kadi za sentensi na picha za matukio',
        'Matini fupi imeandikwa kwa usahihi kwa kuzingatia mpangilio sahihi wa maneno na alama za uakifishaji'
      ),
      A(
        '3.2(a)',
        'Kubainisha Msamiati katika Matini Fupi Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.2 Kuchanganua mawazo yaliyowasilishwa katika matini mbalimbali',
        '(a) Kubainisha msamiati uliojitokeza katika matini fupi sahili',
        [
          'i. Kusoma au kusikiliza hadithi na matini fupi sahili na kuorodhesha msamiati muhimu',
          'ii. Kutafuta maana ya msamiati huo kwenye kamusi na kuutumia katika sentensi fupi',
        ],
        11,
        'Kazimradi, Hadithi',
        'Matini fupi sahili, redio, kamusi na televisheni',
        'Msamiati uliojitokeza katika matini fupi sahili umebainishwa'
      ),
      A(
        '3.2(b)',
        'Kuchambua Mawazo Makuu katika Matini Fupi Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.2 Kuchanganua mawazo yaliyowasilishwa katika matini mbalimbali',
        '(b) Kuchambua mawazo makuu yanayojitokeza katika matini fupi sahili',
        [
          'i. Kusoma matini fupi sahili katika vikundi vya changanyakete ili kutambua mawazo makuu',
          'ii. Kuwasilisha na kulinganisha mawazo makuu yaliyochambuliwa kutoka katika matini',
        ],
        11,
        'Changanyakete',
        'Matini fupi sahili, redio, kamusi na televisheni',
        'Mawazo makuu yaliyojitokeza katika matini fupi sahili yamechambuliwa kwa ufanisi'
      ),
      A(
        '3.3(a)',
        'Kusimulia Hadithi Fupi Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.3 Kuonesha stadi za awali za ubunifu wa kazi mbalimbali za Kiswahili',
        '(a) Kusimulia hadithi fupi sahili',
        [
          'i. Kuchunguza picha, michoro na vielelezo ili kupanga mtiririko wa hadithi fupi sahili',
          'ii. Kufanya mazoezi ya kusimulia hadithi fupi katika jozi kwa kutumia ishara na kiimbo sahihi',
          'iii. Kusimulia hadithi fupi sahili mbele ya darasa kwa kujiamini na mtiririko mzuri',
        ],
        22,
        'Masimulizi',
        'Michoro, hadithi fupi sahili, vielelezo na picha',
        'Hadithi fupi sahili zimesimuliwa kwa usahihi'
      ),
    ],
  },

  'STANDARD FOUR': {
    ppw: 5,
    orient: false,
    book: KISWAHILI_PRIMARY_BOOK,
    activities: [
      A(
        '1.1(a)',
        'Kulinganisha Vitu kwa Maneno ya Ulinganisho',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(a) Kulinganisha vitu kwa kutumia maneno (kuliko, zaidi ya, kama, mithili ya na mfano wa) katika miktadha mbalimbali',
        [
          'i. Kutambua maneno ya ulinganisho (kuliko, zaidi ya, kama, mithili ya na mfano wa) kupitia vitu halisi na picha',
          'ii. Kulinganisha vitu na matukio mbalimbali katika mazungumzo kwa ufasaha',
        ],
        8,
        'Oneshombinu, Maswali na majibu',
        'Orodha ya nahau na methali, vitu halisi, michoro na picha',
        'Vitu vimelinganishwa kwa kutumia maneno (kuliko, zaidi ya, kama, mithili ya na mfano wa) katika miktadha mbalimbali kwa ufasaha'
      ),
      A(
        '1.1(b)',
        'Kusimulia Matukio kwa Kuzingatia Njeo za Wakati na Hali',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(b) Kusimulia matukio kwa kuzingatia njeo za wakati: uliopo (-na-), uliopita (-li-), ujao (-ta-); na hali timilifu (-me-) na mazoea (hu-)',
        [
          'i. Kubaini viambishi vya njeo (-na-, -li-, -ta-) na hali (-me-, hu-) kupitia ramani ya dhana',
          'ii. Kusimulia matukio ya kila siku kwa kuzingatia njeo za wakati na hali mbalimbali kwa usahihi',
        ],
        8,
        'Ramani ya dhana, Maswali na majibu',
        'Orodha ya nahau na methali, vitu halisi, michoro na picha',
        'Matukio yamesimuliwa kwa usahihi katika nyakati na hali mbalimbali'
      ),
      A(
        '1.1(c)',
        'Kujieleza kwa Kujiamini',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(c) Kujieleza kwa kujiamini',
        [
          'i. Kuandaa hoja fupi kuhusu mada za maisha ya kila siku na mazingira ya shule',
          'ii. Kujieleza mbele ya wenzake kwa sauti wazi na kujiamini kupitia mdahalo na igizo',
        ],
        7,
        'Mdahalo, Igizo',
        'Orodha ya nahau na methali, vitu halisi, michoro na picha',
        'Kujieleza kwa kujiamini kumefanyika kwa ufasaha'
      ),
      A(
        '1.1(d)',
        'Kuunga Mkono au Kupinga Wazo kwa Hoja na Mifano Rahisi',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(d) Kuunga mkono au kupinga wazo kwa hoja na mifano rahisi',
        [
          'i. Kutambua lugha ya staha inayotumika kuunga mkono au kupinga wazo',
          'ii. Kuunga mkono au kupinga wazo kwa kutoa hoja na mifano rahisi kupitia ngonjera na mazungumzo',
        ],
        7,
        'Ngonjera',
        'Orodha ya nahau na methali, vitu halisi, michoro na picha',
        'Wazo limeungwa mkono na kupingwa kwa hoja na mifano rahisi'
      ),
      A(
        '1.1(e)',
        'Kutumia Nahau na Methali katika Mazungumzo',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(e) Kutumia nahau na methali katika mazungumzo',
        [
          'i. Kujadili maana ya nahau na methali zilizoorodheshwa kwa kutumia picha na hadithi fupi',
          'ii. Kutumia nahau na methali zinazoendana na muktadha katika mazungumzo ya darasani',
        ],
        8,
        'Picha na maelezo, Hadithi',
        'Orodha ya nahau na methali, vitu halisi, michoro na picha',
        'Nahau na methali zimetumiwa vizuri katika mazungumzo'
      ),
      A(
        '1.2(a)',
        'Kutunga Matini Sahili kwa Alama za Uakifishaji',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(a) Kutunga matini sahili kwa kutumia alama za uakifishaji: kistari kifupi (-), mkwaju (/), mabano ( ) na funga na fungua semi (" ")',
        [
          'i. Kujadili matumizi ya alama za uakifishaji: kistari kifupi (-), mkwaju (/), mabano ( ) na funga na fungua semi (" ")',
          'ii. Kutunga sentensi na matini sahili kwa kutumia alama hizo za uakifishaji kwa usahihi',
        ],
        8,
        'Majadiliano',
        'Barua za kirafiki, bahasha, stempu, kompyuta, tableti na kadi za alama za uakifishaji',
        'Matini sahili zimetungwa kwa kutumia alama za uakifishaji: kistari kifupi (-), mkwaju (/), mabano ( ) na funga na fungua semi (" ") kwa usahihi'
      ),
      A(
        '1.2(b)',
        'Kutumia Nyakati na Hali katika Uandishi wa Kifungu cha Habari',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(b) Kutumia nyakati na hali kwa usahihi katika uandishi wa kifungu cha habari',
        [
          'i. Kusoma vifungu vya habari na kubaini matumizi sahihi ya nyakati (-na-, -li-, -ta-) na hali (-me-, hu-)',
          'ii. Kuandika kifungu kifupi cha habari kwa kuzingatia nyakati na hali sahihi',
        ],
        7,
        'Kusoma matini',
        'Barua za kirafiki, bahasha, stempu, kompyuta, tableti na kadi za alama za uakifishaji',
        'Nyakati na hali vimetumika kwa usahihi katika uandishi wa kifungu cha habari'
      ),
      A(
        '1.2(c)',
        'Kuandika Matini Sahili kwa Mtiririko Sahihi wa Mawazo',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(c) Kuandika matini sahili kwa kuzingatia mtiririko sahihi wa mawazo',
        [
          'i. Kupanga mawazo ya tukio katika utangulizi, kiini na hitimisho kupitia masimulizi',
          'ii. Kuandika matini sahili yenye mtiririko mzuri na mshikamano wa mawazo',
        ],
        7,
        'Masimulizi',
        'Barua za kirafiki, bahasha, stempu, kompyuta, tableti na kadi za alama za uakifishaji',
        'Matini sahili imeandikwa kwa kuzingatia mtiririko sahihi wa mawazo'
      ),
      A(
        '1.2(d)',
        'Kuandika Barua ya Kirafiki kwa Muundo Sahihi',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(d) Kuandika barua ya kirafiki kwa kuzingatia muundo sahihi',
        [
          'i. Kuchunguza vielelezo vya barua za kirafiki na kubaini vipengele vyake (anwani, tarehe, salamu, kiini, mwisho na jina)',
          'ii. Kuandika barua ya kirafiki na anwani kwenye bahasha kwa kuzingatia muundo sahihi',
        ],
        8,
        'Majadiliano, Majigambo',
        'Barua za kirafiki, bahasha, stempu, kompyuta, tableti na kadi za alama za uakifishaji',
        'Barua ya kirafiki imeandikwa kwa kuzingatia muundo sahihi'
      ),
      A(
        '2.1(a)',
        'Kusikiliza Hadithi kwa Umakini',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(a) Kusikiliza hadithi',
        [
          'i. Kusikiliza hadithi fupi zinazosimuliwa darasani au kupitia kinasasauti na redio kwa umakini',
          'ii. Kutaja wahusika na matukio muhimu yaliyojitokeza katika hadithi aliyoisikiliza',
        ],
        10,
        'Hadithi, Masimulizi',
        'Hadithi, kinasasauti, sidii, kompyuta, tableti na redio',
        'Hadithi imesikilizwa kwa umakini'
      ),
      A(
        '2.1(b)',
        'Kubaini Hisia za Msimuliaji kutokana na Mawimbi ya Sauti',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(b) Kubaini hisia za msimuliaji kutokana na kupanda na kushuka kwa mawimbi ya sauti',
        [
          'i. Kusikiliza hadithi zenye lafudhi na kiimbo tofauti cha sauti',
          'ii. Kubaini hisia za msimuliaji (furaha, hofu, hasira, mshangao, huzuni) kutokana na kupanda na kushuka kwa sauti',
        ],
        10,
        'Hadithi',
        'Hadithi, kinasasauti, sidii, kompyuta, tableti na redio',
        'Hisia za msimuliaji zimebainishwa kwa usahihi kutokana na kupanda na kushuka kwa mawimbi ya sauti'
      ),
      A(
        '2.1(c)',
        'Kubaini Ujumbe Mkuu katika Hadithi Aliyoisikiliza',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(c) Kubaini ujumbe mkuu kutokana na hadithi aliyoisikiliza',
        [
          'i. Kujadili katika vikundi matukio na mafunzo yaliyomo kwenye hadithi iliyosikilizwa',
          'ii. Kueleza ujumbe mkuu na funzo la hadithi kwa maneno yake mwenyewe',
        ],
        10,
        'Majadiliano',
        'Hadithi, kinasasauti, sidii, kompyuta, tableti na redio',
        'Ujumbe mkuu katika hadithi iliyosikilizwa umebainishwa'
      ),
      A(
        '2.2(a)',
        'Kusoma Matini Fupi Sahili kwa Ufasaha',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(a) Kusoma matini fupi sahili kwa ufasaha',
        [
          'i. Kusoma matini fupi sahili kwa sauti kwa kuzingatia matamshi sahihi, alama za uakifishaji na kasi mwafaka',
          'ii. Kufanya mazoezi ya usomaji wa pamoja na wa mmoja mmoja kwa ufasaha',
        ],
        8,
        'Ziara, Kusoma kwa sauti',
        'Matini fupi sahili na kamusi',
        'Matini fupi sahili imesomwa kwa ufasaha'
      ),
      A(
        '2.2(b)',
        'Kujibu Maswali kutokana na Matini Fupi Aliyoisoma',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(b) Kujibu maswali kutokana na matini fupi aliyoisoma',
        [
          'i. Kusoma matini fupi kwa ufahamu na kuchunguza maswali kupitia mbinu ya karatasi tembezi',
          'ii. Kujibu maswali ya ufahamu wa moja kwa moja na wa kufikirisha kwa usahihi',
        ],
        7,
        'Maswali na majibu, Karatasi tembezi',
        'Matini fupi sahili na kamusi',
        'Maswali kutokana na matini fupi iliyosomwa yamejibiwa kwa usahihi'
      ),
      A(
        '2.2(c)',
        'Kutumia Msamiati na Semi Mpya kutoka katika Matini Fupi',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(c) Kutumia msamiati na semi mpya zilizomo kwenye matini fupi aliyoisoma',
        [
          'i. Kubaini msamiati na semi mpya katika matini fupi na kutafuta maana zake kwenye kamusi',
          'ii. Kutumia msamiati na semi hizo katika sentensi za mazungumzo na maandishi',
        ],
        7,
        'Kusoma matini, Maswali na majibu',
        'Matini fupi sahili na kamusi',
        'Msamiati na semi mpya zilizomo kwenye matini fupi aliyoisoma vimetumiwa kwa usahihi'
      ),
      A(
        '3.1(a)',
        'Kubaini Msamiati na Vifungu vya Kujenga au Kupinga Hoja',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.1 Kuwasilisha hoja kwa njia ya mazungumzo katika miktadha mbalimbali',
        '(a) Kubaini msamiati au vifungu vya maneno vinavyotumika kujenga au kupinga hoja (mf. hoja yako ni nzuri lakini ..., ingawa unasema hivi, kuna ...)',
        [
          'i. Kusikiliza na kujadili vifungu vya maneno vinavyotumika kujenga au kupinga hoja kwa staha',
          'ii. Kuorodhesha na kuoanisha vifungu vya kuunga mkono na vya kupinga hoja katika midahalo',
        ],
        7,
        'Majadiliano, Mdahalo',
        'Kamusi na matini mbalimbali',
        'Msamiati au vifungu vya maneno vinavyotumika kujenga au kupinga hoja vimebainishwa kwa usahihi'
      ),
      A(
        '3.1(b)',
        'Kutoa Maoni kwa Kutumia Msamiati wa Kujenga au Kupinga Hoja',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.1 Kuwasilisha hoja kwa njia ya mazungumzo katika miktadha mbalimbali',
        '(b) Kutoa maoni au mawazo kwa kutumia msamiati na vifungu vya maneno vinavyotumika kujenga au kupinga hoja',
        [
          'i. Kujadili mada fupi za kijamii katika vikundi na kuandaa maoni ya kuwasilisha',
          'ii. Kutoa maoni au mawazo kwa staha kwa kutumia vifungu sahihi vya kujenga au kupinga hoja',
        ],
        7,
        'Mdahalo, Mchezo',
        'Kamusi na matini mbalimbali',
        'Maoni au mawazo kwa kutumia msamiati na vifungu vya maneno vinavyotumika kujenga au kupinga hoja yametolewa kwa staha'
      ),
      A(
        '3.1(c)',
        'Kujenga Hoja kwa Mfuatano na Ushikamani wa Kimantiki',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.1 Kuwasilisha hoja kwa njia ya mazungumzo katika miktadha mbalimbali',
        '(c) Kujenga hoja kwa mfuatano na ushikamani wa kimantiki',
        [
          'i. Kupanga sababu na mifano kwa mfuatano wa kimantiki kabla ya kuzungumza',
          'ii. Kuwasilisha hoja fupi zenye ushikamani wa kimantiki kupitia mchezo wa mjadala na maswali',
        ],
        6,
        'Mchezo, Maswali na majibu',
        'Kamusi na matini mbalimbali',
        'Hoja zimejengwa kwa mfuatano na ushikamani wa kimantiki'
      ),
      A(
        '3.2(a)',
        'Kusoma Matini Fupi Sahili kwa Uchambuzi',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.2 Kuchanganua mawazo yaliyowasilishwa katika matini mbalimbali',
        '(a) Kusoma matini fupi sahili',
        [
          'i. Kusoma matini fupi sahili kuhusu mada mbalimbali za kijamii na kimazingira',
          'ii. Kubaini taarifa za msingi zilizowasilishwa katika matini alizozisoma',
        ],
        8,
        'Usomaji wa matini, Ziara',
        'Matini fupi sahili na kamusi',
        'Matini fupi sahili zimesomwa'
      ),
      A(
        '3.2(b)',
        'Kueleza Maana ya Semi Mpya katika Matini Fupi Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.2 Kuchanganua mawazo yaliyowasilishwa katika matini mbalimbali',
        '(b) Kueleza maana ya semi mpya zilizojitokeza katika matini fupi sahili',
        [
          'i. Kubaini semi mpya zilizojitokeza katika matini fupi sahili na kuchunguza muktadha wake',
          'ii. Kueleza maana ya semi hizo kwa msaada wa kamusi na kazimradi fupi',
        ],
        7,
        'Usomaji wa matini, Kazimradi, Maswali na majibu',
        'Matini fupi sahili na kamusi',
        'Maana ya semi mpya zilizojitokeza katika matini zimeelezwa kwa usahihi'
      ),
      A(
        '3.2(c)',
        'Kuwasilisha Mawazo Makuu Yaliyomo katika Matini Fupi Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.2 Kuchanganua mawazo yaliyowasilishwa katika matini mbalimbali',
        '(c) Kuwasilisha mawazo makuu yaliyomo katika matini fupi sahili',
        [
          'i. Kuchambua aya za matini fupi sahili ili kudondoa mawazo makuu',
          'ii. Kuwasilisha mawazo makuu mbele ya darasa kwa lugha fasaha na michezo ya vikundi',
        ],
        7,
        'Usomaji wa matini, Mchezo',
        'Matini fupi sahili na kamusi',
        'Mawazo makuu yaliyomo katika matini fupi sahili yamewasilishwa kwa usahihi'
      ),
      A(
        '3.3(a)',
        'Kutunga Hadithi Fupi Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.3 Kuonesha stadi za awali za ubunifu wa kazi mbalimbali za Kiswahili',
        '(a) Kutunga hadithi fupi sahili',
        [
          'i. Kujadili vipengele vya hadithi fupi (wahusika, mandhari, tukio kuu na funzo) kwa kutumia picha na vielelezo',
          'ii. Kutunga na kuandika hadithi fupi sahili yenye mtiririko mzuri wa matukio',
          'iii. Kusimulia na kuigiza hadithi fupi alizozitunga mbele ya wenzake',
        ],
        15,
        'Majadiliano, Masimulizi, Igizo',
        'Picha, vielelezo, michoro na hadithi fupi sahili',
        'Hadithi fupi sahili zimetungwa vizuri'
      ),
    ],
  },

  'STANDARD FIVE': {
    ppw: 5,
    orient: false,
    book: KISWAHILI_PRIMARY_BOOK,
    activities: [
      A(
        '1.1(a)',
        'Kutumia Msamiati Kusimulia Matukio na Habari kwa Kujiamini',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(a) Kutumia msamiati katika kusimulia matukio, habari na vitu mbalimbali kwa kujiamini',
        [
          'i. Kujifunza msamiati teule unaohusu matukio, habari na vitu mbalimbali kwa msaada wa kamusi',
          'ii. Kusimulia matukio na habari mbele ya darasa kwa kutumia msamiati sahihi na kujiamini',
        ],
        7,
        'Oneshombinu',
        'Kamusi, orodha ya methali na nahau',
        'Msamiati umetumika katika kusimulia matukio, habari na vitu mbalimbali kwa kujiamini'
      ),
      A(
        '1.1(b)',
        'Kubainisha Nafsi Tatu (Umoja na Wingi) katika Mazungumzo',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(b) Kubainisha nafsi (umoja na wingi) katika mazungumzo',
        [
          'i. Kutambua nafsi ya kwanza, ya pili na ya tatu katika umoja na wingi kupitia picha na maelezo',
          'ii. Kubainisha na kutumia nafsi zote tatu katika michezo ya mazungumzo kwa usahihi',
        ],
        7,
        'Picha na maelezo, Mchezo',
        'Kamusi, orodha ya methali na nahau',
        'Nafsi tatu (umoja na wingi) katika mazungumzo zimebainishwa'
      ),
      A(
        '1.1(c)',
        'Kutumia Nahau na Methali katika Mazungumzo',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(c) Kutumia nahau na methali katika mazungumzo',
        [
          'i. Kuchambua maana na matumizi ya nahau na methali mbalimbali kutoka katika orodha',
          'ii. Kutumia nahau na methali kwa usahihi wakati wa masimulizi na mazungumzo ya kila siku',
        ],
        7,
        'Masimulizi',
        'Kamusi, orodha ya methali na nahau',
        'Nahau na methali zimetumika kwa usahihi katika mazungumzo'
      ),
      A(
        '1.2(a)',
        'Kuandika Kifungu cha Habari kwa Alama za Uakifishaji (: ; \' ...)',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(a) Kuandika kifungu cha habari kwa kuzingatia alama za uakifishaji: nuktapacha (:), nuktamkato (;), ritifaa (\') na nuktakatishi (...)',
        [
          'i. Kujadili matumizi ya alama za uakifishaji: nuktapacha (:), nuktamkato (;), ritifaa (\') na nuktakatishi (...)',
          'ii. Kuandika imla na kifungu cha habari kwa kutumia alama hizo za uakifishaji kwa usahihi',
        ],
        8,
        'Majadiliano, Imla',
        'Barua za kiofisi, kompyuta, kamusi na kadi za alama za uakifishaji',
        'Kifungu cha habari kimeandikwa kwa usahihi kwa kuzingatia alama za uakifishaji nuktapacha (:), nuktamkato (;), ritifaa (\') na nuktakatishi (...)'
      ),
      A(
        '1.2(b)',
        'Kutumia Msamiati Sahihi katika Uandishi wa Insha',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(b) Kutumia msamiati sahihi katika uandishi wa insha kwa kuzingatia mada',
        [
          'i. Kujadili mada teule za insha na kuchagua msamiati unaofaa kwa msaada wa kamusi',
          'ii. Kuandika insha fupi kwa kutumia msamiati sahihi unaoendana na mada',
        ],
        7,
        'Majadiliano',
        'Barua za kiofisi, kompyuta, kamusi na kadi za alama za uakifishaji',
        'Msamiati sahihi umetumiwa vizuri katika uandishi wa insha kwa kuzingatia mada'
      ),
      A(
        '1.2(c)',
        'Kuandika Barua ya Kiofisi kwa Muundo Sahihi',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(c) Kuandika barua ya kiofisi kwa kuzingatia muundo sahihi',
        [
          'i. Kuchunguza vielelezo vya barua za kiofisi na kubaini vipengele vyake (anwani mbili, tarehe, kichwa cha barua, kiini, saini na cheo)',
          'ii. Kuandika barua ya kiofisi kwa kuzingatia muundo sahihi na lugha ya heshima',
        ],
        7,
        'Majigambo, Maswali na Majibu',
        'Barua za kiofisi, kompyuta, kamusi na kadi za alama za uakifishaji',
        'Barua ya kiofisi imeandikwa kwa usahihi kwa kuzingatia muundo wake'
      ),
      A(
        '2.1(a)',
        'Kusimulia Hadithi Aliyoisikiliza kwa Usahihi',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(a) Kusimulia hadithi aliyoisikiliza kwa usahihi',
        [
          'i. Kusikiliza hadithi kupitia redio, sidii au masimulizi ya mwalimu na kurekodi mambo muhimu',
          'ii. Kusimulia tena hadithi aliyoisikiliza kwa mtiririko sahihi wa matukio',
        ],
        6,
        'Majadiliano, Masimulizi',
        'Hadithi, redio, kamusi, tableti, sidii na kompyuta',
        'Hadithi iliyosikilizwa imesimuliwa kwa usahihi'
      ),
      A(
        '2.1(b)',
        'Kutafsiri Ujumbe Mkuu wa Hadithi na Mazingira Halisi',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(b) Kutafsiri ujumbe mkuu uliomo kwenye hadithi na mazingira halisi',
        [
          'i. Kubaini ujumbe mkuu wa hadithi iliyosikilizwa kupitia mbinu ya bakuli la samaki',
          'ii. Kutafsiri ujumbe huo na kuuhusianisha na hali halisi ya maisha katika jamii',
        ],
        5,
        'Maswali na majibu, Bakuli la samaki',
        'Hadithi, redio, kamusi, tableti, sidii na kompyuta',
        'Ujumbe mkuu uliomo kwenye hadithi umetafsiriwa kwa usahihi kwa kuzingatia mazingira halisi'
      ),
      A(
        '2.1(c)',
        'Kuhusianisha Mienendo ya Wahusika na Mazingira Halisi',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(c) Kuhusianisha mienendo ya wahusika waliomo katika hadithi na mazingira halisi',
        [
          'i. Kuchunguza tabia na matendo ya wahusika waliomo katika hadithi iliyosikilizwa',
          'ii. Kujadili na kuhusianisha mienendo ya wahusika hao na maadili katika mazingira halisi',
        ],
        5,
        'Majadiliano, Uchunguzi',
        'Hadithi, redio, kamusi, tableti, sidii na kompyuta',
        'Mienendo ya wahusika waliomo katika hadithi imehusianishwa na mazingira halisi kwa usahihi'
      ),
      A(
        '2.1(d)',
        'Kufafanua Maana ya Nahau na Methali katika Hadithi',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(d) Kufafanua maana ya nahau na methali zilizomo katika hadithi kwa usahihi',
        [
          'i. Kubaini nahau na methali zilizotumika katika hadithi iliyosikilizwa',
          'ii. Kufafanua maana ya nahau na methali hizo kwa usahihi kupitia mchezo wa vikundi',
        ],
        6,
        'Mchezo',
        'Hadithi, redio, kamusi, tableti, sidii na kompyuta',
        'Maana ya nahau na methali zilizomo katika hadithi zimefafanuliwa kwa usahihi'
      ),
      A(
        '2.2(a)',
        'Kusoma Matini Ndefu Sahili kwa Ufahamu',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(a) Kusoma matini ndefu sahili',
        [
          'i. Kusoma matini bunifu na zisizo bunifu ndefu sahili kwa kasi na ufahamu',
          'ii. Kujibu maswali na kufanya kazimradi fupi ya kurekodi mafunzo kutoka katika matini ndefu',
        ],
        11,
        'Maswali na majibu, Kazimradi',
        'Matini bunifu na zisizo bunifu ndefu sahili',
        'Matini ndefu sahili zimesomwa kwa ufahamu'
      ),
      A(
        '2.2(b)',
        'Kuwasilisha Mawazo Makuu kutoka katika Matini Ndefu',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(b) Kuwasilisha mawazo makuu aliyoyasoma katika matini ndefu',
        [
          'i. Kudondoa hoja na mawazo makuu kutoka katika kila sehemu ya matini ndefu aliyoisoma',
          'ii. Kuwasilisha mawazo makuu kwa mpangilio mzuri katika majadiliano ya darasa',
        ],
        11,
        'Maswali na majibu, Majadiliano',
        'Matini bunifu na zisizo bunifu ndefu sahili',
        'Mawazo yaliyosomwa katika matini ndefu yamewasilishwa kwa usahihi'
      ),
      A(
        '3.1(a)',
        'Kutoa Hoja kwa Msamiati unaoendana na Muktadha Mahususi',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.1 Kuwasilisha hoja kwa njia ya mazungumzo katika miktadha mbalimbali',
        '(a) Kutoa hoja kwa kutumia msamiati unaoendana na muktadha mahususi wa mazungumzo',
        [
          'i. Kusikiliza mgeni mwalikwa na rekodi za mazungumzo ili kubaini msamiati wa miktadha mahususi (afya, mazingira, biashara, michezo)',
          'ii. Kuandaa hoja zenye mantiki kwa kutumia msamiati unaoendana na muktadha husika',
          'iii. Kuwasilisha hoja na kushiriki maigizo ya mazungumzo katika miktadha mbalimbali kwa ufasaha',
        ],
        22,
        'Igizo, Kualika mgeni',
        'Vitu halisi, tableti, kompyuta, sidii, picha na redio',
        'Hoja zimetolewa kwa kutumia msamiati unaoendana na muktadha mahususi wa mazungumzo kwa usahihi'
      ),
      A(
        '3.2(a)',
        'Kuandika Insha Fupi kwa Kuzingatia Vipengele vya Insha',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.2 Kuandika matini mbalimbali',
        '(a) Kuandika insha fupi kwa kuzingatia vipengele vya insha',
        [
          'i. Kubaini vipengele vya insha (kichwa, utangulizi, kiini chenye aya na hitimisho) kwa kutumia ramani ya dhana',
          'ii. Kuandika na kuhariri insha fupi kwa kuzingatia muundo, mshikamano wa aya na tahajia sahihi',
        ],
        11,
        'Ramani ya dhana, Oneshombinu',
        'Insha mbalimbali, barua za kiofisi, kompyuta, tableti, bahasha na stempu',
        'Insha fupi imeandikwa kwa kuzingatia vipengele vya insha'
      ),
      A(
        '3.2(b)',
        'Kujibu Barua ya Kirafiki',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.2 Kuandika matini mbalimbali',
        '(b) Kujibu barua ya kirafiki',
        [
          'i. Kusoma barua ya kirafiki iliyopokewa na kubaini hoja zote zinazohitaji majibu',
          'ii. Kuandika barua ya majibu ya kirafiki kwa kuzingatia muundo sahihi na lugha ya kirafiki',
        ],
        11,
        'Maswali na Majibu',
        'Insha mbalimbali, barua za kiofisi, kompyuta, tableti, bahasha na stempu',
        'Barua ya kirafiki imejibiwa kwa usahihi'
      ),
      A(
        '3.3(a)',
        'Kuchambua Mawazo Mbalimbali katika Matini Fupi Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.3 Kuchanganua mawazo yaliyowasilishwa katika matini mbalimbali',
        '(a) Kuchambua mawazo mbalimbali yaliyojitokeza katika matini fupi sahili aliyoisoma',
        [
          'i. Kusoma matini fupi sahili na kubainisha mawazo makuu pamoja na mawazo tegemezi',
          'ii. Kuchambua na kupanga mawazo hayo kupitia kazimradi ya vikundi',
        ],
        8,
        'Kazimradi',
        'Matini fupi sahili',
        'Mawazo mbalimbali yaliyojitokeza katika matini fupi sahili iliyosomwa yamechambuliwa kwa ufasaha'
      ),
      A(
        '3.3(b)',
        'Kueleza Mawazo ya Matini Fupi Sahili kwa Kuzungumza',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.3 Kuchanganua mawazo yaliyowasilishwa katika matini mbalimbali',
        '(b) Kueleza mawazo yaliyojitokeza katika matini fupi sahili kwa kuzungumza',
        [
          'i. Kusoma matini fupi sahili na kuandaa muhtasari mfupi wa mdomo',
          'ii. Kueleza mawazo yaliyojitokeza katika matini mbele ya wenzake kwa ufasaha',
        ],
        7,
        'Kusoma matini',
        'Matini fupi sahili',
        'Mawazo yaliyojitokeza katika matini fupi sahili yameelezwa kwa usahihi kwa kuzungumza'
      ),
      A(
        '3.3(c)',
        'Kufupisha Habari Alizozisoma kwa Kuandika',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.3 Kuchanganua mawazo yaliyowasilishwa katika matini mbalimbali',
        '(c) Kufupisha habari alizozisoma katika matini fupi sahili kwa kuandika',
        [
          'i. Kubaini mambo muhimu yasiyoweza kuachwa wakati wa kufupisha habari',
          'ii. Kuandika ufupisho wa habari aliyoisoma kwa maneno machache bila kupoteza maana kuu',
        ],
        7,
        'Maswali na majibu',
        'Matini fupi sahili',
        'Habari zilizosomwa katika matini fupi sahili zimefupishwa kwa usahihi kwa kuandika'
      ),
      A(
        '3.4(a)',
        'Kutunga Maigizo Rahisi na Mafupi kwa Kuzingatia Kanuni',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.4 Kuonesha stadi za awali za ubunifu wa kazi mbalimbali za Kiswahili',
        '(a) Kutunga maigizo rahisi na mafupi kwa kuzingatia kanuni',
        [
          'i. Kuchunguza kanuni za utungaji wa igizo fupi (wahusika, mazungumzo ya majibizano, maelekezo ya jukwaa na ujumbe)',
          'ii. Kutunga muswada wa igizo rahisi na fupi kuhusu maadili na maisha ya jamii',
        ],
        11,
        'Uchunguzi, Mchezo',
        'Vitu halisi',
        'Maigizo rahisi na mafupi yametungwa kwa kuzingatia kanuni kwa usahihi'
      ),
      A(
        '3.4(b)',
        'Kuigiza Michezo Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.4 Kuonesha stadi za awali za ubunifu wa kazi mbalimbali za Kiswahili',
        '(b) Kuigiza michezo sahili',
        [
          'i. Kugawana majukumu, kuandaa maleba na kufanya mazoezi ya kuigiza kwa kutumia vitu halisi',
          'ii. Kuigiza michezo sahili mbele ya darasa kwa sauti, ishara na ubunifu',
        ],
        11,
        'Uchunguzi, Mchezo',
        'Vitu halisi',
        'Michezo sahili imeigizwa kwa ufanisi'
      ),
    ],
  },

  'STANDARD SIX': {
    ppw: 5,
    orient: false,
    book: KISWAHILI_PRIMARY_BOOK,
    activities: [
      A(
        '1.1(a)',
        'Kutumia Msamiati katika Mijadala Mbalimbali kwa Kujiamini',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.1 Kuendeleza mazungumzo katika miktadha mbalimbali',
        '(a) Kutumia msamiati katika mijadala mbalimbali kwa kujiamini',
        [
          'i. Kutazama na kusikiliza mijadala kupitia televisheni, sidii na redio ili kubaini msamiati wa majadiliano',
          'ii. Kuandaa hoja zenye ushahidi na msamiati sanifu kuhusu mada mbalimbali za kijamii',
          'iii. Kushiriki midahalo ya darasani kwa kutumia msamiati sahihi, lugha ya staha na kujiamini',
        ],
        30,
        'Mdahalo',
        'Televisheni, sidii na redio',
        'Msamiati umetumika katika mijadala mbalimbali kwa kujiamini'
      ),
      A(
        '1.2(a)',
        'Kubaini Makosa ya Kiuandishi katika Matini',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(a) Kubaini makosa ya kiuandishi katika matini',
        [
          'i. Kuchunguza matini mbalimbali ili kutambua makosa ya tahajia, upatanisho wa kisarufi na alama za uakifishaji',
          'ii. Kuorodhesha na kuainisha makosa ya kiuandishi yaliyobainika katika matini',
        ],
        10,
        'Uchunguzi',
        'Risala, hotuba, kompyuta, tableti na matini mbalimbali',
        'Makosa ya kiuandishi katika matini yamebainishwa'
      ),
      A(
        '1.2(b)',
        'Kusahihisha Makosa ya Kiuandishi katika Matini',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(b) Kusahihisha makosa ya kiuandishi katika matini',
        [
          'i. Kujadili katika vikundi namna ya kurekebisha makosa ya tahajia, sarufi na mpangilio wa sentensi',
          'ii. Kuhariri na kuandika upya matini bila makosa ya kiuandishi',
        ],
        10,
        'Majadiliano',
        'Risala, hotuba, kompyuta, tableti na matini mbalimbali',
        'Makosa ya kiuandishi katika matini yamesahihishwa'
      ),
      A(
        '1.2(c)',
        'Kuandika Risala na Hotuba kwa Kuzingatia Muundo na Muktadha',
        '1.0 Kuwasiliana katika miktadha mbalimbali',
        '1.2 Kutumia maandishi katika mawasiliano kulingana na miktadha mbalimbali',
        '(c) Kuandika risala na hotuba kwa kuzingatia muundo na muktadha',
        [
          'i. Kusoma vielelezo vya risala na hotuba na kujadili muundo wake (kichwa, salamu, utangulizi, kiini na hitimisho)',
          'ii. Kuandika na kuwasilisha risala na hotuba fupi kulingana na muktadha wa shughuli ya shule au jamii',
        ],
        10,
        'Kusoma matini, Majigambo, Majadiliano',
        'Risala, hotuba, kompyuta, tableti na matini mbalimbali',
        'Risala na hotuba zimeandikwa kwa kuzingatia muundo na muktadha kwa usahihi'
      ),
      A(
        '2.1(a)',
        'Kusikiliza Habari Mbalimbali na Kunukuu Mawazo Makuu',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(a) Kusikiliza habari mbalimbali na kunukuu mawazo makuu',
        [
          'i. Kusikiliza taarifa za habari kupitia redio, kinasasauti na televisheni kwa umakini',
          'ii. Kunukuu hoja na mawazo makuu kutoka katika habari alizozisikiliza kwa usahihi',
        ],
        13,
        'Masimulizi, Uchunguzi',
        'Kinasasauti, redio na televisheni',
        'Habari mbalimbali zimesikilizwa na mawazo makuu kunukuliwa kwa usahihi'
      ),
      A(
        '2.1(b)',
        'Kufanya Muhtasari wa Habari Alizozisikiliza',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.1 Kuonesha stadi za kusikiliza na kuelewa',
        '(b) Kueleza kwa muhtasari habari mbalimbali alizozisikiliza',
        [
          'i. Kupanga mawazo makuu aliyoyanukuu kutoka katika habari kwa mtiririko wa kimantiki',
          'ii. Kueleza kwa muhtasari ujumbe wa habari aliyoisikiliza kwa maneno yake mwenyewe',
        ],
        12,
        'Majadiliano, Maswali na majibu',
        'Kinasasauti, redio na televisheni',
        'Habari alizozisikiliza zimeelezwa kwa muhtasari kwa usahihi'
      ),
      A(
        '2.2(a)',
        'Kusoma Matini Mbalimbali kwa Ufasaha na Kuchambua Maudhui',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(a) Kusoma matini bunifu na zisizo bunifu kwa ufasaha na ufahamu',
        [
          'i. Kusoma matini bunifu na zisizo bunifu kwa kasi mwafaka, matamshi sahihi na ufahamu',
          'ii. Kujibu maswali ya ufahamu na kueleza maana ya msamiati na tamathali za semi zilizomo',
        ],
        13,
        'Usomaji wa matini, Maswali na majibu',
        'Matini bunifu na zisizo bunifu, magazeti, kamusi na tableti',
        'Matini bunifu na zisizo bunifu zimesomwa kwa ufasaha na ufahamu'
      ),
      A(
        '2.2(b)',
        'Kufupisha na Kutathmini Ujumbe wa Matini Aliyoisoma',
        '2.0 Kuonesha uelewa wa jambo alilolisikiliza au kulisoma',
        '2.2 Kusoma matini kwa ufasaha na ufahamu',
        '(b) Kufupisha na kutathmini ujumbe mkuu wa matini aliyoisoma',
        [
          'i. Kudondoa hoja kuu na kufupisha matini ndefu kwa kuzingatia idadi ya maneno elekezi',
          'ii. Kutathmini mafunzo ya matini na kuyahusianisha na maisha ya kila siku katika jamii',
        ],
        12,
        'Majadiliano, Kazimradi',
        'Matini bunifu na zisizo bunifu, magazeti, kamusi na tableti',
        'Ujumbe mkuu wa matini iliyosomwa umefupishwa na kutathminiwa kwa usahihi'
      ),
      A(
        '3.1(a)',
        'Kuwasilisha Hoja kwa Mfuatano wa Kimantiki katika Mijadala',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.1 Kuwasilisha hoja kwa njia ya mazungumzo katika miktadha mbalimbali',
        '(a) Kuwasilisha hoja kwa mfuatano wa kimantiki na lugha ya ushawishi',
        [
          'i. Kuandaa hoja zenye mifano halisi na lugha ya ushawishi kuhusu masuala mtambuka',
          'ii. Kuwasilisha hoja na kujibu maswali ya wasikilizaji kwa staha na ufasaha',
        ],
        10,
        'Mdahalo, Majadiliano',
        'Kinasasauti, matini za mijadala na kadi za mada',
        'Hoja zimewasilishwa kwa mfuatano wa kimantiki na lugha ya ushawishi'
      ),
      A(
        '3.1(b)',
        'Kutoa Hotuba Fupi katika Miktadha Mbalimbali',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.1 Kuwasilisha hoja kwa njia ya mazungumzo katika miktadha mbalimbali',
        '(b) Kutoa hotuba fupi kwa kuzingatia hadhira na muktadha',
        [
          'i. Kufanya mazoezi ya sauti, kiimbo na ishara za mwili wakati wa kutoa hotuba fupi',
          'ii. Kutoa hotuba fupi mbele ya hadhira kwa kuzingatia muda, muktadha na kujiamini',
        ],
        10,
        'Oneshombinu, Igizodhima',
        'Vielelezo vya hotuba, kinasasauti na kipaza sauti',
        'Hotuba fupi imetolewa kwa ufasaha kwa kuzingatia hadhira na muktadha'
      ),
      A(
        '3.2(a)',
        'Kuandika Insha za Hoja na Maelezo kwa Ufanisi',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.2 Kuandika matini mbalimbali',
        '(a) Kuandika insha za hoja na maelezo kwa kuzingatia muundo na usanifu wa lugha',
        [
          'i. Kupanga vidokezo vya hoja na mifano kwa kutumia ramani ya dhana kabla ya kuandika insha',
          'ii. Kuandika na kuhariri insha ya hoja au maelezo yenye aya zenye ushikamani na tahajia sahihi',
        ],
        10,
        'Ramani ya dhana, Majadiliano',
        'Vielelezo vya insha, kamusi, kompyuta na tableti',
        'Insha za hoja na maelezo zimeandikwa kwa kuzingatia muundo na usanifu wa lugha'
      ),
      A(
        '3.2(b)',
        'Kuandika Taarifa Fupi na Kumbukumbu za Mkutano Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.2 Kuandika matini mbalimbali',
        '(b) Kuandika taarifa fupi na kumbukumbu za mkutano sahili kwa muundo sahihi',
        [
          'i. Kuchunguza vielelezo vya taarifa fupi na kumbukumbu za mkutano na kubaini vipengele vyake',
          'ii. Kuandika taarifa fupi ya tukio la shule na kumbukumbu za mkutano sahili wa darasa',
        ],
        10,
        'Uchunguzi, Kazimradi',
        'Vielelezo vya taarifa na kumbukumbu za mkutano, kompyuta na tableti',
        'Taarifa fupi na kumbukumbu za mkutano sahili zimeandikwa kwa muundo sahihi'
      ),
      A(
        '3.3(a)',
        'Kutunga Mashairi Sahili kwa Kuzingatia Kanuni',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.3 Kuonesha stadi za awali za ubunifu wa kazi mbalimbali za Kiswahili',
        '(a) Kutunga mashairi sahili kwa kuzingatia kanuni za msingi',
        [
          'i. Kuchambua mashairi sahili na kubaini vipengele vyake (ubeti, mshororo, vina na mizani)',
          'ii. Kutunga na kuhariri shairi sahili lenye ujumbe wa maadili, elimu au mazingira',
        ],
        13,
        'Uchambuzi wa matini, Oneshombinu',
        'Diwani za mashairi sahili, kadi za vina, kinasasauti na vitu halisi',
        'Mashairi sahili yametungwa kwa kuzingatia kanuni za msingi'
      ),
      A(
        '3.3(b)',
        'Kughani Mashairi na Kuigiza Ngonjera Sahili',
        '3.0 Kuwasilisha hoja kwa mazungumzo na kwa maandishi kulingana na muktadha',
        '3.3 Kuonesha stadi za awali za ubunifu wa kazi mbalimbali za Kiswahili',
        '(b) Kughani mashairi na kuigiza ngonjera sahili kwa ufasaha',
        [
          'i. Kufanya mazoezi ya kughani mashairi sahili kwa mahadhi, kiimbo na matamshi bora',
          'ii. Kutunga na kuigiza ngonjera sahili katika vikundi mbele ya darasa kwa kujiamini',
        ],
        12,
        'Ngonjera, Igizodhima, Mchezo',
        'Diwani za mashairi sahili, kinasasauti na maleba',
        'Mashairi yameghaniwa na ngonjera sahili zimeigizwa kwa ufasaha'
      ),
    ],
  },
};
