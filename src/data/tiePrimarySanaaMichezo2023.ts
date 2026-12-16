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

const SANAA_MICHEZO_BOOK =
  'Wizara ya Elimu, Sayansi na Teknolojia (2023). Muhtasari wa Somo la Sanaa na Michezo Elimu ya Msingi Darasa la III - VI. Taasisi ya Elimu Tanzania (TET).';

export const PRIMARY_SANAA_MICHEZO_SYLLABI: Partial<Record<TieFormKey, TieFormSyllabus>> = {
  'STANDARD THREE': {
    ppw: 4,
    orient: false,
    book: SANAA_MICHEZO_BOOK,
    activities: [
      A(
        '1.1(a)',
        'Kuigiza sauti za viumbe hai na visivyo hai',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kuigiza sauti za viumbe vilivyo hai na visivyo hai',
        [
          'i. Kubaini sauti mbalimbali za viumbe hai na visivyo hai katika mazingira',
          'ii. Kuigiza sauti za viumbe hai na visivyo hai kwa kutumia mwili na sauti',
          'iii. Kuandaa na kuigiza igizo fupi lenye sauti za viumbe hai na visivyo hai',
        ],
        7,
        'Fikiri-Andika-Jozisha-Shirikisha, Ufaraguzi na Maonesho, Ujifunzaji rika',
        'Rekodi za sauti za viumbe hai na visivyo hai, barakoa, maleba na matini ya michezo ya kuigiza yanayohusu kuigiza sauti za viumbe hai na visivyo hai',
        'Stadi za uigizaji wa sauti za viumbe vilivyo hai na visivyo hai zimebainishwa kwa usahihi'
      ),
      A(
        '1.1(b)',
        'Kuimba kwa sauti moja (unison singing)',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kuimba kwa sauti moja (unison singing) kwa kuzingatia mkao na upumuaji sahihi (proper posture and breathing)',
        [
          'i. Kubaini mkao sahihi na mbinu za upumuaji wakati wa uimbaji',
          'ii. Kufanya mazoezi ya upumuaji na mkao sahihi wa kuimba',
          'iii. Kuimba nyimbo fupi kwa sauti moja kwa kuzingatia mkao na upumuaji sahihi',
        ],
        7,
        'Nyimbo za hadithi, Igizodhima, Ujifunzaji rika',
        'Matini za nyimbo fupi zenye sauti moja, nyimbo zilizorekodiwa kwa uimbaji wa sauti moja, ala za muziki, vipaza sauti',
        'Uimbaji wa sauti moja kwa kuzingatia mkao na upumuaji sahihi umefanyika kwa usahihi'
      ),
      A(
        '1.1(c)',
        'Kutumia ala za muziki kusindikiza nyimbo fupi',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kutumia ala za muziki zinazotumika katika mazingira yake kusindikiza nyimbo fupi',
        [
          'i. Kubaini ala za muziki zinazopatikana katika mazingira yake',
          'ii. Kufanya mazoezi ya kupiga ala za muziki zinazopatikana katika mazingira',
          'iii. Kutumia ala za muziki kusindikiza uimbaji wa nyimbo fupi kwa ufasaha',
        ],
        6,
        'Udadisi, Oneshombinu',
        'Matini za nyimbo fupi, nyimbo zilizorekodiwa kwa kutumia ala mbalimbali za muziki, ala za muziki zinazopatikana katika mazingira',
        'Ala za muziki zinazotumika kwenye mazingira yake zimetumika kwa usahihi kusindikiza nyimbo fupi'
      ),
      A(
        '1.2(a)',
        'Kuchora picha sahili kwa penseli',
        '1.0 Kubuni kazi za sanaa',
        '1.2 Kuchora picha',
        'Kuchora picha sahili kwa kutumia penseli',
        [
          'i. Kubaini vifaa vya kuchorea na namna ya kushika penseli kwa usahihi',
          'ii. Kuchora mistari na maumbo sahili ya vitu mbalimbali kwa penseli',
          'iii. Kuchora na kuwasilisha picha sahili za vitu vilivyo katika mazingira',
        ],
        20,
        'Maswali na Majibu, Kazimradi',
        'Picha za mfano zilizochorwa kwa penseli, matini na maumbo ya vitu mbalimbali yenye maelezo ya namna ya kuchora kwa penseli',
        'Uchoraji picha kwa kutumia penseli umefanyika kwa usahihi'
      ),
      A(
        '1.3(a)',
        'Kufinyanga maumbo sahili',
        '1.0 Kubuni kazi za sanaa',
        '1.3 Kufinyanga maumbo mbalimbali',
        'Kufinyanga maumbo sahili',
        [
          'i. Kubaini vifaa na hatua za kutayarisha udongo wa mfinyanzi',
          'ii. Kufinyanga maumbo sahili kwa kufuata hatua sahihi za ufinyanzi',
          'iii. Kukausha na kuhifadhi maumbo sahili yaliyofinyangwa kwa usalama',
        ],
        20,
        'Oneshombinu, Kazimradi',
        'Udongo, vifaa vya kutayarishia udongo, vifaa vya kuhifadhia udongo, karatasi, gundi ya maji na matini mbalimbali zinazohusu ufinyanzi',
        'Maumbo mbalimbali yamefinyangwa kwa usahihi'
      ),
      A(
        '2.1(a)',
        'Mazoezi ya wepesi na msawazo',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.1 Kumudu mazoezi ya viungo',
        'Kufanya mazoezi ya wepesi na msawazo (agility and balance)',
        [
          'i. Kufanya mazoezi ya awali ya kupasha mwili joto kabla ya mazoezi',
          'ii. Kufanya mazoezi ya wepesi kwa kutumia koni na kamba',
          'iii. Kufanya mazoezi ya msawazo kwa kutumia ubao wa usawazo na alama',
        ],
        20,
        'Oneshombinu',
        'Vifaa vya mazoezi (koni, kamba, ubao wa usawazo)',
        'Mazoezi ya wepesi na msawazo yamefanyika kwa usahihi'
      ),
      A(
        '2.2(a)',
        'Michezo ya asili: rede, chupa kichwani na kijiko',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.2 Kucheza michezo ya asili',
        'Kucheza michezo ya rede, kukimbia na chupa kichwani, kukimbia na kijiko',
        [
          'i. Kueleza na kufuata sheria za kucheza mchezo wa rede',
          'ii. Kucheza mchezo wa kukimbia na chupa kichwani kwa kuzingatia usawazo',
          'iii. Kucheza mchezo wa kukimbia na kijiko chenye limao au yai kwa usahihi',
        ],
        30,
        'Mazoezi yanayoratibiwa',
        'Mpira wa rede, kijiko, limao au yai na chupa',
        'Michezo ya rede, kukimbia na chupa kichwani na kukimbia na kijiko imechezwa kwa usahihi'
      ),
      A(
        '3.1(a)',
        'Maonesho ya kazi za sanaa ngazi ya darasa',
        '3.0 Kumudu stadi za maonesho ya kazi za sanaa na michezo',
        '3.1 Kushiriki katika maonesho ya kazi za sanaa na michezo',
        'Kufanya maonesho ya kazi za sanaa katika ngazi ya darasa',
        [
          'i. Kuandaa kazi za sanaa za kuonesha katika ngazi ya darasa',
          'ii. Kushiriki katika maonesho ya uimbaji, uigizaji, uchoraji na ufinyanzi darasani',
        ],
        10,
        'Kazimradi',
        'Video za maigizo ya majukwaani, nyimbo mbalimbali, vifaa vya sanaa',
        'Maonesho ya kazi za sanaa yamefanyika kwa usahihi'
      ),
      A(
        '3.1(b)',
        'Mashindano ya michezo ngazi ya darasa',
        '3.0 Kumudu stadi za maonesho ya kazi za sanaa na michezo',
        '3.1 Kushiriki katika maonesho ya kazi za sanaa na michezo',
        'Kushiriki katika mashindano ya michezo katika ngazi ya darasa',
        [
          'i. Kujiandaa na kufuata kanuni za mashindano ya michezo darasani',
          'ii. Kushiriki katika mashindano ya michezo ya asili na viungo katika ngazi ya darasa',
        ],
        10,
        'Kazimradi',
        'Vifaa vya michezo',
        'Mashindano ya michezo yamefanyika kwa usahihi'
      ),
    ],
  },
  'STANDARD FOUR': {
    ppw: 4,
    orient: false,
    book: SANAA_MICHEZO_BOOK,
    activities: [
      A(
        '1.1(a)',
        'Mazoezi ya mwili kwa kuigiza viumbe hai na visivyo hai',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kufanya mazoezi mbalimbali ya mwili kwa kuigiza viumbe hai na visivyo hai',
        [
          'i. Kubuni na kufanya mijongeo ya mwili inayoigiza viumbe hai na visivyo hai',
          'ii. Kuigiza matendo na sauti za viumbe hai na visivyo hai mbele ya darasa',
        ],
        7,
        'Oneshombinu, Igizodhima',
        'Barakoa, ngoma, maleba, mapambo na vifaa mbalimbali vya kuigizia',
        'Mazoezi mbalimbali ya mwili kwa kuigiza viumbe hai na visivyo hai yamefanyika kwa usahihi'
      ),
      A(
        '1.1(b)',
        'Kuimba kwa sauti moja na sauti mbili',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kuimba kwa sauti moja na sauti mbili kwa kuzingatia matamshi (diction) na toni (tone)',
        [
          'i. Kufanya mazoezi ya matamshi (diction) na toni (tone) katika uimbaji',
          'ii. Kuimba nyimbo fupi kwa sauti moja na sauti mbili kwa ufasaha',
          'iii. Kutunga na kuimba nyimbo fupi katika hadithi na igizodhima',
        ],
        7,
        'Kufuatisha, Kutunga nyimbo, Hadithi, Igizodhima',
        'Matini za nyimbo fupi zenye sauti mbili, nyimbo zilizorekodiwa na ala za muziki',
        'Uimbaji kwa sauti moja na sauti mbili kwa kuzingatia matamshi (diction) na toni (tone) umefanyika kwa usahihi'
      ),
      A(
        '1.1(c)',
        'Kusindikiza wimbo wa shule kwa ala za muziki',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kutumia ala za muziki zinazotumika katika mazingira yake kusindikiza wimbo wa shule',
        [
          'i. Kubaini na kuchagua ala za muziki za mazingira yake zinazofaa kwa wimbo wa shule',
          'ii. Kufanya mazoezi ya kupiga ala za muziki kusindikiza wimbo wa shule kwa ushirikiano',
        ],
        6,
        'Udadisi, Ujifunzaji rika',
        'Matini ya wimbo wa shule na ala za muziki',
        'Ala za muziki zimetumika kwa usahihi kusindikiza wimbo wa shule'
      ),
      A(
        '1.2(a)',
        'Kuchora picha za vitu mbalimbali kwa penseli',
        '1.0 Kubuni kazi za sanaa',
        '1.2 Kuchora picha',
        'Kuchora picha za vitu mbalimbali kwa kutumia penseli',
        [
          'i. Kubaini hatua na mbinu za kuchora picha za vitu mbalimbali kwa penseli',
          'ii. Kuchora picha za vitu mbalimbali kwa kutumia penseli za aina tofauti',
          'iii. Kuwasilisha na kujadili picha zilizochorwa kwa penseli darasani',
        ],
        20,
        'Oneshombinu, Kazimradi',
        'Vifaa vya kuchorea, penseli za aina mbalimbali na matini mbalimbali zinazohusu uchoraji wa picha',
        'Picha zimechorwa kwa usahihi kwa kutumia penseli'
      ),
      A(
        '1.3(a)',
        'Kufinyanga mfano wa kitu halisi',
        '1.0 Kubuni kazi za sanaa',
        '1.3 Kufinyanga maumbo mbalimbali',
        'Kufinyanga mfano wa kitu halisi',
        [
          'i. Kutayarisha udongo na vifaa vya kufinyangia mfano wa kitu halisi',
          'ii. Kufinyanga mfano wa kitu halisi kwa kuzingatia uwiano na umbo lake',
          'iii. Kukausha na kuonesha mifano ya vitu halisi iliyofinyangwa',
        ],
        20,
        'Oneshombinu, Kazimradi',
        'Udongo, vifaa vya kutayarishia udongo, vifaa vya kuhifadhia udongo, karatasi, gundi ya maji na matini mbalimbali zinazohusu ufinyanzi',
        'Mfano wa vitu halisi vimefinyangwa kwa usahihi'
      ),
      A(
        '2.1(a)',
        'Mazoezi ya mawasiliano ya viungo na unyumbufu',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.1 Kumudu mazoezi ya viungo',
        'Kufanya mazoezi ya kujenga mawasiliano ya viungo na unyumbufu (coordination and flexibility)',
        [
          'i. Kufanya mazoezi ya kujenga mawasiliano ya viungo kwa kutumia vifaa vya usawazo',
          'ii. Kufanya mazoezi ya unyumbufu wa viungo juu ya mkeka kwa usalama',
        ],
        20,
        'Mazoezi yanayoratibiwa',
        'Vifaa vya mazoezi (Balance pad, balance discs, balance boards na mkeka)',
        'Mazoezi ya kujenga mawasiliano ya viungo na unyumbufu yamefanyika kwa usahihi'
      ),
      A(
        '2.2(a)',
        'Michezo ya asili: kukimbia kwenye gunia na kukimbiza kuku',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.2 Kucheza michezo ya asili',
        'Kukimbia kwenye gunia na kukimbiza kuku',
        [
          'i. Kueleza na kufuata sheria za mchezo wa kukimbia kwenye gunia',
          'ii. Kucheza mchezo wa kukimbia kwenye gunia na mchezo wa kukimbiza kuku uwanjani',
        ],
        20,
        'Mazoezi yanayoratibiwa',
        'Gunia, kuku, filimbi, koni/alama',
        'Michezo ya kukimbia kwenye gunia na kukimbiza kuku imechezwa kwa usahihi'
      ),
      A(
        '2.3(a)',
        'Kucheza sarakasi',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.3 Kucheza michezo ya kisasa',
        'Kucheza sarakasi',
        [
          'i. Kubaini kanuni za usalama na vifaa vya kuchezea sarakasi',
          'ii. Kufanya mazoezi sahili ya sarakasi kwa kutumia mkeka na godoro kwa mwongozo',
        ],
        20,
        'Mazoezi yanayoratibiwa',
        'Vifaa vya sarakasi (mkeka, godoro, spring floor na kapeti)',
        'Michezo ya sarakasi imechezwa kwa usahihi'
      ),
      A(
        '3.1(a)',
        'Maonesho ya sanaa ngazi ya shule',
        '3.0 Kumudu stadi za maonesho ya kazi za sanaa na michezo',
        '3.1 Kushiriki katika maonesho ya kazi za sanaa na michezo',
        'Kufanya maonesho ya sanaa katika ngazi ya shule',
        [
          'i. Kuandaa na kupanga kazi za sanaa kwa ajili ya maonesho ya shule',
          'ii. Kushiriki kuonesha kazi za sanaa katika maonesho ya ngazi ya shule',
        ],
        10,
        'Maonesho',
        'Kazi mbalimbali za sanaa',
        'Maonesho ya kazi za sanaa yamefanyika kwa usahihi'
      ),
      A(
        '3.1(b)',
        'Mashindano ya michezo ngazi ya shule',
        '3.0 Kumudu stadi za maonesho ya kazi za sanaa na michezo',
        '3.1 Kushiriki katika maonesho ya kazi za sanaa na michezo',
        'Kushiriki katika mashindano ya michezo katika ngazi ya shule',
        [
          'i. Kujiandaa kimwili na kufuata sheria za mashindano ya michezo shuleni',
          'ii. Kushiriki katika mashindano mbalimbali ya michezo katika ngazi ya shule',
        ],
        20,
        'Kazimradi',
        'Vifaa vya michezo',
        'Mashindano ya michezo yamefanyika kwa usahihi'
      ),
    ],
  },
  'STANDARD FIVE': {
    ppw: 5,
    orient: false,
    book: SANAA_MICHEZO_BOOK,
    activities: [
      A(
        '1.1(a)',
        'Kuigiza kwa vitendo na sauti na vitendo bila sauti (mime)',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kuigiza kwa kutumia vitendo na sauti na vitendo bila sauti (mime)',
        [
          'i. Kubaini tofauti kati ya uigizaji wa vitendo na sauti na uigizaji bubu (mime)',
          'ii. Kuigiza tabia za viumbe hai na visivyo hai kwa vitendo na sauti',
          'iii. Kuigiza matukio kwa vitendo bila sauti (mime na pantomime)',
        ],
        10,
        'Oneshombinu, Uigizaji bubu (Mime and pantomime)',
        'Barakoa, ngoma, maleba, mapambo ya mwilini na zana za kuigizia (props)',
        'Tabia za viumbe hai na visivyo hai zimeigizwa kwa usahihi kwa kutumia vitendo na sauti na vitendo bila sauti'
      ),
      A(
        '1.1(b)',
        'Kuimba kwa mienendo ya muziki na uwiano wa sauti',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kuimba kwa kuzingatia mienendo ya muziki (dynamics) na uwiano wa sauti (voice balancing)',
        [
          'i. Kubaini mienendo ya muziki (dynamics) na uwiano wa sauti katika kwaya',
          'ii. Kuimba nyimbo za kizalendo na nyimbo za sauti mbili kwa uwiano mzuri wa sauti',
          'iii. Kuimba nyimbo zenye hadithi na igizodhima kwa kuzingatia mienendo ya muziki',
        ],
        10,
        'Kufuatisha, Uchunguzi, Kazimradi, Hadithi, Igizodhima',
        'Chati ya wimbo wa sauti mbili, matini za nyimbo fupi, nyimbo zilizorekodiwa, nyimbo za kizalendo za Kitanzania na ala za muziki',
        'Mienendo ya muziki (dynamics) na uwiano wa sauti (voice balancing) vimezingatiwa katika uimbaji'
      ),
      A(
        '1.1(c)',
        'Kusindikiza uimbaji wa solfege kwa ala za muziki',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        "Kutumia ala za muziki kusindikiza uimbaji wa solfege (d r m f s l t d')",
        [
          "i. Kutambua na kuimba sauti za solfege (d r m f s l t d') kwa usahihi",
          'ii. Kufanya mazoezi ya kupiga ala za muziki kwa kufuata ngazi ya sauti',
          'iii. Kutumia ala za muziki kusindikiza uimbaji wa solfege kwa ushirikiano',
        ],
        10,
        'Uchunguzi, Ujifunzaji rika, Kufuatisha',
        'Chati ya wimbo wa sauti mbili, matini za nyimbo fupi, nyimbo zilizorekodiwa, nyimbo za kizalendo za Kitanzania, ala za muziki, projekta, kompyuta na chati za alama za solfege',
        "Ala za muziki zimetumika kwa usahihi kusindikiza uimbaji wa solfege (d r m f s l t d')"
      ),
      A(
        '1.2(a)',
        'Kuchora picha zinazoonesha hisia na hali kwa penseli',
        '1.0 Kubuni kazi za sanaa',
        '1.2 Kuchora picha',
        'Kuchora picha zinazoonesha hisia na hali kwa kutumia penseli',
        [
          'i. Kubaini mbinu za kuchora picha zinazoonesha hisia na hali mbalimbali',
          'ii. Kuchora picha za vitu na watu zinazoonesha hisia na hali kwa penseli',
          'iii. Kuandaa maonesho ya darasani na kujadili picha zilizochorwa',
        ],
        20,
        'Bunguabongo, Oneshombinu, Maonesho',
        'Vifaa vya kuchorea na matini mbalimbali zinazohusu mbinu za uchoraji',
        'Picha za aina mbalimbali zimebuniwa kwa usahihi'
      ),
      A(
        '1.3(a)',
        'Kufinyanga na kuweka nakshi kwenye maumbo',
        '1.0 Kubuni kazi za sanaa',
        '1.3 Kufinyanga maumbo mbalimbali',
        'Kufinyanga na kuweka nakshi kwenye maumbo mbalimbali',
        [
          'i. Kujadili utayarishaji wa udongo na vifaa vya kuwekea nakshi',
          'ii. Kufinyanga maumbo mbalimbali na kuweka nakshi za ubunifu',
          'iii. Kukausha na kuonesha maumbo yaliyofinyangwa na kuwekewa nakshi',
        ],
        25,
        'Majadiliano, Oneshombinu, Maonesho',
        'Vifaa vya kuwekea nakshi, udongo, vifaa vya kuhifadhia udongo, vifaa vya kutayarishia udongo, karatasi, gundi ya maji na matini mbalimbali zinazohusu ufinyanzi',
        'Maumbo mbalimbali yamefinyangwa na kuwekewa nakshi kwa usahihi'
      ),
      A(
        '1.4(a)',
        'Kutengeneza vitu vyenye maumbo sahili kwa makunzi',
        '1.0 Kubuni kazi za sanaa',
        '1.4 Kutengeneza vitu kwa kutumia makunzi mbalimbali',
        'Kutumia makunzi kutengeneza vitu vyenye maumbo sahili',
        [
          'i. Kubaini na kukusanya makunzi mbalimbali yanayofaa kutengeneza vitu',
          'ii. Kutengeneza vitu vyenye maumbo sahili kwa kutumia makunzi mbalimbali',
          'iii. Kuwasilisha na kujadili matumizi ya vitu vilivyotengenezwa kwa makunzi',
        ],
        25,
        'Majadiliano',
        'Makunzi mbalimbali, vifaa vya kutengenezea vitu na matini mbalimbali',
        'Vitu vyenye maumbo sahili vimetengenezwa kwa usahihi kwa kutumia makunzi'
      ),
      A(
        '2.1(a)',
        'Mazoezi ya kujenga nguvu na kasi',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.1 Kumudu mazoezi ya viungo',
        'Kufanya mazoezi ya kujenga nguvu na kasi (strength and speed)',
        [
          'i. Kufanya mazoezi ya kupasha mwili joto kabla ya mazoezi ya nguvu na kasi',
          'ii. Kufanya mazoezi ya kujenga nguvu na kasi kwa kutumia koni, viunzi na kamba',
        ],
        25,
        'Mazoezi yanayoratibiwa',
        'Vifaa vya mazoezi (koni, filimbi, viunzi na kamba)',
        'Mazoezi ya kujenga nguvu na kasi yamefanyika kwa usahihi'
      ),
      A(
        '2.2(a)',
        'Mchezo wa asili: kuvuta kamba',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.2 Kucheza michezo ya asili',
        'Kuvuta kamba',
        [
          'i. Kueleza sheria na kanuni za usalama za mchezo wa kuvuta kamba',
          'ii. Kucheza mchezo wa kuvuta kamba katika timu kwa ushirikiano na nidhamu',
        ],
        25,
        'Mazoezi yanayoratibiwa',
        'Kamba, alama na filimbi',
        'Mchezo wa kuvuta kamba umechezwa kwa usahihi'
      ),
      A(
        '2.3(a)',
        'Kucheza mpira wa miguu na netiboli',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.3 Kucheza michezo ya kisasa',
        'Kucheza mpira wa miguu na netiboli',
        [
          'i. Kujifunza stadi za msingi na sheria za mpira wa miguu na netiboli',
          'ii. Kucheza mpira wa miguu na netiboli kwa kuzingatia sheria na ushirikiano',
        ],
        25,
        'Mazoezi yanayoratibiwa',
        'Mpira, filimbi, kadi, koni na vibendera',
        'Mpira wa miguu na netiboli zimechezwa kwa usahihi'
      ),
    ],
  },
  'STANDARD SIX': {
    ppw: 5,
    orient: false,
    book: SANAA_MICHEZO_BOOK,
    activities: [
      A(
        '1.1(a)',
        'Kutumia mbinu mbalimbali za uigizaji',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kutumia mbinu mbalimbali za uigizaji',
        [
          'i. Kujadili mbinu mbalimbali za uigizaji na namna zinavyotumika katika jamii',
          'ii. Kutunga na kuigiza igizo fupi lenye ujumbe wa kijamii kwa kutumia mbinu za uigizaji',
          'iii. Kuwasilisha na kutathmini maonesho ya uigizaji darasani',
        ],
        25,
        'Majadiliano, Maonesho',
        'Barakoa, ngoma, maleba, mapambo ya mwilini, zana za uigizaji',
        'Mbinu mbalimbali za uigizaji zimetumika kwa usahihi'
      ),
      A(
        '1.1(b)',
        'Kucheza ngoma za asili',
        '1.0 Kubuni kazi za sanaa',
        '1.1 Kumudu misingi ya uimbaji na uigizaji',
        'Kucheza ngoma za asili',
        [
          'i. Kujadili aina na mbinu za uchezaji wa ngoma za asili za Tanzania',
          'ii. Kufanya mazoezi ya kupiga ala na kucheza ngoma za asili kwa mpangilio',
          'iii. Kuonesha uchezaji wa ngoma za asili zenye ujumbe wa kijamii shuleni',
        ],
        20,
        'Majadiliano, Maonesho',
        'Ngoma, manyanga, njuga, maleba, mapambo ya mwilini, zana za kuchezea ngoma',
        'Mbinu mbalimbali za kucheza ngoma zimetumika kwa usahihi'
      ),
      A(
        '1.2(a)',
        'Kuchora picha kwa kuangalia vitu mbalimbali',
        '1.0 Kubuni kazi za sanaa',
        '1.2 Kuchora picha',
        'Kuchora picha kwa kuangalia vitu mbalimbali',
        [
          'i. Kujadili kanuni za msingi za kuchora picha kwa kuangalia vitu halisi',
          'ii. Kuchora na kupaka rangi picha za vitu mbalimbali kwa kuviangalia',
          'iii. Kuandaa maonesho ya kazi za uchoraji kwa ajili ya majadiliano',
        ],
        25,
        'Majadiliano, Oneshombinu, Maonesho',
        'Vifaa vya kuchorea na kupakia rangi, rangi za maji, maumbo na matini mbalimbali zinazohusu uchoraji',
        'Picha zimechorwa kwa usahihi kwa kuangalia vitu mbalimbali'
      ),
      A(
        '2.1(a)',
        'Mazoezi ya ustahimilivu (endurance)',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.1 Kumudu mazoezi ya viungo',
        'Kufanya mazoezi ya ustahimilivu (endurance)',
        [
          'i. Kufanya mazoezi ya awali ya kuandaa mwili kwa mazoezi ya ustahimilivu',
          'ii. Kufanya mazoezi ya ustahimilivu kama kuruka kamba na kukimbia kwa muda uliopangwa',
        ],
        25,
        'Mazoezi yanayoratibiwa',
        'Vifaa vya mazoezi (kamba ya kuruka, trade mill, saa ya michezo)',
        'Mazoezi ya ustahimilivu yamefanyika kwa usahihi'
      ),
      A(
        '2.2(a)',
        'Michezo ya kuruka chini na juu',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.2 Kucheza michezo ya asili',
        'Kucheza michezo ya kuruka ya chini na juu',
        [
          'i. Kujifunza hatua za msingi na kanuni za usalama za kuruka chini na kuruka juu',
          'ii. Kufanya mazoezi na kucheza michezo ya kuruka chini na kuruka juu uwanjani',
        ],
        25,
        'Mazoezi yanayoratibiwa',
        'Uwanja wa kurukia, futikamba, nguo za michezo, filimbi, vibendera, saa ya michezo, kibao cha kurukia, kihunzi, godoro',
        'Michezo ya kuruka chini na juu imechezwa kwa usahihi'
      ),
      A(
        '2.3(a)',
        'Michezo ya kukimbia (riadha)',
        '2.0 Kuimarisha afya, stadi na ushindani',
        '2.3 Kucheza michezo mikubwa',
        'Kucheza michezo ya kukimbia',
        [
          'i. Kujifunza mbinu za kuanza, kukimbia na kumaliza mbio fupi na za kati',
          'ii. Kushiriki katika mazoezi na mashindano ya michezo ya kukimbia kwa kufuata kanuni',
        ],
        25,
        'Mazoezi yanayoratibiwa',
        'Eneo la kukimbilia, filimbi, vibendera, saa ya michezo, kamba, chokaa, nguo za michezo',
        'Michezo ya kukimbia imechezwa kwa usahihi'
      ),
    ],
  },
};
