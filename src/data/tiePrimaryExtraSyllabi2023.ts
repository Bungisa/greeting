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
  return {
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
  };
}

/**
 * Official TIE (2023) Geography and the Environment Syllabus for Primary Education Standard III – VI
 * ISBN: 978-9987-09-859-0 | 4 periods of 40 minutes per week (Standard III – VI)
 */
export const PRIMARY_GEOGRAPHY_ENVIRONMENT_SYLLABI: Partial<Record<TieFormKey, TieFormSyllabus>> = {
  'STANDARD THREE': {
    ppw: 4,
    orient: false,
    book: 'Ministry of Education, Science and Technology (2023). Geography and the Environment Syllabus for Primary Education Standard III – VI. Tanzania Institute of Education.',
    activities: [
      A(
        '1.1(a)',
        'Concept of Geography and the Environment',
        '1.0 Demonstrate mastery of an elementary knowledge of maps and the solar system',
        '1.1 Use maps in daily life',
        'Explain the concept of geography and the environment (meaning, their relationship and significance)',
        [
          'i. Explain the meaning of geography and the environment using local school and home examples.',
          'ii. Examine case studies illustrating the relationship between geography and the environment.',
          'iii. Discuss and explain the significance of studying geography and the environment to the community.',
        ],
        30,
        'Brainstorming, Case study, Questions and Answers, Online or library study',
        'Text and flash loaded with the content on the concept of geography and environment',
        'The concept of geography and environment is correctly explained'
      ),
      A(
        '2.1(a)',
        "Concept of the Earth's Relief",
        "2.0 Demonstrate mastery of an elementary knowledge of the earth's relief and the available resources",
        "2.1 Demonstrate an elementary understanding of the earth's relief",
        "Explain the concept of the earth's relief (meaning, main features—mountain, hills, plateaus, plains, basins and their distribution)",
        [
          "i. Explain the meaning of the earth's relief and identify main relief features (mountains, hills, plateaus, plains and basins).",
          "ii. Use topographical maps, photographs and drawings to discuss the distribution of the earth's main relief features.",
          "iii. Observe the surrounding school and community environment to identify local earth's relief features.",
        ],
        42,
        'Questions and Answers, Discussion, Observation',
        "Topographical maps, various photographs and drawings showing the earth's relief",
        "The concept of the earth's relief is well explained"
      ),
      A(
        '3.1(a)',
        'Human Activities and Environmental Conservation',
        '3.0 Demonstrate mastery of an elementary knowledge of environmental conservation',
        '3.1 Demonstrate an elementary understanding of environmental conservation',
        '(a) Explain the relationship between human activities and environmental conservation (Agriculture, fishing, lumbering, livestock keeping and mining)',
        [
          'i. Explain the meaning of environment, human activities and environmental conservation.',
          'ii. Discuss how agriculture, fishing, lumbering, livestock keeping and mining relate to environmental conservation.',
          'iii. Observe human activities around school and home environments and explain their effects on environmental conservation.',
        ],
        36,
        'Questions and Answers, Discussion, Observation',
        'Short videos and documentaries that show incidents of real-life examples on how human activities affect the environment',
        'The relationship between human activities and environmental conservation is accurately explained'
      ),
      A(
        '3.1(b)',
        'Methods of Protecting the Environment',
        '3.0 Demonstrate mastery of an elementary knowledge of environmental conservation',
        '3.1 Demonstrate an elementary understanding of environmental conservation',
        '(b) Describe methods of protecting environment (planting flowers and trees/lawn grass and various ways to tackle waste in the environment)',
        [
          'i. Describe practical methods of protecting the environment including tree, flower and lawn grass planting.',
          'ii. Identify and explain appropriate waste management and disposal methods in school and home surroundings.',
          'iii. Visit well-protected environments and perform practical planting and waste management activities.',
        ],
        34,
        'Questions and answers, Online or library study, Field Study and Observation, Practical work',
        'Short videos and documentaries that show real-life examples on methods of protecting environment',
        'Methods of protecting environment are accurately described'
      ),
    ],
  },
  'STANDARD FOUR': {
    ppw: 4,
    orient: false,
    book: 'Ministry of Education, Science and Technology (2023). Geography and the Environment Syllabus for Primary Education Standard III – VI. Tanzania Institute of Education.',
    activities: [
      A(
        '1.1(a)',
        'Four and Eight Main Cardinal Points of the Earth',
        '1.0 Demonstrate mastery of an elementary knowledge of maps and the solar system',
        '1.1 Use maps in daily life',
        '(a) Show the direction of different objects using the four and eight main cardinal points of the earth (recognise four cardinal points, draw four cardinal points, use four cardinal points to show directions, recognise eight cardinal points, use eight cardinal points to show direction)',
        [
          'i. Recognise and draw the four main cardinal points of the earth (North, South, East and West).',
          'ii. Recognise and draw the eight cardinal points of the earth using compasses and simple models.',
          'iii. Use the four and eight cardinal directions to show locations of objects and areas in the school and community.',
        ],
        30,
        'Questions and Answers, Practical work',
        'Compass directions, models, simple maps and globes',
        'Directions of different objects are shown using the four and eight cardinal points of the earth'
      ),
      A(
        '1.1(b)',
        'Concept of a Map',
        '1.0 Demonstrate mastery of an elementary knowledge of maps and the solar system',
        '1.1 Use maps in daily life',
        '(b) Explain the concept of map (meaning, characteristics and significance)',
        [
          'i. Explain the meaning of a map and identify its essential characteristics and symbols.',
          'ii. Discuss and present the significance of maps in everyday life.',
        ],
        13,
        'Questions and Answers, Group activities',
        'Simple maps, charts containing various map symbols',
        'The concept of map is correctly explained'
      ),
      A(
        '1.1(c)',
        'Drawing a Simple Map of the Classroom',
        '1.0 Demonstrate mastery of an elementary knowledge of maps and the solar system',
        '1.1 Use maps in daily life',
        '(c) Draw a simple map to show the classroom environment',
        [
          'i. Identify items and spatial arrangements inside the classroom environment.',
          'ii. Draw a neat simple map representing the classroom environment with appropriate symbols and labels.',
        ],
        21,
        'Questions and Answers, Practical work',
        'Simple maps, drawing paper, pencils, rulers and classroom objects',
        'A simple map to show the classroom environment is correctly drawn'
      ),
      A(
        '1.1(d)',
        'Drawing Simple Maps of School, Ward, District, Region and Tanzania',
        '1.0 Demonstrate mastery of an elementary knowledge of maps and the solar system',
        '1.1 Use maps in daily life',
        '(d) Draw simple maps of the school, ward, district, region and Tanzania',
        [
          'i. Discuss key features and steps for drawing simple maps of the school, ward and district.',
          'ii. Practise drawing simple maps of the school, ward, district, region and Tanzania accurately.',
        ],
        34,
        'Discussion, Practical work',
        'Simple school, ward, district, region and Tanzania maps',
        'Simple maps of school, ward, district, region and Tanzania are correctly drawn'
      ),
      A(
        '1.1(e)',
        'Using Simple Maps for Location, Direction, Distance & Instructions',
        '1.0 Demonstrate mastery of an elementary knowledge of maps and the solar system',
        '1.1 Use maps in daily life',
        '(e) Use a simple map in determining a location, direction, distance and giving and following instructions',
        [
          'i. Explain uses of simple maps in determining location, direction and distance in everyday life.',
          'ii. Practise using simple maps and compass directions to give and follow location and distance instructions.',
        ],
        23,
        'Questions and Answers, Practical work',
        'Compass directions, measuring tapes and maps',
        'Simple maps in determining direction, distance, giving and following instructions are correctly used'
      ),
      A(
        '1.1(f)',
        "Map of Tanzania: Administrative Boundaries & Earth's Relief",
        '1.0 Demonstrate mastery of an elementary knowledge of maps and the solar system',
        '1.1 Use maps in daily life',
        "(f) Use map of Tanzania to show administrative boundaries (regions) and earth's relief (mountains, valleys, great rivers, lakes and oceans)",
        [
          'i. Identify administrative boundaries (regions) on the map of Tanzania.',
          "ii. Locate major earth's relief features (mountains, valleys, great rivers, lakes and the Indian Ocean) on the map of Tanzania.",
          "iii. Draw a map of Tanzania clearly showing administrative regions and major earth's relief features.",
        ],
        33,
        'Questions and Answers, Presentation, Practical work',
        "Map of Tanzania showing administrative boundaries and earth's relief",
        "Map of Tanzania that show administrative boundaries (regions) and earth's relief correctly used"
      ),
    ],
  },
  'STANDARD FIVE': {
    ppw: 4,
    orient: false,
    book: 'Ministry of Education, Science and Technology (2023). Geography and the Environment Syllabus for Primary Education Standard III – VI. Tanzania Institute of Education.',
    activities: [
      A(
        '1.1(a)',
        'Distribution of Major Natural Resources of Tanzania',
        "1.0 Demonstrate mastery of an elementary knowledge of the earth's relief and the available resources",
        '1.1 Demonstrate an elementary understanding of the major natural resources of Tanzania',
        'Describe the distribution of the major natural resources of Tanzania',
        [
          'i. Identify natural resources available in the local society through field observation and reading.',
          'ii. Describe and locate the distribution of major natural resources across Tanzania using resource maps.',
        ],
        22,
        'Field Observation, Library and online study, Discussion',
        'Map showing the distribution of the major natural resources of Tanzania',
        'Distribution of the major natural resources of Tanzania are well explained'
      ),
      A(
        '1.2(a)',
        'Relationship Between Natural Resources Distribution and Development',
        "1.0 Demonstrate mastery of an elementary knowledge of the earth's relief and the available resources",
        '1.2 Demonstrate an elementary understanding of the relationship between natural resources and development',
        '(a) Describe the relationship between the distribution of natural resources and development (forestry: tourism, beekeeping, logging; rivers/lakes/sea: fishing, transport, agriculture; land: agriculture, pastoralism and mining)',
        [
          'i. Explain how forestry resources (tourism, beekeeping, logging) and water bodies (fishing, transport, agriculture) contribute to development.',
          'ii. Analyse case studies relating land resources (agriculture, pastoralism and mining) to socio-economic development in Tanzania.',
        ],
        20,
        'Questions and answers, Case study, Discussion',
        'Text with content on the relationship between the distribution of natural resources and development',
        'The relationship between the distribution of natural resources and development is clearly described'
      ),
      A(
        '2.1(a)',
        'Geographical Factors Influencing Population Distribution',
        '2.0 Demonstrate mastery of an elementary knowledge of human geography',
        '2.1 Demonstrate an elementary understanding of the relationship between population distribution and resource utilisation',
        '(a) Describe the geographical factors that influence population distribution',
        [
          'i. Identify geographical factors (climate, relief, soil fertility, water availability, natural resources) influencing population distribution.',
          'ii. Discuss population charts to explain why some areas are densely populated while others are sparsely populated.',
        ],
        22,
        'Questions and answers, Discussion',
        'Population charts',
        'Geographical factors that influence population distribution are well explained'
      ),
      A(
        '2.1(b)',
        'Population Distribution, Resource Utilisation & Environmental Conservation',
        '2.0 Demonstrate mastery of an elementary knowledge of human geography',
        '2.1 Demonstrate an elementary understanding of the relationship between population distribution and resource utilisation',
        '(b) Describe the relationship between population distribution, resource utilisation and environmental conservation',
        [
          'i. Discuss in groups how population distribution affects resource utilisation and environmental conservation.',
          'ii. Present group findings on sustainable ways to balance population needs, resource use and environmental protection.',
        ],
        22,
        'Group discussion',
        'Video and chart showing the relationship between population distribution, resource utilisation and environmental conservation',
        'The relationship between population distribution, resource utilisation and environmental conservation are well described'
      ),
      A(
        '3.1(a)',
        'Concept of Weather, Elements and Weather Instruments',
        '3.0 Demonstrate mastery of an elementary knowledge of environmental conservation',
        '3.1 Demonstrate an elementary understanding of the concept of climate and its relationship with economic activities',
        '(a) Explain the concept of weather (meaning, elements of weather, and instruments used to measure and record weather elements)',
        [
          'i. Explain the meaning of weather and describe its key elements (temperature, humidity, rainfall, wind and atmospheric pressure).',
          'ii. Observe and discuss standard instruments used to measure and record each weather element.',
        ],
        22,
        'Brainstorming, Discussion, Observation',
        'Video loaded with contents regarding concept of weather and various weather instruments',
        'The concept of weather is clearly explained'
      ),
      A(
        '3.1(b)',
        'Measuring and Recording Weather Elements',
        '3.0 Demonstrate mastery of an elementary knowledge of environmental conservation',
        '3.1 Demonstrate an elementary understanding of the concept of climate and its relationship with economic activities',
        '(b) Measure and record temperature, humidity, rain, wind and pressure',
        [
          'i. Practise observing, reading and recording temperature, humidity, rainfall, wind and pressure using weather instruments.',
          'ii. Conduct a field visit to a nearby meteorological station or school weather corner to record weather observations accurately.',
        ],
        22,
        'Observation, Field trip',
        'Various weather instruments',
        'The temperature, humidity, rain, wind and pressure are measured and recorded correctly'
      ),
      A(
        '3.1(c)',
        'Relationship Between Weather and Economic Activities',
        '3.0 Demonstrate mastery of an elementary knowledge of environmental conservation',
        '3.1 Demonstrate an elementary understanding of the concept of climate and its relationship with economic activities',
        '(c) Describe the relationship between weather and economic activities',
        [
          'i. Explain how daily and seasonal weather conditions influence farming, fishing, livestock keeping, transport and trade.',
          'ii. Discuss strategies communities use to adapt economic activities to changing weather patterns.',
        ],
        22,
        'Questions and answers, Discussion',
        'Text with content on the relationship between weather and economic activities',
        'The relationship between weather and economic activities is clearly explained'
      ),
    ],
  },
  'STANDARD SIX': {
    ppw: 4,
    orient: false,
    book: 'Ministry of Education, Science and Technology (2023). Geography and the Environment Syllabus for Primary Education Standard III – VI. Tanzania Institute of Education.',
    activities: [
      A(
        '1.1(a)',
        'Concept of the Solar System',
        '1.0 Demonstrate mastery of an elementary knowledge of maps and the solar system',
        '1.1 Demonstrate an elementary understanding of the solar system',
        'Describe the concept solar system (meaning, importance, the planets and their arrangement and other heavenly bodies)',
        [
          'i. Explain the meaning and importance of the solar system and identify the sun, planets and other heavenly bodies.',
          'ii. Describe the arrangement and characteristics of planets in the solar system using models and animations.',
          'iii. Draw and label a diagram of the solar system and explain the arrangement of its bodies individually.',
        ],
        36,
        'Questions and answers, Practical work',
        'Models of solar system, solar system diagrams, cartoons/animation showing the arrangements of the planets',
        'The concept of solar system is correctly described'
      ),
      A(
        '2.1(a)',
        "Relationship Between Earth's Relief and Natural Vegetation",
        "2.0 Demonstrate mastery of an elementary knowledge of the earth's relief and available resources",
        "2.1 Identify features of the earth's relief",
        "Explain the relationship between the earth's relief and natural vegetation",
        [
          "i. Identify major earth's relief features and types of natural vegetation using geographical maps.",
          "ii. Discuss and explore through a study tour how earth's relief influences natural vegetation in the surrounding environment.",
        ],
        24,
        'Question and answers, Discussion, Study tour',
        "Maps showing relationship between the earth's relief and natural vegetation",
        "The relationship between earth's relief and natural vegetation is correctly explained"
      ),
      A(
        '3.1(a)',
        'Importance of Population and Settlements Data',
        '3.0 Demonstrate mastery of an elementary knowledge of human geography',
        '3.1 Demonstrate an elementary understanding of the sources of population and settlements data',
        '(a) Describe the importance of population and settlements data',
        [
          'i. Explain the meaning of population and settlements data using local community examples.',
          'ii. Describe the importance of population and settlements data in national planning, social services and resource allocation.',
        ],
        20,
        'Questions and answers',
        'Video of the contents of population and settlements data',
        'The importance of population and settlements data is correctly described'
      ),
      A(
        '3.1(b)',
        'Sources of Population and Settlements Data',
        '3.0 Demonstrate mastery of an elementary knowledge of human geography',
        '3.1 Demonstrate an elementary understanding of the sources of population and settlements data',
        '(b) Describe the sources of population and settlements data (census: meaning, types, characteristics and importance; registration of births and deaths; and immigration records)',
        [
          'i. Discuss major sources of population and settlements data including census, vital registration (births and deaths) and immigration records.',
          'ii. Explain the meaning, types, characteristics and importance of census with insights from a resourceful guest speaker.',
        ],
        16,
        'Discussion, Guest Speaker',
        'Population and settlements data charts, sample census materials and video clips',
        'The sources of population and settlements data are correctly explained'
      ),
      A(
        '4.1(a)',
        'Concept of Climate and Factors Affecting It',
        '4.0 Demonstrate mastery of an elementary knowledge of environmental conservation',
        '4.1 Demonstrate an elementary understanding of the concept of climate and its relationship with economic activities',
        '(a) Explain the concept of climate and factors that affect it',
        [
          'i. Explain the concept of climate and distinguish climate from daily weather using climatic data charts.',
          'ii. Analyse natural and human factors affecting climate through case studies and group discussions.',
        ],
        20,
        'Questions and answers, Case study, Discussion',
        'Climatic maps, chart showing climatic data',
        'The concept of climate and factors that affect it are correctly explained'
      ),
      A(
        '4.1(b)',
        'Climate, Population Distribution and Economic Activities',
        '4.0 Demonstrate mastery of an elementary knowledge of environmental conservation',
        '4.1 Demonstrate an elementary understanding of the concept of climate and its relationship with economic activities',
        '(b) Describe the relationship between climate, population distribution and economic activities',
        [
          'i. Analyse climatic maps and case studies to explain how climate influences population distribution and economic activities.',
          'ii. Explore through discussion and study tour how local economic activities respond to climatic conditions.',
        ],
        20,
        'Brainstorming, Case study, Discussion, Study tour',
        'Climatic maps, charts showing climatic data and video showing relationship between climate, population distribution and economic activities',
        'The relationship between climate, population distribution and economic activities is correctly described'
      ),
    ],
  },
};

/**
 * Official TIE (2023) Arts and Sports Syllabus for Primary Education Standard III – VI
 * ISBN: 978-9987-09-857-6 | Std III–IV: 4 periods/week; Std V–VI: 5 periods/week
 */
export const PRIMARY_ARTS_SPORTS_SYLLABI: Partial<Record<TieFormKey, TieFormSyllabus>> = {
  'STANDARD THREE': {
    ppw: 4,
    orient: false,
    book: 'Ministry of Education, Science and Technology (2023). Arts and Sports Syllabus for Primary Education Standard III – VI. Tanzania Institute of Education.',
    activities: [
      A(
        '1.1(a)',
        'Imitating Sounds of Living and Non-Living Things',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(a) Imitate various sounds of living and non-living things',
        [
          'i. Identify and imitate sounds of living and non-living things using Think-Write-Pair-Share activities.',
          'ii. Improvise and act out short plays using body, voice and imagination in peer groups.',
        ],
        7,
        'Think-Write-Pair-Share, Improvisation and Exhibition, Peer learning',
        'Recorded voices of living and non-living things, masks, costumes and drama scripts about sounds of living and non-living things',
        'Acting skills are correctly identified'
      ),
      A(
        '1.1(b)',
        'Singing in Unison with Proper Posture and Breathing',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(b) Sing in unison considering proper posture and breathing',
        [
          'i. Practise proper singing posture and breath control actions through role play.',
          'ii. Sing narrative and favourite songs in unison with peers applying correct posture and breathing.',
        ],
        7,
        'Story songs, Role play, Peer-learning',
        'Short music scores, recorded songs, musical instruments, microphones',
        'Singing in unison considering proper posture and breathing is performed correctly'
      ),
      A(
        '1.1(c)',
        'Accompanying Short Songs with Local Musical Instruments',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(c) Use musical instruments found in their environment to accompany short songs',
        [
          'i. Explore and try out various musical instruments found in the local environment.',
          'ii. Play local musical instruments accurately to accompany short songs.',
        ],
        6,
        'Inquiry, Demonstration',
        'Short music scores, recorded songs, musical instruments found in their environment, microphones, computers, smartphones and radios',
        'Musical instruments found in their environment are used correctly to accompany short songs'
      ),
      A(
        '1.2(a)',
        'Drawing Images of Various Objects Using a Pencil',
        '1.0 Create works of art',
        '1.2 Create images',
        'Draw images of various objects using a pencil',
        [
          'i. Identify basic pencil drawing tools and techniques from sample pencil illustrations.',
          'ii. Practise drawing clear images of various everyday objects using pencils in manageable groups.',
        ],
        20,
        'Project',
        'Drawing tools and various pictures drawn in pencils, textual sources depicting how to draw using pencils',
        'Images of various objects are well drawn using pencils'
      ),
      A(
        '1.3(a)',
        'Creating Simple Shapes by Modelling',
        '1.0 Create works of art',
        '1.3 Create various shapes',
        'Create simple shapes',
        [
          'i. Identify clay preparation materials and step-by-step procedures for creating simple shapes.',
          'ii. Model simple shapes accurately using clay and shape-modelling tools in manageable groups.',
        ],
        20,
        'Demonstration, Project',
        'Clay soil, clay preparation tools, shape-modelling tools, papers, glue, tools for keeping clay-soil and various texts on modelling shapes',
        'Simple shapes are created correctly'
      ),
      A(
        '2.1(a)',
        'Performing Agility and Balance Exercises',
        '2.0 Improve health, skills, and competitiveness',
        '2.1 Demonstrate mastery of physical exercises',
        'Perform agility and balance exercises',
        [
          'i. Observe safety rules and step-by-step demonstrations of agility and balance exercises.',
          'ii. Perform guided agility and balance exercises using cones, ropes, balance boards and mats.',
        ],
        20,
        'Demonstration',
        'Cone, rope, balance board, mats, whistle and playground',
        'Agility and balance exercises are well performed'
      ),
      A(
        '2.2(a)',
        'Traditional Games: Rede, Bottle-on-Head & Spoon Race',
        '2.0 Improve health, skills, and competitiveness',
        '2.2 Play traditional games',
        'Play rede, running with a bottle on the head and running with a spoon',
        [
          'i. Practise playing rede observing basic game rules, teamwork and playground safety.',
          'ii. Practise running with a bottle on the head and running with a spoon carrying a lemon or egg.',
        ],
        30,
        'Guided practice',
        'Rede ball, spoon, lemon or egg, bottle and playground',
        'Rede, running with a bottle on the head and running with a spoon are well played'
      ),
      A(
        '3.1(a)',
        'Participating in Class-Level Art Exhibitions',
        '3.0 Demonstrate mastery of exhibition skills in arts and sports',
        '3.1 Participate in sports and arts exhibitions',
        '(a) Participate in various art exhibitions at the class level',
        [
          'i. Select, arrange and showcase pupil artworks in class-level art exhibitions.',
          'ii. Present and appreciate artworks displayed by classmates in manageable groups.',
        ],
        10,
        'Project',
        'Works of art',
        'Participation in various art exhibitions is well done'
      ),
      A(
        '3.1(b)',
        'Participating in Class-Level Sports Competitions',
        '3.0 Demonstrate mastery of exhibition skills in arts and sports',
        '3.1 Participate in sports and arts exhibitions',
        '(b) Participate in various sports competitions at the class level',
        [
          'i. Organise manageable teams and prepare playground equipment for class-level sports competitions.',
          'ii. Participate actively and fairly in class-level sports competitions observing rules and sportsmanship.',
        ],
        20,
        'Project',
        'Sports equipment, playgrounds, sport watches and whistles',
        'Participation in sports competitions is well done'
      ),
    ],
  },
  'STANDARD FOUR': {
    ppw: 4,
    orient: false,
    book: 'Ministry of Education, Science and Technology (2023). Arts and Sports Syllabus for Primary Education Standard III – VI. Tanzania Institute of Education.',
    activities: [
      A(
        '1.1(a)',
        'Body Movements Imitating Living and Non-Living Things',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(a) Perform various body movements by imitating living and non-living things',
        [
          'i. Demonstrate expressive body movements imitating living and non-living things.',
          'ii. Role-play voices and actions of living and non-living things from the environment before classmates.',
        ],
        7,
        'Demonstration, Role play',
        'Masks, ngoma, costumes and various props used in acting',
        'Various artistic exercises by improvising living and non-living things are well performed'
      ),
      A(
        '1.1(b)',
        'Singing in Unison and Two-Part Harmony (Diction & Tone)',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(b) Sing in unison and in two-part harmony based on diction and tone',
        [
          'i. Imitate and sing songs in unison applying clear diction and accurate tone.',
          'ii. Practise two-part harmony singing through spontaneous song composition, storytelling and role-based songs.',
        ],
        7,
        'Imitation, Song composition, Storytelling, Role play',
        'Short music scores, recorded songs and musical instruments',
        'Singing in unison and in two-part harmony based on diction and tone is performed correctly'
      ),
      A(
        '1.1(c)',
        'Accompanying the School Song with Local Musical Instruments',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(c) Use musical instruments found in their environment to accompany the school song',
        [
          'i. Practise playing musical instruments found in the school environment through inquiry and peer learning.',
          'ii. Accompany the school song rhythmically using local musical instruments.',
        ],
        6,
        'Inquiry, Peer-learning',
        'A music score for the school song and musical instruments',
        'Musical instruments found in their environment are used correctly to accompany the school song'
      ),
      A(
        '1.2(a)',
        'Creating Images of Objects Using a Pencil',
        '1.0 Create works of art',
        '1.2 Create images',
        'Create images of various objects using a pencil',
        [
          'i. Demonstrate step-by-step pencil sketching and shading techniques for everyday objects.',
          'ii. Create neat pencil images of various objects in manageable project groups.',
        ],
        20,
        'Demonstration, Project',
        'Drawing equipment, pencils and textual sources depicting how to create images using pencils',
        'Images are correctly created using pencils'
      ),
      A(
        '1.3(a)',
        'Creating Shapes Based on Real Objects',
        '1.0 Create works of art',
        '1.3 Create various shapes',
        'Create shapes based on real objects',
        [
          'i. Identify modelling steps and tools for shaping clay and paper models based on real objects.',
          'ii. Model shapes of real objects accurately in manageable groups.',
        ],
        20,
        'Demonstration, Project',
        'Clay, clay preparation equipment, modelling equipment, shapes, papers, glue, clay storage devices, real objects and various textual and pictorial sources on modelling',
        'A shape of an object is correctly created'
      ),
      A(
        '2.1(a)',
        'Performing Coordination and Flexibility Exercises',
        '2.0 Improve health, skills and competitiveness',
        '2.1 Demonstrate mastery of physical exercises',
        'Perform coordination and flexibility exercises',
        [
          'i. Practise guided body coordination drills using balance pads, discs and balance boards.',
          'ii. Perform safe flexibility and stretching exercises on mats and the playground.',
        ],
        20,
        'Guided practice',
        'Balance pad, balance discs, balance boards and mat, whistle and playground',
        'Coordination and flexibility exercises are well performed'
      ),
      A(
        '2.2(a)',
        'Traditional Games: Sack-Race and Chicken Chase',
        '2.0 Improve health, skills and competitiveness',
        '2.2 Play traditional games',
        'Play sack-race and chicken chase games',
        [
          'i. Practise sack-race techniques, balance and fair-play rules in guided groups.',
          'ii. Play chicken chase traditional games safely observing boundaries and team coordination.',
        ],
        20,
        'Guided practice',
        'Sack, chicken/target marker, whistle and cone or mark',
        'Sack-race and chicken chase games are well played'
      ),
      A(
        '2.3(a)',
        'Playing Acrobatics',
        '2.0 Improve health, skills and competitiveness',
        '2.3 Play modern sports',
        'Play acrobatics',
        [
          'i. Practise safety preparation, warm-up and basic mat balances for acrobatics.',
          'ii. Perform guided elementary acrobatic skills accurately on mats and carpets.',
        ],
        20,
        'Guided practice',
        'Acrobatics equipment; mat, spring floor and carpet',
        'Acrobatics are well performed'
      ),
      A(
        '3.1(a)',
        'School-Level Art Exhibitions',
        '3.0 Demonstrate mastery of exhibition skills in arts and sports',
        '3.1 Participate in sports and arts exhibitions',
        '(a) Participate in various art exhibitions at the school level',
        [
          'i. Curate and display finished pupil artworks for school-level art exhibitions.',
          'ii. Explain artistic choices and respond to peer feedback during the school exhibition.',
        ],
        10,
        'Exhibition',
        'Various works of art',
        'Arts exhibitions are well done'
      ),
      A(
        '3.1(b)',
        'School-Level Sports Competitions',
        '3.0 Demonstrate mastery of exhibition skills in arts and sports',
        '3.1 Participate in sports and arts exhibitions',
        '(b) Participate in various sports competitions at the school level',
        [
          'i. Prepare sports equipment and teams for school-level sports competitions.',
          'ii. Participate actively and competitively in school-level sports events observing fair play.',
        ],
        10,
        'Exhibition',
        'Sports equipment',
        'Sports competitions are well done'
      ),
    ],
  },
  'STANDARD FIVE': {
    ppw: 5,
    orient: false,
    book: 'Ministry of Education, Science and Technology (2023). Arts and Sports Syllabus for Primary Education Standard III – VI. Tanzania Institute of Education.',
    activities: [
      A(
        '1.1(a)',
        'Acting With or Without Vocalization (Mime & Pantomime)',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(a) Act with or without vocalization',
        [
          'i. Practise acting out attributes of living and non-living things with clear vocalization and gestures.',
          'ii. Perform mime and pantomime actions without vocalization accompanied by music.',
        ],
        10,
        'Demonstration, Mime and pantomime',
        'Masks, ngoma, costumes, makeups and various props used in acting',
        'Attributes of living and non-living things with or without vocalization are accurately acted'
      ),
      A(
        '1.1(b)',
        'Singing Based on Musical Dynamics and Voice Balancing',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(b) Sing songs based on musical dynamics and voice balancing',
        [
          'i. Observe choirs and imitate singing techniques highlighting musical dynamics and voice balancing.',
          'ii. Perform Tanzanian patriotic and story songs in at least two-part harmony with balanced voices.',
        ],
        10,
        'Imitation, Exploration, Project, Storytelling, Role play',
        'A chart with a two-part harmony song, short music scores, recorded songs, Tanzanian patriotic songs and musical instruments',
        'Singing based on musical dynamics and voice balancing is correctly performed'
      ),
      A(
        '1.1(c)',
        "Accompanying Solfege Singing (d r m f s l t d') with Instruments",
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        "(c) Use musical instruments to accompany solfege singing (d r m f s l t d')",
        [
          'i. Explore audio/video examples and practise playing musical scales through peer learning and imitation.',
          "ii. Play musical instruments accurately to accompany solfege singing (d r m f s l t d').",
        ],
        10,
        'Exploration, Peer-learning, Imitation',
        'A chart with two-part harmony songs, short music scores, recorded songs, Tanzanian patriotic songs, musical instruments, projectors, computers and solfege charts',
        "Musical instruments are used correctly to accompany solfege singing (d r m f s l t d')"
      ),
      A(
        '1.2(a)',
        'Drawing Expressive Images of Feelings and Situations',
        '1.0 Create works of art',
        '1.2 Create images',
        'Draw images that express feelings and situations using a pencil',
        [
          'i. Select appropriate drawing materials and demonstrate pencil techniques for expressing feelings and situations.',
          'ii. Draw expressive pencil artworks and exhibit them for constructive class discussion.',
        ],
        20,
        'Demonstration, Exhibition',
        'Drawing equipment and various pictures and textual sources depicting drawing techniques',
        'Images and shapes of various objects are appropriately created'
      ),
      A(
        '1.3(a)',
        'Creating and Decorating Various Modelled Shapes',
        '1.0 Create works of art',
        '1.3 Create various shapes',
        'Create and decorate various shapes',
        [
          'i. Discuss suitable modelling soil, preparation tools and drying methods for modelled shapes.',
          'ii. Model, dry, decorate and showcase various artistic shapes for class discussion.',
        ],
        25,
        'Discussion, Demonstration, Exhibition',
        'Decoration equipment, soil storing devices, soil preparation equipment, papers, glue, modelling equipment and textual sources depicting modelling techniques',
        'Various shapes are modelled and decorated precisely'
      ),
      A(
        '1.4(a)',
        'Creating Objects Using Unconventional Materials',
        '1.0 Create works of art',
        '1.4 Create objects by using various unconventional materials',
        'Use unconventional materials to create objects with simple shapes',
        [
          'i. Identify suitable unconventional materials from the environment and discuss methods for crafting simple shapes.',
          'ii. Design and create functional and artistic objects with simple shapes using unconventional materials.',
        ],
        25,
        'Discussion, Practical work',
        'Various unconventional materials for creating objects',
        'Various objects with simple shapes are well created'
      ),
      A(
        '2.1(a)',
        'Exercises for Building Strength and Speed',
        '2.0 Improve health, skills, and competitiveness',
        '2.1 Demonstrate mastery of physical exercises',
        'Perform exercises for building strength and speed',
        [
          'i. Practise guided strength-building physical exercises safely using ropes and playground stations.',
          'ii. Perform guided speed and hurdle sprint drills using cones, whistles and sport watches.',
        ],
        25,
        'Guided practice',
        'Cone, rope, hurdle, whistle, playground and sport watches',
        'Exercises for strength and speed are correctly performed'
      ),
      A(
        '2.2(a)',
        'Playing Tug of War',
        '2.0 Improve health, skills, and competitiveness',
        '2.2 Play traditional games',
        'Play tug of war',
        [
          'i. Practise grip, stance, team rhythm and safety rules for tug of war.',
          'ii. Compete in guided tug of war matches observing start/stop whistle signals and fair play.',
        ],
        25,
        'Guided practice',
        'String/rope, mark and whistle',
        'Tug of war games are correctly played'
      ),
      A(
        '2.3(a)',
        'Playing Football and Netball',
        '2.0 Improve health, skills, and competitiveness',
        '2.3 Play modern sports',
        'Play football and netball',
        [
          'i. Practise basic football skills (passing, dribbling, shooting) and play guided football games.',
          'ii. Practise basic netball skills (passing, footwork, shooting) and play guided netball games.',
        ],
        25,
        'Guided practice',
        'Balls, whistle, cards, cones and flags',
        'Football and netball are correctly played'
      ),
    ],
  },
  'STANDARD SIX': {
    ppw: 5,
    orient: false,
    book: 'Ministry of Education, Science and Technology (2023). Arts and Sports Syllabus for Primary Education Standard III – VI. Tanzania Institute of Education.',
    activities: [
      A(
        '1.1(a)',
        'Applying Various Acting Techniques',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(a) Apply various acting techniques',
        [
          'i. Discuss how singing and acting performances are organised in the local community.',
          'ii. Create, rehearse and perform a short group play carrying a meaningful community message using acting techniques.',
        ],
        25,
        'Discussion, Exhibition',
        'Masks, props, ngoma, costumes and makeups',
        'Various acting techniques are applied correctly'
      ),
      A(
        '1.1(b)',
        'Performing Traditional Ngoma',
        '1.0 Create works of art',
        '1.1 Demonstrate mastery of the basics of singing and acting',
        '(b) Perform traditional ngoma',
        [
          'i. Discuss how different traditional Tanzanian ngoma dances and rhythms are performed.',
          'ii. Rehearse and perform a traditional ngoma piece with shakers, rattles and costumes conveying a community message.',
        ],
        20,
        'Discussion, Exhibition',
        'Ngoma, shakers, rattles, costumes, makeups, props',
        'Different ngoma performing techniques are applied correctly'
      ),
      A(
        '1.2(a)',
        'Creating Images from Observing Real Objects',
        '1.0 Create works of art',
        '1.2 Create images',
        'Create images from observing different objects',
        [
          'i. Discuss core principles of observational drawing and demonstrate correct use of drawing and painting tools.',
          'ii. Draw and paint images by observing real objects and showcase artworks for class critique.',
        ],
        25,
        'Discussion, Demonstration, Exhibitions',
        'Drawing and painting tools, watercolour, shapes and various texts depicting drawing techniques',
        'Images are created correctly from observing different objects'
      ),
      A(
        '2.1(a)',
        'Performing Endurance Exercises',
        '2.0 Improve health, skills, and competitiveness',
        '2.1 Demonstrate mastery of physical exercises',
        'Perform endurance exercises',
        [
          'i. Practise progressive aerobic and rope-jumping routines for building physical endurance.',
          'ii. Perform timed endurance exercises monitoring pacing, breathing and recovery safely.',
        ],
        25,
        'Guided practice',
        'Jumping rope, treadmills/running track and sports watches',
        'Endurance exercises are correctly performed'
      ),
      A(
        '2.2(a)',
        'Playing High Jump and Long Jump',
        '2.0 Improve health, skills, and competitiveness',
        '2.2 Play traditional games',
        'Play high and long jump',
        [
          'i. Practise approach run, take-off, flight and safe mattress landing techniques in high jump.',
          'ii. Practise run-up, take-off board execution and distance measurement in long jump.',
        ],
        25,
        'Guided practice',
        'Playground, tape measure, sportswear, whistle, mattress, mats, hurdle, flags, board and sports watch',
        'High and long jump games are correctly played'
      ),
      A(
        '2.3(a)',
        'Playing Athletic Games',
        '2.0 Improve health, skills, and competitiveness',
        '2.3 Play modern sports',
        'Play athletic games',
        [
          'i. Practise track and athletic event techniques including starts, hurdles, relays and pacing.',
          'ii. Compete in guided athletic games observing official rules, safety and sportsmanship.',
        ],
        25,
        'Guided practice',
        'Whistle, board, hurdle, flags, sports watch, rope, marker, sportswear and playground',
        'Athletic games are correctly played'
      ),
    ],
  },
};

/**
 * Official TIE (2023) Programme d'Enseignement du Français Langue Étrangère (FLE)
 * Enseignement Primaire de IIIe à VIe Année | ISBN: 978-9987-09-721-0
 * 2 séances of 40 minutes per week (Standard III – VI)
 */
export const PRIMARY_FRENCH_SYLLABI: Partial<Record<TieFormKey, TieFormSyllabus>> = {
  'STANDARD THREE': {
    ppw: 2,
    orient: false,
    book: "Ministère de l'Éducation, de la Science et de la Technologie (2023). Programme d'Enseignement du Français Langue Étrangère, Enseignement Primaire de IIIe à VIe Année. Institut Tanzanien de l'Éducation.",
    activities: [
      A(
        '1.1(a)',
        'Écouter et identifier les sons du français',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.1 Développer la conscience phonémique et la prononciation des lettres françaises',
        '(a) Écouter et identifier les sons du français',
        [
          'i. Écouter et répéter à haute voix les sons de base de la langue française.',
          'ii. Pratiquer la discrimination auditive des sons français par des paires minimales et le jeu de la balle.',
        ],
        8,
        'Répétition, Jeu de la discrimination des sons, Jeu de la balle',
        'Documents oraux simples portant des sons visés, Cartes portant des sons français, Cartes portant des mots simples',
        "Capacité d'identifier les sons du français"
      ),
      A(
        '1.1(b)',
        'Prononcer les sons des lettres françaises',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.1 Développer la conscience phonémique et la prononciation des lettres françaises',
        '(b) Prononcer les sons des lettres françaises',
        [
          'i. Lire à haute voix et répéter correctement les sons des lettres de l’alphabet français.',
          'ii. S’exercer à la prononciation à l’aide du jeu de balle et de virelangues simples.',
        ],
        7,
        'Répétition, Lecture à haute voix, Jeu de balle, Virelangues',
        'Cartes portant des lettres du français, Cartes portant des mots simples, Virelangues',
        'Capacité de prononcer correctement les sons du français'
      ),
      A(
        '1.1(c)',
        'Combiner les sons des lettres françaises pour former des mots',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.1 Développer la conscience phonémique et la prononciation des lettres françaises',
        '(c) Combiner les sons des lettres françaises pour former des mots',
        [
          'i. Chanter la chanson de l’alphabet français et repérer les sons connus.',
          'ii. Combiner les sons des lettres françaises pour former et lire des mots simples.',
        ],
        7,
        'Remue-méninge, Chanson',
        "Cartes portant des lettres du français, Cartes portant des mots simples, Jeux des mots-croisés, Chanson de l'alphabet français",
        'Capacité de combiner des sons des lettres françaises pour former des mots du français'
      ),
      A(
        '1.2(a)',
        'Reconnaître les noms des objets de la classe',
        '1.0 Maîtriser les compétences langagières de base du français',
        "1.2 Relier des mots aux objets dans l'environnement",
        "(a) Reconnaître les noms des objets de la classe présentés à l'oral et à l'écrit",
        [
          "i. Nommer les objets réels de la classe à l'oral et à l'écrit (Qu'est-ce que c'est ? C'est un/une...).",
          'ii. Jouer au jeu de devinette et réaliser un projet de dessin et étiquetage des objets de la classe.',
        ],
        4,
        'Questions et réponses, Jeu de devinette, Projet',
        "Objets réels de classe, Photos/dessins des objets de l'environnement proche",
        "Capacité d'identifier les noms des objets de la classe présentés à l'oral et à l'écrit"
      ),
      A(
        '1.2(b)',
        "Reconnaître les noms des animaux et objets de l'environnement proche",
        '1.0 Maîtriser les compétences langagières de base du français',
        "1.2 Relier des mots aux objets dans l'environnement",
        "(b) Reconnaître les noms des animaux et des objets de l'environnement proche présentés à l'oral et à l'écrit",
        [
          "i. Identifier et nommer des animaux et objets de l'environnement proche à partir d'images et devinettes.",
          "ii. Dessiner et étiqueter en français des animaux et objets réels de l'environnement proche.",
        ],
        4,
        'Questions et réponses, Jeu de devinette, Projet',
        "Objets réels de l'environnement proche, Photos/dessins des animaux/des objets de l'environnement proche, Documents oraux portant sur des devinettes",
        "Capacité de reconnaître les noms des animaux et des objets de l'environnement proche présentés à l'oral et à l'écrit"
      ),
      A(
        '1.2(c)',
        'Reconnaître les noms des membres de la famille',
        '1.0 Maîtriser les compétences langagières de base du français',
        "1.2 Relier des mots aux objets dans l'environnement",
        "(c) Reconnaître les noms des membres de la famille présentés à l'oral et à l'écrit",
        [
          "i. Nommer les membres de la famille à partir de photos et dessins (Qui est-ce ? C'est le/la...).",
          'ii. Dessiner et étiqueter les membres de sa famille en français.',
        ],
        4,
        'Questions et réponses, Projet',
        'Photos/dessins de membres de la famille, Documents sonores ou écrits portant sur les membres de la famille',
        "Capacité d'identifier les membres de la famille présentés à l'oral et à l'écrit"
      ),
      A(
        '1.2(d)',
        "Utiliser les nombres jusqu'à 20 oralement et à l'écrit",
        '1.0 Maîtriser les compétences langagières de base du français',
        "1.2 Relier des mots aux objets dans l'environnement",
        "(d) Utiliser les nombres jusqu'à 20 oralement et à l'écrit",
        [
          "i. Chanter une chanson sur les nombres jusqu'à 20 et associer des objets aux nombres.",
          "ii. Compter et dire le nombre d'objets présentés à l'oral et à l'écrit (Il y a combien de... ?).",
        ],
        4,
        'Chanson, Travail pratique, Questions et réponses',
        "Documents sonores/chansons portant sur les nombres jusqu'à 20, Cartes des nombres jusqu'à 20, Objets réels, Photos/dessins",
        "Capacité d'utiliser les nombres jusqu'à 20 à l'oral et à l'écrit"
      ),
      A(
        '1.3(a)',
        "Localiser des objets de l'environnement proche",
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.3 Maîtriser la grammaire et le vocabulaire simples',
        "(a) Utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour localiser des objets de l'environnement proche (à l'école, à la maison)",
        [
          "i. Poser et répondre aux questions sur la localisation d'objets à l'école et à la maison (Où est... ? Il/elle est...).",
          'ii. Écouter un document sonore et lire de courts textes pour repérer et écrire la position des objets.',
        ],
        6,
        'Questions et réponses, Travail pratique',
        "Documents sonores sur la localisation, Objets réels, Photos/dessins de l'environnement proche, Textes simples écrits portant sur la localisation",
        "Capacité d'utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour localiser des objets de l'environnement proche (à l'école, à la maison)"
      ),
      A(
        '1.3(b)',
        "Se présenter et présenter quelqu'un",
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.3 Maîtriser la grammaire et le vocabulaire simples',
        "(b) Utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour se présenter et présenter quelqu'un",
        [
          "i. Se présenter à l'aide de phrases simples (Je m'appelle..., J'ai..., J'habite...).",
          "ii. Jouer des rôles en binôme pour présenter un camarade et repérer des informations personnelles à l'écoute.",
        ],
        6,
        'Démonstration, Questions et réponses, Jeu de rôle, Travail pratique',
        'Documents oraux portant sur la présentation, Documents audio-visuels portant sur la présentation, Photos/dessins, Textes écrits portant sur la présentation',
        "Capacité d'utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour se présenter et présenter quelqu'un"
      ),
      A(
        '2.1(a)',
        'Lire et comprendre des messages courts',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.1 Lire et comprendre des textes simples',
        '(a) Lire et comprendre des messages courts (annonces, instructions/consignes, texto)',
        [
          'i. Lire de courts textes authentiques (annonces, consignes, textos) et présenter les idées comprises.',
          'ii. Répondre aux questions de compréhension portant sur des messages courts.',
        ],
        10,
        'Présentation, Questions et réponses',
        'Textes authentiques simples (des annonces, des instructions/consignes et des texto)',
        'Capacité de lire et de comprendre des textes simples et courts (des annonces, des instructions/consignes et des texto)'
      ),
      A(
        '2.2(a)',
        'Suivre des consignes simples dans le contexte familier',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.2 Réagir de manière appropriée à un contexte familier de communication',
        "(a) Suivre des consignes simples données oralement et à l'écrit dans le contexte familier (à l'école et à la maison)",
        [
          "i. Jouer les rôles enseignant-élève, élève-élève et parent-enfant pour suivre des consignes à l'école et à la maison.",
          'ii. Réagir par dramatisation aux consignes, annonces et messages courts lus ou entendus.',
        ],
        10,
        'Jeu de rôle, Dramatisation',
        'Documents oraux portant sur des consignes, Textes portant sur des consignes',
        "Capacité de réagir de manière appropriée en fonction de messages communiqués dans des annonces, texto et consignes données à l'école et à la maison"
      ),
      A(
        '3.1(a)',
        'Utiliser les intonations appropriées dans la communication simple',
        '3.0 Communiquer efficacement dans des divers contextes',
        '3.1 Démontrer une connaissance des caractéristiques de base de la langue parlée et écrite',
        '(a) Utiliser les intonations appropriées dans la communication simple',
        [
          'i. Dialoguer en respectant les intonations déclaratives et interrogatives appropriées.',
          "ii. Formuler et poser des questions simples en utilisant l'intonation montante correcte.",
        ],
        8,
        'Jeu de dialogue, Travail pratique',
        'Documents oraux',
        "Capacité d'utiliser les intonations correctes dans la communication"
      ),
      A(
        '3.1(b)',
        'Utiliser les signes de ponctuation de base',
        '3.0 Communiquer efficacement dans des divers contextes',
        '3.1 Démontrer une connaissance des caractéristiques de base de la langue parlée et écrite',
        "(b) Utiliser les signes de ponctuation (majuscule, minuscule, point et point d'interrogation) dans des textes simples",
        [
          "i. Repérer l'usage des majuscules, minuscules, du point et du point d'interrogation dans des textes authentiques.",
          "ii. Rédiger des phrases et petits textes en utilisant correctement la ponctuation de base.",
        ],
        8,
        "Atelier d'écriture",
        'Textes authentiques simples',
        "Capacité d'utiliser correctement les lettres majuscules, les lettres minuscules, le point et point d'interrogation dans des textes simples"
      ),
    ],
  },
  'STANDARD FOUR': {
    ppw: 2,
    orient: false,
    book: "Ministère de l'Éducation, de la Science et de la Technologie (2023). Programme d'Enseignement du Français Langue Étrangère, Enseignement Primaire de IIIe à VIe Année. Institut Tanzanien de l'Éducation.",
    activities: [
      A(
        '1.1(a)',
        'Reconnaître les noms des parties du corps humain',
        '1.0 Maîtriser les compétences langagières de base du français',
        "1.1 Relier des mots aux objets dans l'environnement",
        "(a) Reconnaître les noms des parties du corps humain présentés à l'oral et à l'écrit",
        [
          'i. Chanter une chanson/comptine pour nommer et identifier les parties du corps humain.',
          'ii. Jouer des scènes de rôle (chez le médecin) utilisant les noms des parties du corps à l’oral et à l’écrit.',
        ],
        6,
        'Chanson/comptine, Jeu de rôle',
        'Modèle du corps humain, Photos/dessins des membres du corps humain',
        "Capacité de reconnaître les noms des parties du corps humain présentés à l'oral et à l'écrit"
      ),
      A(
        '1.1(b)',
        "Utiliser les nombres jusqu'à 60 oralement et à l'écrit",
        '1.0 Maîtriser les compétences langagières de base du français',
        "1.1 Relier des mots aux objets dans l'environnement",
        "(b) Utiliser les nombres jusqu'à 60 oralement et à l'écrit",
        [
          "i. Chanter et associer des images d'objets aux nombres français jusqu'à 60.",
          "ii. Poser et répondre à des questions sur les quantités jusqu'à 60 (Il y a combien de... dans le panier ?).",
        ],
        6,
        'Chanson, Travail pratique, Questions et réponses',
        "Documents sonores/chansons portant sur les nombres jusqu'à 60, Cartes de nombres jusqu'à 60, Objets réels, Photos/dessins",
        "Capacité d'utiliser correctement les nombres jusqu'à 60 à l'oral et à l'écrit"
      ),
      A(
        '1.2(a)',
        'Décrire des personnes à l’oral et à l’écrit',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        "(a) Utiliser la grammaire et le vocabulaire simples pour décrire des personnes à l'oral et à l'écrit",
        [
          'i. Dessiner et décrire des personnes physiquement et moralement en français simple.',
          'ii. Jouer un jeu de devinette basé sur la description de personnes.',
        ],
        4,
        'Projet, Jeu de devinette',
        'Documents oraux portant sur la description des personnes, Documents audio-visuels sur la description des personnes, Photos/dessins',
        "Capacité de décrire des personnes physiquement et moralement à l'oral et à l'écrit en utilisant la grammaire et le vocabulaire simples"
      ),
      A(
        '1.2(b)',
        'Décrire des objets oralement et à l’écrit',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        "(b) Utiliser la grammaire et le vocabulaire simples pour décrire des objets oralement et à l'écrit",
        [
          'i. Dessiner et décrire des objets familiers (couleur, forme, taille) oralement et par écrit.',
          'ii. Participer à un jeu de devinette pour identifier des objets décrits.',
        ],
        4,
        'Projet, Jeu de devinette',
        'Documents oraux portant sur la description des objets, Documents audio-visuels sur la description des objets, Photos/dessins',
        "Capacité de décrire des objets à l'oral et à l'écrit"
      ),
      A(
        '1.2(c)',
        'Décrire des lieux et endroits',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        "(c) Utiliser la grammaire et le vocabulaire simples pour décrire des lieux/endroits oralement et à l'écrit",
        [
          'i. Dessiner un plan simple de son quartier, village ou rue et le présenter oralement.',
          'ii. Rédiger de courts textes descriptifs sur différents lieux et endroits familiers.',
        ],
        3,
        "Projet, Atelier d'écriture",
        'Plans des endroits, Photos/dessins',
        'Capacité de décrire correctement des lieux/endroits différents'
      ),
      A(
        '1.2(d)',
        "Exprimer les jours de la semaine et les mois de l'année",
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        "(d) Utiliser oralement et à l'écrit la grammaire et le vocabulaire simples pour exprimer les jours de la semaine et les mois de l'année",
        [
          "i. Chanter des comptines pour mémoriser les jours de la semaine et les mois de l'année.",
          "ii. Pratiquer un jeu de mémoire et lire des calendriers pour écrire et dire les jours et les mois.",
        ],
        3,
        'Chansons/comptines, Jeu de mémoire',
        'Calendriers mensuels et annuels, Textes authentiques, Jeux des mots-croisés',
        "Capacité de dire correctement les jours de la semaine et les mois de l'année en utilisant la grammaire et le vocabulaire simples"
      ),
      A(
        '1.2(e)',
        "Demander et dire l'heure",
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        "(e) Utiliser la grammaire et le vocabulaire simples pour demander et dire l'heure",
        [
          "i. Pratiquer en binôme des échanges pour demander et dire l'heure (Il est quelle heure ? Il est... heure(s)).",
          'ii. Préparer son emploi du temps quotidien en indiquant les heures en français.',
        ],
        3,
        'Questions et réponses, Projet',
        'Montres, Pendules/Horloges, Textes authentiques (des emplois du temps/horaires)',
        "Capacité de demander et de dire l'heure correctement en utilisant la grammaire et le vocabulaire simples"
      ),
      A(
        '1.2(f)',
        'Demander et dire la date',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        '(f) Demander et dire la date',
        [
          "i. Jouer en binôme pour demander et dire la date (Nous sommes quelle date ? Aujourd'hui nous sommes le...).",
          'ii. Rédiger et présenter un programme de week-end avec les dates correctes.',
        ],
        3,
        'Jeu de rôle, Projet',
        'Calendriers, Textes authentiques, Emploi du temps scolaire',
        'Capacité de demander et de dire la date correctement'
      ),
      A(
        '2.1(a)',
        'Écouter et comprendre des informations sur les goûts et préférences',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.1 Écouter et comprendre des informations simples',
        '(a) Écouter et comprendre des informations sur les goûts et les préférences',
        [
          'i. Écouter des documents oraux/audio-visuels et présenter les goûts et préférences entendus.',
          "ii. Jouer des dialogues et chanter une chanson pour exprimer ce que l'on aime ou n'aime pas.",
        ],
        10,
        'Présentation, Jeu de dialogue, Chanson',
        'Documents oraux portant sur des sujets variés, Documents audio-visuels portant sur des sujets variés, Photos/dessins',
        "Capacité d'écouter et de comprendre des informations sur les goûts et les préférences"
      ),
      A(
        '2.2(a)',
        'Lire et comprendre des descriptions simples',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.2 Lire et comprendre des textes simples',
        '(a) Lire et comprendre des descriptions simples des personnes, des objets, des animaux',
        [
          'i. Lire de courts textes descriptifs sur des personnes, des objets et des animaux et répondre aux questions.',
          'ii. Présenter les informations essentielles relevées dans les descriptions lues.',
        ],
        12,
        'Questions et réponses, Présentation',
        "Textes simples descriptifs, Photos/dessins de personnes, d'objets et des animaux",
        'Capacité de lire et de comprendre des descriptions simples de personnes, des objets et des animaux'
      ),
      A(
        '2.3(a)',
        'Suivre le code de la route et des consignes',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.3 Réagir de manière appropriée à un contexte familier de communication',
        '(a) Suivre le code de la route et des consignes',
        [
          'i. Réfléchir sur les règles du code de la route et les panneaux présents dans leur entourage.',
          'ii. Dessiner et étiqueter en français les panneaux de signalisation routière et suivre leurs consignes.',
        ],
        6,
        'Remue-méninge, Projet',
        'Textes simples authentiques sur le code de la route/les panneaux signalétiques',
        'Capacité de suivre correctement le code de la route et des consignes'
      ),
      A(
        '3.1(a)',
        "Utiliser le point d'exclamation et la virgule",
        '3.0 Communiquer efficacement dans des divers contextes',
        '3.1 Démontrer une connaissance des caractéristiques de base de la langue parlée et écrite',
        "(a) Utiliser les signes de ponctuation (Les points d'exclamation et la virgule) dans des textes simples",
        [
          "i. Observer le rôle du point d'exclamation et de la virgule dans des textes authentiques simples.",
          "ii. Rédiger des phrases et petits textes en employant correctement le point d'exclamation et la virgule.",
        ],
        8,
        "Atelier d'écriture",
        'Textes authentiques simples',
        "Capacité d'utiliser correctement les marques de ponctuation (Le point d'exclamation et la virgule) dans des textes simples"
      ),
      A(
        '3.2(a)',
        'Exprimer les sentiments en conversation',
        '3.0 Communiquer efficacement dans des divers contextes',
        '3.2 Converser dans des contextes variés en utilisant la grammaire et le vocabulaire appropriés',
        '(a) Utiliser la grammaire et le vocabulaire appropriés pour exprimer les sentiments',
        [
          'i. Poser et répondre en binôme à des questions portant sur les sentiments et émotions.',
          'ii. Jouer des rôles dans des contextes variés pour exprimer ses sentiments avec le vocabulaire approprié.',
        ],
        8,
        'Questions et réponses, Jeu de rôle',
        'Documents oraux courts sur les sentiments, Documents audio-visuels courts portant sur les sentiments, Textes authentiques portant sur les sentiments',
        "Capacité d'utiliser la grammaire et le vocabulaire appropriés pour exprimer les sentiments"
      ),
    ],
  },
  'STANDARD FIVE': {
    ppw: 2,
    orient: false,
    book: "Ministère de l'Éducation, de la Science et de la Technologie (2023). Programme d'Enseignement du Français Langue Étrangère, Enseignement Primaire de IIIe à VIe Année. Institut Tanzanien de l'Éducation.",
    activities: [
      A(
        '1.1(a)',
        "Utiliser les nombres jusqu'à 500 à l'oral et à l'écrit",
        '1.0 Maîtriser les compétences langagières de base du français',
        "1.1 Relier des mots aux objets dans l'environnement",
        "(a) Utiliser les nombres jusqu'à 500 à l'oral et à l'écrit",
        [
          "i. Écouter, lire et écrire les nombres en français jusqu'à 500 à partir de supports authentiques.",
          "ii. Jouer des scènes de rôle en utilisant couramment les nombres jusqu'à 500.",
        ],
        10,
        'Jeu de rôle',
        "Objets réels, Documents oraux portant sur les nombres jusqu'à 500, Documents audio-visuels portant sur les nombres jusqu'à 500, Textes simples authentiques portant sur les nombres jusqu'à 500",
        "Capacité d'utiliser les nombres jusqu'à 500 à l'oral et à l'écrit"
      ),
      A(
        '1.2(a)',
        'Demander et donner des directions',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        "(a) Utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour demander et donner des directions",
        [
          'i. Écouter un document sonore court pour repérer les expressions de direction dans la rue.',
          'ii. Jouer en binôme de courts dialogues et écrire des indications pour demander et donner des directions.',
        ],
        6,
        'Travail pratique, Jeu de dialogue',
        'Documents oraux portant sur une demande de directions, Documents audio-visuels, Des textes authentiques portant sur une demande de directions, Photos/dessins',
        "Capacité d'utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour demander et donner des directions de manière appropriée"
      ),
      A(
        '1.2(b)',
        'Faire et répondre à une demande polie',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        "(b) Utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour faire et répondre à une demande polie",
        [
          'i. Jouer en binôme de petits dialogues pour formuler et répondre à une demande polie.',
          'ii. Jouer en équipes aux mots-croisés sur la grammaire et le vocabulaire des demandes polies.',
        ],
        6,
        'Jeu de dialogue, Jeu en équipes (mots-croisés)',
        'Documents oraux portant sur une demande polie, Documents audio-visuels, Textes authentiques portant sur une demande polie, Photos/dessins',
        "Capacité d'utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour faire et répondre à une demande polie de manière appropriée"
      ),
      A(
        '1.2(c)',
        'Parler de ses routines quotidiennes',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        "(c) Utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour parler de ses routines quotidiennes",
        [
          'i. Dialoguer en binôme pour présenter ses activités et routines quotidiennes.',
          'ii. Pratiquer le jeu de mémoire cumulatif et écrire de courtes phrases sur sa routine quotidienne.',
        ],
        6,
        'Jeu de dialogue, Jeu de mémoire',
        'Documents sonores portant sur exprimer ses routines quotidiennes, Documents audio-visuels, Textes écrits portant sur exprimer ses routines quotidiennes, Photos/dessins',
        "Capacité d'utiliser à l'oral et à l'écrit la grammaire et le vocabulaire simples pour parler correctement de ses routines quotidiennes"
      ),
      A(
        '2.1(a)',
        'Écouter et comprendre des informations sur les moyens de transport',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.1 Écouter et comprendre des informations simples',
        '(a) Écouter et comprendre des informations sur les moyens de transports',
        [
          'i. Identifier différents moyens de transport par remue-méninge et supports visuels.',
          'ii. Écouter des documents oraux/audio-visuels sur les transports et répondre aux questions de compréhension.',
        ],
        16,
        'Remue-méninge, Questions et réponses',
        'Textes authentiques sur les moyens de transports/images, Documents oraux/audio-visuels sur les moyens de transport',
        'Capacité de comprendre correctement des informations sur les moyens de transport'
      ),
      A(
        '2.2(a)',
        'Lire et comprendre des récits courts',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.2 Lire et comprendre des textes simples',
        '(a) Lire et comprendre des récits courts',
        [
          'i. Lire de courts récits variés et discuter en petits groupes des événements et personnages.',
          'ii. Présenter clairement à la classe le message principal du récit lu.',
        ],
        7,
        'Présentation, Discussion',
        'Récits variés',
        'Capacité de lire et de comprendre des récits courts'
      ),
      A(
        '2.3(a)',
        'Lire des textes simples avec aisance',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.3 Lire correctement des textes simples',
        '(a) Lire des textes simples avec aisance',
        [
          'i. Pratiquer la lecture à haute voix de textes simples en respectant prononciation et rythme.',
          'ii. Lire avec aisance, intonation et vitesse appropriées des textes authentiques variés.',
        ],
        7,
        'Lecture à haute voix',
        'Textes authentiques simples variés',
        'Capacité de lire des textes simples avec aisance'
      ),
      A(
        '3.1(a)',
        "Téléphoner à quelqu'un",
        '3.0 Communiquer efficacement dans des divers contextes',
        '3.1 Démontrer une connaissance des caractéristiques de base de la langue parlée et écrite',
        "(a) Téléphoner à quelqu'un",
        [
          'i. Écouter de courtes conversations téléphoniques et repérer les formules usuelles au téléphone.',
          'ii. Dialoguer en binôme pour simuler des conversations téléphoniques sur des sujets familiers.',
        ],
        6,
        'Jeu de dialogue/rôle',
        'Documents oraux/audio-visuels courts portant sur des conversations téléphoniques',
        'Capacité de converser au téléphone de manière appropriée'
      ),
      A(
        '3.2(a)',
        'Demander et donner le prix',
        '3.0 Communiquer efficacement dans des divers contextes',
        '3.2 Converser dans des contextes variés en utilisant la grammaire et le vocabulaire appropriés',
        '(a) Utiliser la grammaire et le vocabulaire simples pour demander et donner le prix',
        [
          'i. Poser et répondre à des questions sur le prix de différents objets courants.',
          'ii. Jouer les rôles de client et de vendeur dans une situation simple d’achat.',
        ],
        5,
        'Questions et réponses, Jeu de rôle',
        'Objets réels, Documents oraux/audio-visuels portant sur faire des achats, Textes écrits variés sur des achats/services',
        'Capacité de demander et de donner le prix de manière appropriée'
      ),
      A(
        '3.2(b)',
        'Converser simplement sur des aliments',
        '3.0 Communiquer efficacement dans des divers contextes',
        '3.2 Converser dans des contextes variés en utilisant la grammaire et le vocabulaire appropriés',
        '(b) Utiliser la grammaire et le vocabulaire simples pour converser de manière simple sur des aliments',
        [
          'i. Identifier et nommer des aliments variés par remue-méninge et supports authentiques.',
          'ii. Jouer des scènes de conversation simple sur les aliments et repas quotidiens.',
        ],
        5,
        'Remue-méninge, Jeu de rôles',
        'Objets réels, Documents oraux/audio-visuels portant sur le sujet des aliments, Textes écrits variés sur des aliments',
        "Capacité d'utiliser la grammaire et le vocabulaire simples pour converser de manière simple sur des aliments"
      ),
      A(
        '3.3(a)',
        "Rédiger des cartes postales et des cartes d'invitation",
        '3.0 Communiquer efficacement dans des divers contextes',
        "3.3 Communiquer à l'écrit dans des contextes variés en utilisant la grammaire et le vocabulaire appropriés",
        "(a) Utiliser la grammaire et le vocabulaire appropriés pour faire des correspondances (rédiger des cartes postales et des cartes d'invitation)",
        [
          "i. Observer la structure de cartes postales et de cartes d'invitation authentiques.",
          "ii. Rédiger en atelier d'écriture des cartes postales et des cartes d'invitation et les présenter en classe.",
        ],
        8,
        "Présentation, Atelier d'écriture",
        "Textes authentiques (des cartes postales, des cartes d'invitation)",
        "Capacités de rédiger correctement une carte postale ou une carte d'invitation"
      ),
    ],
  },
  'STANDARD SIX': {
    ppw: 2,
    orient: false,
    book: "Ministère de l'Éducation, de la Science et de la Technologie (2023). Programme d'Enseignement du Français Langue Étrangère, Enseignement Primaire de IIIe à VIe Année. Institut Tanzanien de l'Éducation.",
    activities: [
      A(
        '1.1(a)',
        "Utiliser les nombres jusqu'à 1 000 à l'oral et à l'écrit",
        '1.0 Maîtriser les compétences langagières de base du français',
        "1.1 Relier des mots aux objets dans l'environnement",
        "(a) Utiliser les nombres jusqu'à 1 000 à l'oral et à l'écrit",
        [
          "i. Lire, prononcer et écrire les nombres français jusqu'à 1 000 à partir de supports authentiques.",
          "ii. Jouer des scènes de rôle en utilisant couramment les nombres jusqu'à 1 000.",
        ],
        12,
        'Jeu de rôle',
        "Objets réels, Documents oraux portant sur les nombres jusqu'à 1000, Documents audio-visuels portant sur les nombres jusqu'à 1000, Textes simples authentiques portant sur les nombres jusqu'à 1000",
        "Capacité d'utiliser les nombres jusqu'à 1 000 à l'oral et à l'écrit"
      ),
      A(
        '1.2(a)',
        'Raconter un événement passé (vacances, voyages)',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        '(a) Utiliser la grammaire et le vocabulaire simples pour raconter un événement passé (les vacances, les voyages)',
        [
          'i. Chanter, écouter et raconter oralement des événements passés liés aux vacances ou aux voyages.',
          "ii. Rédiger en atelier d'écriture de courts textes narratifs sur un voyage ou des vacances passées.",
        ],
        9,
        "Chansons/contes/comptine, Présentation, Atelier d'écriture",
        'Documents authentiques oraux/audio-visuels sur les narrations des événements passés, Textes narratifs simples',
        "Capacité d'utiliser correctement la grammaire et le vocabulaire simples pour raconter des événements passés sur les vacances ou les voyages"
      ),
      A(
        '1.2(b)',
        'Exprimer des événements futurs',
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        '(b) Utiliser la grammaire et le vocabulaire simples pour exprimer des événements futurs',
        [
          'i. Présenter oralement des projets et événements futurs en employant la grammaire et le vocabulaire appropriés.',
          "ii. Rédiger en atelier d'écriture de courts textes simples portant sur des événements futurs.",
        ],
        9,
        "Présentation, Atelier d'écriture",
        'Documents authentiques oraux/audio-visuels sur des narrations des événements futurs, Textes écrits simples sur des narrations des événements futurs',
        "Capacité d'utiliser correctement la grammaire et le vocabulaire simples pour exprimer des événements futurs"
      ),
      A(
        '1.2(c)',
        "Parler d'activités quotidiennes",
        '1.0 Maîtriser les compétences langagières de base du français',
        '1.2 Maîtriser la grammaire et le vocabulaire simples',
        "(c) Utiliser la grammaire et le vocabulaire simples pour parler d'activités quotidiennes",
        [
          'i. Présenter des informations simples sur ses activités de la vie quotidienne.',
          'ii. Dialoguer avec ses camarades sur les activités quotidiennes à la maison et à l’école.',
        ],
        8,
        'Présentation, Jeu de dialogue',
        'Documents authentiques oraux/audio-visuels portant sur des informations sur la vie quotidienne',
        "Capacité d'utiliser correctement la grammaire et le vocabulaire simples pour parler des activités quotidiennes"
      ),
      A(
        '2.1(a)',
        'Écouter et comprendre des informations sur la météo',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.1 Écouter et comprendre des informations simples',
        '(a) Écouter et comprendre des informations sur la météo',
        [
          'i. Écouter des bulletins et documents oraux/audio-visuels sur la météo et identifier le vocabulaire du temps.',
          'ii. Répondre à des questions de compréhension sur des informations météorologiques entendues et lues.',
        ],
        14,
        'Questions et réponses',
        'Documents authentiques oraux/audio-visuels portant sur la météo, Textes authentiques portant sur des informations sur la météo',
        "Capacité d'écouter et de comprendre correctement des informations sur la météo"
      ),
      A(
        '2.2(a)',
        'Lire et comprendre des poèmes simples',
        '2.0 Démontrer la compréhension des informations orales et écrites',
        '2.2 Lire et comprendre des textes simples',
        '(a) Lire et comprendre des poèmes simples',
        [
          'i. Lire des poèmes français simples variés et répondre aux questions de compréhension.',
          'ii. Lire en petits groupes un poème simple et présenter son message principal à la classe.',
        ],
        14,
        'Questions et réponses, Présentation',
        'Poèmes simples variés',
        'Capacité de lire et de comprendre correctement des poèmes'
      ),
      A(
        '3.3(a)',
        'Écrire une lettre amicale courte',
        '3.0 Communiquer efficacement dans divers contextes',
        "3.3 Communiquer à l'écrit dans des contextes variés en utilisant la grammaire et le vocabulaire appropriés",
        '(a) Utiliser la grammaire et le vocabulaire appropriés pour écrire une lettre amicale courte',
        [
          "i. Analyser la mise en page et les formules d'une lettre amicale courte authentique.",
          'ii. Rédiger et présenter une lettre amicale courte en utilisant la grammaire et le vocabulaire appropriés.',
        ],
        8,
        'Présentation',
        'Lettres amicales',
        "Capacités d'écrire correctement une lettre amicale courte"
      ),
    ],
  },
};
