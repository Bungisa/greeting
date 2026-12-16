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
 * Official TIE (2023) Mathematics Syllabus for Primary School Education Standard III–VI
 * Source: Ministry of Education, Science and Technology (2023). Mathematics Syllabus for Primary Education Standard III–VI. TIE.
 * ISBN: 978-9987-09-858-3 | 6 periods per week (40 minutes each)
 */
export const PRIMARY_MATHEMATICS_SYLLABI: Partial<Record<TieFormKey, TieFormSyllabus>> = {
  'STANDARD THREE': {
    ppw: 6,
    orient: false,
    book: "TIE (2023). Mathematics Pupil's Book Standard Three & Mathematics Syllabus Standard III–VI. Dar es Salaam: TIE.",
    activities: [
      A(
        '1.1(a)',
        'Place Value of a Digit in Multi-Digit Whole Numbers',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.1 Demonstrate an understanding of the concept of numbers',
        'Recognise the value of a digit in a multi-digit whole number',
        [
          'i. Use digit cards (0–9), learning tablets, abacus, and number trays to build multi-digit whole numbers and identify place values of each digit.',
          'ii. Discuss and determine the total value and place value of highlighted digits in multi-digit whole numbers through guided questions and class exercises.',
        ],
        14,
        'Examples from materials, Questions and discussion',
        'Cards of digits from 1 to 9 and 0, abacus, number tray, and online programmes related to value of a digit in multi-digit whole numbers',
        'The value of a digit in a multi-digit whole number is recognised'
      ),
      A(
        '1.1(b)',
        'Reading and Writing Multi-Digit Whole Numbers',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.1 Demonstrate an understanding of the concept of numbers',
        'Read and write multi-digit whole numbers',
        [
          'i. Read multi-digit whole numbers accurately in words and numerals using abacus, number trays, and digit cards in groups.',
          'ii. Write multi-digit whole numbers in numerals and words correctly from dictated and displayed number values.',
        ],
        14,
        'Group discussion',
        'Cards of digits from 1 to 9 and 0, abacus, number tray, and checklist',
        'Multi-digit whole numbers are correctly read and written'
      ),
      A(
        '1.1(c)',
        'Comparing Whole Numbers Using =, < and >',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.1 Demonstrate an understanding of the concept of numbers',
        'Compare whole numbers using symbols =, <, and >',
        [
          'i. Compare quantities of real objects and multi-digit whole numbers using place value charts and abacus.',
          'ii. Apply comparison symbols (=, <, and >) accurately to order and compare pairs of whole numbers.',
        ],
        12,
        'Examples from real objects',
        'Whole number cards, abacus, number tray, and checklist',
        'Whole numbers are correctly compared'
      ),
      A(
        '1.1(d)',
        'Sequences in Whole Numbers',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.1 Demonstrate an understanding of the concept of numbers',
        'Identify sequences in whole numbers',
        [
          'i. Explore ascending and descending number patterns from real-life situations using counters and number trays.',
          'ii. Identify the pattern rule and fill in missing terms in whole number sequences.',
        ],
        12,
        'Group discussion',
        'Counters, abacus, number tray, checklist, and online programmes related to identifying sequences in whole numbers',
        'Sequence of whole numbers is correctly identified'
      ),
      A(
        '1.2(a)',
        'Addition and Subtraction of Whole Numbers',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.2 Demonstrate an understanding of basic numerical operations',
        'Addition and subtraction of whole numbers',
        [
          'i. Add multi-digit whole numbers without and with regrouping using counters, abacus, and number trays.',
          'ii. Subtract multi-digit whole numbers without and with regrouping using place-value representations.',
          'iii. Solve everyday real-life word problems involving addition and subtraction of whole numbers.',
        ],
        30,
        'Group discussion',
        'Counters, abacus, number tray, and online programmes related to addition and subtraction of whole numbers',
        'Addition and subtraction of whole numbers is performed correctly'
      ),
      A(
        '1.3(a)',
        'Measurements of Length, Mass and Volume',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of measurements',
        'Recognise measurements of length, mass and volume',
        [
          'i. Measure lengths of classroom objects using rulers, tape measures, and strings and identify standard units of length.',
          'ii. Measure mass and volume of everyday objects using scales, beakers, measuring cylinders, jugs, cups, and buckets and present group findings.',
        ],
        22,
        'Practical exercises',
        'Measurement chart, ruler, tape measure, scale, flask, beaker, measuring cylinder, string, jug, cup, and bucket',
        'Measurements of length, mass and volume are recognised accurately'
      ),
      A(
        '1.4(a)',
        'Concept of Shape and Its Characteristics',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.4 Demonstrate an understanding of elementary geometry',
        'Explain the concept of shape',
        [
          'i. Identify and describe common plane and solid shapes from drawn figures, photos, fabrics, and real classroom objects.',
          'ii. Craft different geometric shapes using manila cards and identify their defining characteristics.',
        ],
        10,
        'Group discussion, Craft',
        'Drawn figures, photos, real objects, fabrics of different shapes, cards of different shapes, and online programmes related to shapes',
        'The concept of shape is clearly explained'
      ),
      A(
        '1.4(b)',
        'Point, Line, Line Segment and Ray',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.4 Demonstrate an understanding of elementary geometry',
        'Explain a point, line, line segment, and a ray',
        [
          'i. Identify and explain points, lines, line segments, and rays using real objects, rulers, and manila cards.',
          'ii. Draw and label examples of points, lines, line segments, and rays accurately.',
        ],
        10,
        'Examples from real objects',
        'Drawn figures, photos, real objects, mathematical set, ruler, manila cards, and marker pens',
        'Concept of a point, line, line segment and a ray are correctly explained'
      ),
      A(
        '1.4(c)',
        'Constructing Plane Figures',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.4 Demonstrate an understanding of elementary geometry',
        'Construct plane figures using points, lines and line segments',
        [
          'i. Use a ruler and mathematical set to construct basic plane figures by joining points with straight line segments.',
          'ii. Label vertices and sides of constructed plane figures on manila cards and exercise books.',
        ],
        10,
        'Object diagrams',
        'Drawn figures, photos, real objects, mathematical set, ruler, manila cards, marker pens, and box',
        'Plane figures are accurately constructed using point, line and line segment'
      ),
      A(
        '1.5(a)',
        'Concept of a Fraction Using Division of Objects',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.5 Demonstrate an understanding of elementary mathematical skills',
        'Use division of objects to explain the concept of fraction',
        [
          'i. Divide real objects (fruits, cakes, sugarcane, paper strips) into equal parts to explain the meaning of fractions.',
          'ii. Represent, read, and write numerators and denominators using simple fraction diagrams and manila cards.',
        ],
        12,
        'Object diagrams, Practical exercises',
        'Physical objects, manila cards, and online programmes related to explaining the concept of fractions',
        'The concept of fraction is clearly explained using division of objects'
      ),
      A(
        '1.5(b)',
        'Addition and Subtraction of Fractions (Same Denominator)',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.5 Demonstrate an understanding of elementary mathematical skills',
        'Addition and subtraction of fractions of the same denominator',
        [
          'i. Add fractions with the same denominator using physical objects, fraction strips, and visual diagrams.',
          'ii. Subtract fractions with the same denominator and solve simple practical fraction word problems.',
        ],
        14,
        'Group discussion',
        'Physical objects, manila card, and online programmes related to addition and subtraction of fractions of the same denominator',
        'Operations of addition and subtraction of fractions of the same denominator are performed correctly'
      ),
      A(
        '2.1(a)',
        'Units of Measuring Time',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of the mathematics of time',
        'Describe units of measuring time',
        [
          'i. Identify standard units of measuring time (seconds, minutes, hours, days, weeks, months, years) using clocks and calendars.',
          'ii. Relate units of time to everyday daily routines and school schedules.',
        ],
        8,
        'Group discussion',
        'Calendar, clock, time measurement chart, and online programmes related to units of measuring time',
        'Units of measuring time are clearly described'
      ),
      A(
        '2.1(b)',
        'Telling and Describing Time in 12-Hour Format',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of the mathematics of time',
        'Describe time in 12-hour format',
        [
          'i. Read and tell time in 12-hour format (a.m. and p.m.) using analogue clocks and time charts.',
          'ii. Practise stating and matching 12-hour clock times through interactive classroom games.',
        ],
        10,
        'Real examples, Games and learning activities',
        'Clock, time measurement chart, and online programmes related to describing time in 12-hour format',
        'Time in 12-hour format is accurately described'
      ),
      A(
        '2.1(c)',
        'Telling and Describing Time in 24-Hour Format',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of the mathematics of time',
        'Describe time in 24-hour format',
        [
          'i. Read and write time in 24-hour format using 24-hour clocks and time charts.',
          'ii. Relate 12-hour clock times to corresponding 24-hour clock times in everyday schedules.',
        ],
        10,
        'Real examples',
        'Clock in 24-hour format, time measurement chart, and online programmes related to describing time in 24-hour format',
        'Time in 24-hour format is accurately described'
      ),
      A(
        '2.1(d)',
        'Relationships Among Hours, Days, Weeks, Months and Year',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of the mathematics of time',
        'Recognise number of hours in a day, days in a week, weeks in a month, months in a year',
        [
          'i. Use clocks and calendars to identify the number of hours in a day and days in a week.',
          'ii. Determine the number of days and weeks in each month and months in a year using wall calendars and time charts.',
        ],
        8,
        'Example of physical objects',
        'Calendar, clock, and time chart showing number of hours in a day, days in a week, weeks in a month, and months in a year',
        'Number of hours in a day, days in a week, weeks in a month, and months in a year are correctly recognised'
      ),
      A(
        '2.2(a)',
        'Denominations of Tanzanian Currency (Shillings and Cents)',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.2 Demonstrate an understanding of financial mathematics',
        'Recognise the denomination of Tanzanian currency in shillings and cents',
        [
          'i. Observe real Tanzanian coins and banknotes (and paper specimens) to identify their values and security features.',
          'ii. Match and group Tanzanian shillings and cents denominations using currency charts.',
        ],
        16,
        'Example from real objects',
        'Real Tanzanian currency (coins and notes), photos of Tanzanian currency, paper banknote specimens, and chart of money measurement',
        'The denomination of Tanzanian currency in shillings and cents is clearly recognised'
      ),
      A(
        '2.2(b)',
        'Addition and Subtraction of Tanzanian Currency',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.2 Demonstrate an understanding of financial mathematics',
        'Addition and subtraction of Tanzanian currency',
        [
          'i. Add amounts of money in Tanzanian shillings and cents using real currency and specimen notes.',
          'ii. Subtract amounts of money and compute balance/change in everyday buying and selling scenarios.',
        ],
        22,
        'Discussion and real examples',
        'Real currency (coins and notes), paper banknote specimens, coin value cards, and chart of money measurements',
        'Operations of addition and subtraction of amounts of money in shillings and cents are performed correctly'
      ),
    ],
  },

  'STANDARD FOUR': {
    ppw: 6,
    orient: false,
    book: "TIE (2023). Mathematics Pupil's Book Standard Four & Mathematics Syllabus Standard III–VI. Dar es Salaam: TIE.",
    activities: [
      A(
        '1.1(a)',
        'Roman Numbers up to M',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.1 Demonstrate an understanding of the concept of numbers',
        'Recognise Roman numbers (up to M)',
        [
          'i. Identify Roman numerals up to M and observe their real-life uses on watches, clocks, tables, and book chapters.',
          'ii. Read, write, and convert between Hindu-Arabic numerals and Roman numbers up to M.',
        ],
        12,
        'Real objects',
        'Number cards, charts of Roman numbers, Roman number watches and clocks',
        'Roman numbers are correctly recognised'
      ),
      A(
        '1.2(a)',
        'Multiplication and Division of Whole Numbers',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.2 Demonstrate an understanding of basic numerical operations',
        'Multiplication and division of whole numbers',
        [
          'i. Multiply multi-digit whole numbers accurately using multiplication charts, number trays, and step-by-step algorithms.',
          'ii. Divide whole numbers accurately with and without remainders using real-life sharing scenarios and online programmes.',
          'iii. Solve word problems combining multiplication and division of whole numbers.',
        ],
        26,
        'Online programmes, Scenarios',
        'Multiplication chart, number tray, online programmes related to multiplication and division of whole numbers, calculators, and abacus',
        'Whole numbers are correctly multiplied and divided'
      ),
      A(
        '1.3(a)',
        'Converting Units of Length, Mass and Volume',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of measurements',
        'Convert between the various components of the measures of length, mass, and volume (millimetres to kilometres, milligrams to tonnes, and millilitres to litres)',
        [
          'i. Convert between metric units of length (millimetres, centimetres, metres, and kilometres) using rulers, tape measures, and charts.',
          'ii. Convert between metric units of mass (milligrams, grams, kilograms, and tonnes) using digital weighing balances and tables.',
          'iii. Convert between metric units of volume (millilitres and litres) using beakers, bottles, and measuring cylinders.',
        ],
        20,
        'Real objects',
        'Measurement chart, rulers, tape measure, weighing balance, bottles, beakers, cylinders, rope, mathematical set, and online programmes',
        'Various components of the measures of length, mass, and volume are correctly converted'
      ),
      A(
        '1.3(b)',
        'Addition and Subtraction of Measurements',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of measurements',
        'Addition and subtraction of measurements for length, mass and volume',
        [
          'i. Add compound metric measurements of length, mass, and volume accurately with unit regrouping.',
          'ii. Subtract measurements of length, mass, and volume and solve everyday measurement word problems.',
        ],
        18,
        'Real objects',
        'Measurement chart, rulers, tape measure, weighing balance, bottles, beakers, cylinders, rope, and mathematical set',
        'Addition and subtraction of measurement for length, mass and volume are correctly performed'
      ),
      A(
        '1.4(a)',
        'Perimeters and Areas of Plane Figures',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.4 Demonstrate an understanding of elementary geometry',
        'Calculate the perimeters and areas of plane figures (rectangle, square and triangle)',
        [
          'i. Measure sides of real classroom objects (boards, tables, manila cards) and calculate perimeters of rectangles, squares, and triangles.',
          'ii. Derive and apply formulas to calculate areas of rectangles and squares.',
          'iii. Calculate areas of triangles and solve practical perimeter and area problems.',
        ],
        32,
        'Real objects',
        'Real objects like board and tables, various plane figures made of manila cards, photos, and online programmes related to perimeters and areas',
        'Perimeters and areas of plane figures are calculated correctly'
      ),
      A(
        '1.5(a)',
        'Comparing Fractions Using =, < and >',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.5 Demonstrate an understanding of elementary mathematical skills',
        'Compare fractions by using =, <, and > signs',
        [
          'i. Use coloured objects and fraction models to compare fractions with equal and different denominators.',
          'ii. Apply =, <, and > signs correctly to compare and arrange fractions in order.',
        ],
        14,
        'Questions and discussions',
        'Real objects, different coloured objects, equality and inequality signs chart, and online programmes related to comparing fractions',
        'Comparing fractions by using =, <, and > is performed correctly'
      ),
      A(
        '1.5(b)',
        'Multiplication and Division of Fractions',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.5 Demonstrate an understanding of elementary mathematical skills',
        'Multiplication and division of fractions',
        [
          'i. Multiply fractions by whole numbers and by fractions using fruits, fraction cards, and visual models.',
          'ii. Divide fractions accurately using reciprocals and solve real-life fraction problems.',
        ],
        20,
        'Questions and discussions',
        'Real objects like fruits and sweets, drawn papers, fraction number cards, and online programmes related to multiplication and division of fractions',
        'Multiplication and division of fractions are correctly performed'
      ),
      A(
        '1.5(c)',
        'Concept of Decimals',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.5 Demonstrate an understanding of elementary mathematical skills',
        'Explain the concept of decimals',
        [
          'i. Explain the meaning of decimals and decimal place values (tenths, hundredths, thousandths) using decimal number charts.',
          'ii. Read, write, and relate simple decimals to fractions and everyday measurements.',
        ],
        14,
        'Questions and discussions',
        'Decimal number charts, real objects, and online programmes related to decimals',
        'Concept of decimals is explained correctly'
      ),
      A(
        '1.5(d)',
        'Addition and Subtraction of Decimals',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.5 Demonstrate an understanding of elementary mathematical skills',
        'Addition and subtraction of decimals',
        [
          'i. Align decimal points accurately and add decimal numbers using place-value charts.',
          'ii. Subtract decimal numbers accurately and solve real-life problems involving decimals.',
        ],
        18,
        'Questions and discussions',
        'Decimal number charts, real objects, and online programmes related to addition and subtraction of decimals',
        'Addition and subtraction of decimals are performed correctly'
      ),
      A(
        '2.1(a)',
        'Converting Units of Time (Seconds to Hours)',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of the mathematics of time',
        'Convert between the components of measures of time (seconds to hours)',
        [
          'i. Convert between seconds and minutes using digital watches, clocks, and time unit charts.',
          'ii. Convert between minutes and hours (and seconds to hours) in everyday time situations.',
        ],
        16,
        'Real objects',
        'Clocks, watches, clock specimen, time unit chart, and online programmes related to time and their components',
        'Measures of time between their components are correctly converted'
      ),
      A(
        '2.1(b)',
        'Addition and Subtraction of Time',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of the mathematics of time',
        'Addition and subtraction of time',
        [
          'i. Add time intervals in hours, minutes, and seconds with proper base-60 regrouping.',
          'ii. Subtract time intervals to find elapsed time and solve everyday timetable problems.',
        ],
        18,
        'Questions and discussions',
        'Clock and online programmes related to addition and subtraction of time',
        'Addition and subtraction of time is done correctly'
      ),
      A(
        '2.2(a)',
        'Multiplication and Division of Tanzanian Currency',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.2 Demonstrate an understanding of financial mathematics',
        'Multiplication and division of Tanzanian currency',
        [
          'i. Multiply amounts of Tanzanian currency (shillings and cents) to compute total costs of multiple items.',
          'ii. Divide amounts of Tanzanian currency to determine unit prices and equal shares in practical financial problems.',
        ],
        26,
        'Questions and discussions',
        'Real money (coins and notes), money unit chart, and online programmes related to multiplication and division of Tanzanian currency',
        'Multiplication and division of Tanzanian currency is performed correctly'
      ),
    ],
  },

  'STANDARD FIVE': {
    ppw: 6,
    orient: false,
    book: "TIE (2023). Mathematics Pupil's Book Standard Five & Mathematics Syllabus Standard III–VI. Dar es Salaam: TIE.",
    activities: [
      A(
        '1.1(a)',
        'Multiplication of Measurements (Length, Mass and Volume)',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.1 Demonstrate an understanding of measurements',
        'Multiplication of measurements for length, mass and volume',
        [
          'i. Multiply metric measurements of length (km, m, cm, mm) by whole numbers with proper unit conversion.',
          'ii. Multiply metric measurements of mass (t, kg, g) and volume (l, ml) and solve practical word problems.',
        ],
        22,
        'Group discussion',
        'Measurements for length, weight and volume charts, and online programmes related to multiplication of measurements',
        'Measurements for length, mass and volume are correctly multiplied'
      ),
      A(
        '1.1(b)',
        'Division of Measurements (Length, Mass and Volume)',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.1 Demonstrate an understanding of measurements',
        'Division of measurements for length, mass and volume',
        [
          'i. Divide metric measurements of length by whole numbers accurately using worked examples.',
          'ii. Divide metric measurements of mass and volume and apply results to real-life sharing problems.',
        ],
        22,
        'Group discussion',
        'Measurements for length, mass and volume charts, and online programmes related to division of measurements',
        'Measurements for length, mass and volume are correctly divided'
      ),
      A(
        '1.2(a)',
        'Concept of Pi (π)',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.2 Demonstrate an understanding of elementary geometry',
        'Explain the concept of pi',
        [
          'i. Measure circumferences and diameters of real circular objects using string and rulers to discover the constant ratio pi (π).',
          'ii. Conduct a mini-project calculating the approximate value of pi (22/7 or 3.14) from multiple circular objects.',
        ],
        14,
        'Real objects, Project',
        'Circular figures, string, ruler, manila card, marker pen, mathematical set, and online programmes related to the concept of pi',
        'Concept of pi is correctly explained'
      ),
      A(
        '1.2(b)',
        'Circumference of a Circle',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.2 Demonstrate an understanding of elementary geometry',
        'Calculate the circumference of a circle',
        [
          'i. Derive and apply circumference formulas (C = πd and C = 2πr) using real circular objects and worked examples.',
          'ii. Solve practical problems finding circumference, diameter, or radius of circular objects.',
        ],
        24,
        'Real objects, Group discussion',
        'Circular figures, string, ruler, manila card, marker pen, and mathematical set',
        'The circumference of a circle is correctly calculated'
      ),
      A(
        '1.2(c)',
        'Area of a Circle',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.2 Demonstrate an understanding of elementary geometry',
        'Calculate the area of a circle',
        [
          'i. Calculate the area of circles using A = πr² with real circular objects and step-by-step exercises.',
          'ii. Apply area of a circle calculations to solve everyday geometric problems using hands-on tools and digital programmes.',
        ],
        24,
        'Real objects, Online programmes',
        'Circular figures, string, ruler, manila card, marker pen, mathematical set, and online programmes related to area of a circle',
        'Area of a circle is correctly calculated'
      ),
      A(
        '1.3(a)',
        'Even, Odd and Prime Numbers',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Identify even, odd and prime numbers',
        [
          'i. Classify whole numbers into even, odd, and prime numbers using number cards and class discussions.',
          'ii. Identify prime numbers within given ranges using divisibility checks and digital learning tools.',
        ],
        8,
        'Questions and answers, Online programmes',
        'Even, odd and prime number cards, and online programmes related to even, odd and prime numbers',
        'Even, odd and prime numbers are correctly identified'
      ),
      A(
        '1.3(b)',
        'Factors and Multiples (Up to Three-Digit Numbers)',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Calculate factors and multiples of numbers not exceeding three digits',
        [
          'i. List and compute all factors and prime factors of numbers not exceeding three digits.',
          'ii. Determine multiples of whole numbers not exceeding three digits using number cards and number trays.',
        ],
        8,
        'Questions and discussion',
        'Number cards, number tray, and online programmes related to factors and multiples of numbers not exceeding three digits',
        'Factors and multiples of numbers not exceeding three digits are correctly calculated'
      ),
      A(
        '1.3(c)',
        'Lowest Common Multiple (LCM) and Greatest Common Factor (GCF)',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Calculate the Lowest Common Multiple (LCM) and Greatest Common Factor (GCF) of whole numbers',
        [
          'i. Calculate the Lowest Common Multiple (LCM) of two or more whole numbers using listing and prime factorization methods.',
          'ii. Calculate the Greatest Common Factor (GCF) of whole numbers and solve real-life LCM/GCF problems.',
        ],
        10,
        'Questions and discussion',
        'Number cards, number tray, and online programmes related to LCM and GCF',
        'Lowest Common Multiple (LCM) and Greatest Common Factor (GCF) of whole numbers are correctly calculated'
      ),
      A(
        '1.3(d)',
        'Addition and Subtraction of Fractions (Different Denominators)',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Addition and subtraction of fractions with different denominators',
        [
          'i. Find common denominators (using LCM) to add fractions with different denominators.',
          'ii. Subtract fractions with different denominators and simplify resulting fractions accurately.',
        ],
        10,
        'Questions and discussion, Online programmes',
        'Real objects, fraction addition and subtraction chart, and online programmes related to fractions with different denominators',
        'Fractions with different denominators are correctly added and subtracted'
      ),
      A(
        '1.3(e)',
        'Addition and Subtraction of Mixed Fractions',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Addition and subtraction of mixed fractions',
        [
          'i. Add mixed fractions using real objects, fraction cards, and improper fraction conversion.',
          'ii. Subtract mixed fractions with and without regrouping and verify answers.',
        ],
        8,
        'Real objects, Online programmes',
        'Different denominator fraction cards, real objects, and online programmes related to addition and subtraction of mixed fractions',
        'Mixed fractions are correctly added and subtracted'
      ),
      A(
        '1.3(f)',
        'Multiplication of Decimals',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Multiplication of decimals',
        [
          'i. Multiply decimal numbers by whole numbers and by decimals while placing the decimal point accurately.',
          'ii. Solve practical real-life problems involving multiplication of decimals.',
        ],
        8,
        'Questions and discussion',
        'Real objects and online programmes related to multiplication of decimals',
        'Decimals are correctly multiplied'
      ),
      A(
        '1.3(g)',
        'Division of Numbers (Up to Three Decimal Places)',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Divide numbers to obtain an answer with no more than three decimal places',
        [
          'i. Divide whole numbers and decimals to obtain quotients accurate up to three decimal places.',
          'ii. Apply decimal division techniques to solve everyday measurement and sharing problems.',
        ],
        8,
        'Real examples, Questions and answers',
        'Division to decimal chart, abacus, and online programmes related to dividing numbers up to three decimal places',
        'Decimals to get answers with no more than three decimal places are correctly divided'
      ),
      A(
        '1.3(h)',
        'Converting Percentages Into Fractions and Decimals',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Convert percentages into fractions and decimals',
        [
          'i. Explain the meaning of percentages and convert percentages into simplified fractions using percentage cards.',
          'ii. Convert percentages into decimals accurately and solve everyday percentage conversion problems.',
        ],
        8,
        'Real objects, Questions and answers',
        'Various percentage cards, abacus, and online programmes related to converting percentages into fractions and decimals',
        'Percentages into fractions and decimals are correctly identified'
      ),
      A(
        '1.4(a)',
        'Concept of Algebra',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.4 Demonstrate an elementary understanding of algebra',
        'Explain the concept of algebra',
        [
          'i. Explain the meaning of algebra using real objects, alphabet charts, and unknown quantity examples.',
          'ii. Represent everyday unknown quantities using letters and simple algebraic statements.',
        ],
        8,
        'Real objects',
        'Alphabet chart, abacus, alphabet cards, and online programmes related to algebra',
        'Concept of algebra is correctly explained'
      ),
      A(
        '1.4(b)',
        'Terms, Variables and Coefficients in Algebraic Expressions',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.4 Demonstrate an elementary understanding of algebra',
        'Identify term, variables, and coefficients in algebraic expressions',
        [
          'i. Identify terms, variables, constants, and coefficients in given algebraic expressions using charts and cards.',
          'ii. Distinguish like and unlike terms in algebraic expressions.',
        ],
        10,
        'Questions and answers',
        'Term, variables and coefficients chart, algebraic cards, and online programmes related to algebra',
        'Term, variables, and coefficients of algebraic expressions are correctly identified'
      ),
      A(
        '1.4(c)',
        'Writing Algebraic Equations',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.4 Demonstrate an elementary understanding of algebra',
        'Write algebraic equations',
        [
          'i. Translate everyday verbal statements into accurate algebraic expressions and equations.',
          'ii. Distinguish between algebraic expressions and algebraic equations using charts and guided practice.',
        ],
        10,
        'Questions and discussions',
        'Algebraic expression chart, alphabet chart, and online programmes related to writing algebraic equations',
        'Algebraic equations are correctly written'
      ),
      A(
        '1.4(d)',
        'Simplifying Algebraic Expressions',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.4 Demonstrate an elementary understanding of algebra',
        'Simplify algebraic expressions using the right sequence of mathematical operations',
        [
          'i. Collect and combine like terms in algebraic expressions accurately.',
          'ii. Apply the correct order of mathematical operations to simplify algebraic expressions related to real-life contexts.',
        ],
        14,
        'Questions and discussions',
        'Alphabet chart, abacus, number tray, and online programmes related to simplifying algebraic expressions',
        'Algebraic expressions using the right sequence of mathematical operations are correctly simplified'
      ),
      A(
        '1.4(e)',
        'Solving Simple Algebraic Equations',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.4 Demonstrate an elementary understanding of algebra',
        'Calculate simple equations',
        [
          'i. Solve simple one-step and two-step linear algebraic equations using real objects, sticks, and balance models.',
          'ii. Check solutions by substitution and solve real-life word problems using simple equations.',
        ],
        12,
        'Real objects',
        'Alphabet chart, cards, sticks, abacus, number tray, and online programmes related to calculating simple equations',
        'Simple algebraic equations are correctly calculated'
      ),
      A(
        '2.1(a)',
        'Financial Problems Involving Sale and Purchase',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of financial mathematics',
        'Solve problems involving sale and purchase',
        [
          'i. Play structured classroom buying-and-selling games using money specimens to calculate total bills, profit, and loss.',
          'ii. Solve group word problems involving sale, purchase, bills, and change, and present solutions to the class.',
        ],
        12,
        'Games, Group discussion',
        'Money (specimen), real money, various objects, and online programmes related to solving problems involving sale and purchase',
        'Problems involving sale and purchase are correctly solved'
      ),
    ],
  },

  'STANDARD SIX': {
    ppw: 6,
    orient: false,
    book: "TIE (2023). Mathematics Pupil's Book Standard Six & Mathematics Syllabus Standard III–VI. Dar es Salaam: TIE.",
    activities: [
      A(
        '1.1(a)',
        'Problems Involving Distance, Speed and Time',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.1 Demonstrate an understanding of measurements',
        'Solve problems involving distance and time',
        [
          'i. Relate distance, speed, and time using clocks, simple maps, tape measures, and real travel examples.',
          'ii. Calculate distance, time, or speed accurately and solve everyday journey word problems.',
        ],
        18,
        'Drawn examples from real objects, Group discussion',
        'Clock, simple maps, tape measure, and online programmes related to solving problems involving distance and time',
        'Problems involving distance and time are adequately solved'
      ),
      A(
        '1.2(a)',
        'Surface Area and Volume of Three-Dimensional Figures',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.2 Demonstrate an understanding of elementary geometry',
        'Calculate the area and volume of three dimensional figures (rectangular parallelepiped, square parallelepiped and cylinder)',
        [
          'i. Identify faces, edges, and dimensions of rectangular parallelepipeds (cuboids), square parallelepipeds (cubes), and cylinders from real boxes and drawings.',
          'ii. Calculate surface areas of cuboids, cubes, and cylinders accurately.',
          'iii. Calculate volumes of cuboids, cubes, and cylinders and solve applied 3D geometry problems.',
        ],
        40,
        'Drawings of objects',
        'Real objects, photos, drawings of objects on manila cards, marker pen, box, and online programmes related to area and volume of 3D figures',
        'Area and volume of three-dimensional figures are correctly calculated'
      ),
      A(
        '1.2(b)',
        'Angles in Plane Figures (Triangle, Rectangle and Circle)',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.2 Demonstrate an understanding of elementary geometry',
        'Calculate degree of angles in plane figures (triangle, rectangle and circle)',
        [
          'i. Measure and calculate interior and missing angles in triangles and rectangles using protractors and angle-sum properties.',
          'ii. Calculate angles around a point and central angles in circles from geometric drawings on boards and manila cards.',
        ],
        32,
        'Drawings of objects',
        'Protractors, manila cards with drawings of objects, and online programmes related to calculating degrees of angles in plane figures',
        'Degree of angles in plane figures are correctly calculated'
      ),
      A(
        '1.2(c)',
        'Types of Triangles and Pythagoras’ Theorem',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.2 Demonstrate an understanding of elementary geometry',
        "Describe types of triangles and Pythagoras' theorem",
        [
          'i. Classify triangles by sides and angles (equilateral, isosceles, scalene, right-angled) using drawings on manila cards.',
          "ii. Derive and apply Pythagoras' theorem (a² + b² = c²) to calculate unknown sides of right-angled triangles.",
        ],
        30,
        'Drawings of objects',
        "Protractors, manila cards, marker pens, and online programmes related to types of triangles and Pythagoras' theorem",
        "Types of triangles and Pythagoras' theorem are correctly described"
      ),
      A(
        '1.3(a)',
        'Square of a Number',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Calculate the square of a number',
        [
          'i. Explain square notation and calculate squares of whole numbers, fractions, and decimals using number charts.',
          'ii. Solve practical problems involving squares of numbers.',
        ],
        12,
        'Group discussion',
        'Number chart and symbol of squares, and online programmes related to calculating the square of a number',
        'The square of a number is correctly calculated'
      ),
      A(
        '1.3(b)',
        'Square Root of a Number',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Calculate the square root of a number',
        [
          'i. Explain the square root symbol and calculate square roots of perfect square numbers using prime factorisation and charts.',
          'ii. Apply square root calculations to solve geometry and everyday numerical problems.',
        ],
        12,
        'Group discussion',
        'Number chart and symbol of square roots, and online programmes related to calculating the square root of a number',
        'Square root of a number is calculated correctly'
      ),
      A(
        '1.3(c)',
        'Concept of Integers',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Explain the concept of integers',
        [
          'i. Explain positive integers, zero, and negative integers using real-life contexts (temperature, altitude, gain/loss) and coloured counters.',
          'ii. Represent and compare integers on a number line accurately.',
        ],
        12,
        'Real examples',
        'Coloured papers, coloured learning tablet, money, books, pens, and counters',
        'Concept of integers is correctly explained'
      ),
      A(
        '1.3(d)',
        'Operations on Integers',
        '1.0 Demonstrate mastery of elementary mathematical skills',
        '1.3 Demonstrate an understanding of elementary mathematical skills',
        'Perform operations in integers',
        [
          'i. Add and subtract integers using coloured zero-pair cards and number line models.',
          'ii. Multiply and divide integers accurately and solve mixed integer operations.',
        ],
        16,
        'Games and learning activities, Questions and discussions',
        'Number tray, number chart, abacus, and online programmes related to performing mathematical operations in integers',
        'Operations with integers are correctly performed'
      ),
      A(
        '2.1(a)',
        'Concept of Statistics',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of elementary statistics and its applications',
        'Explain the concept of statistics',
        [
          'i. Collect, sort, and organise raw data from mixed classroom object groups and everyday community statistics.',
          'ii. Practise drawing simple statistical diagrams to summarise collected data.',
        ],
        16,
        'Group discussion, Practical exercises',
        'Groups of mixed objects, maps showing real statistics, geographical illustrations, photos and videos showing data and statistical information',
        'Concept of statistics is clearly explained'
      ),
      A(
        '2.1(b)',
        'Mean, Median and Mode of Ungrouped Data',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of elementary statistics and its applications',
        'Find the mean, median and mode of ungrouped data',
        [
          'i. Calculate the arithmetic mean (average) of ungrouped datasets using real classroom and community examples.',
          'ii. Determine the median and mode of ungrouped datasets and verify calculations using online programmes.',
        ],
        22,
        'Real examples, Online programmes',
        'Groups of different objects, and online programmes related to finding mean, median and mode of ungrouped data',
        'The mean, median and mode of ungrouped data is correctly calculated'
      ),
      A(
        '2.1(c)',
        'Statistical Diagrams (Pie Charts and Histograms)',
        '2.0 Demonstrate mastery of elementary application of mathematics',
        '2.1 Demonstrate an understanding of elementary statistics and its applications',
        'Interpretation and presentation of data using statistical diagrams (pie charts and histograms)',
        [
          'i. Interpret data presented in pie charts and histograms from real-world statistical charts.',
          'ii. Collect community data in a group project and present the findings accurately using pie charts and histograms.',
        ],
        24,
        'Real examples, Project',
        'Real statistical data charts in pie and histograms, online programmes related to creating charts and graphs, and geographical drawings',
        'Data in statistical diagrams are correctly interpreted and presented'
      ),
    ],
  },
};

/**
 * Official TIE (2023) Science Syllabus for Primary Education Standard III–VI
 * Source: Ministry of Education, Science and Technology (2023). Science Syllabus for Primary Education Standard III–VI. TIE.
 * ISBN: 978-9987-09-860-6 | Std III–IV: 7 periods/week; Std V–VI: 6 periods/week (40 minutes each)
 */
export const PRIMARY_SCIENCE_SYLLABI: Partial<Record<TieFormKey, TieFormSyllabus>> = {
  'STANDARD THREE': {
    ppw: 7,
    orient: false,
    book: "TIE (2023). Science Pupil's Book Standard Three & Science Syllabus Standard III–VI. Dar es Salaam: TIE.",
    activities: [
      A(
        '1.1(a)',
        'Concept and Branches of Science',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Explain the concept of science (meaning and branches of science)',
        [
          'i. Brainstorm and discuss the meaning of science and its relevance in everyday life using scenarios and Q&A.',
          'ii. Identify the main branches of science and enact simple role-plays illustrating how each branch works in daily life.',
        ],
        22,
        'Brainstorming, Group discussion, Questions and answers, Role-play, Scenario',
        'Science kit and videos/animations showing branches of science',
        'The concept of science is clearly explained'
      ),
      A(
        '1.1(b)',
        'Human Sensory Organs',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Describe the human sensory organs',
        [
          'i. Identify the five human sensory organs (eyes, ears, nose, tongue, and skin) using models, pictures, and charts.',
          'ii. Discuss the functions of each sensory organ and share everyday experiences of how we care for them.',
        ],
        22,
        'Brainstorming, Group discussion',
        'Diagrams, pictures, charts showing human sensory organs, and models of the human sensory organs',
        'Human sensory organs are clearly explained'
      ),
      A(
        '1.2(a)',
        'Observing Objects in the Environment',
        '1.0 Demonstrate mastery of scientific theories',
        '1.2 Make simple scientific observations',
        'Identify different objects in the environment',
        [
          'i. Investigate the school surroundings in groups to observe and list different natural and human-made objects.',
          'ii. Classify observed objects according to observable properties (size, shape, source of heat or sound, and material).',
        ],
        14,
        'Investigation',
        'Science kit, source of heat, source of sound, stones, plants, animals, and non-living things found in the environment',
        'Different objects in the environment are correctly identified'
      ),
      A(
        '1.2(b)',
        'Living and Non-Living Things',
        '1.0 Demonstrate mastery of scientific theories',
        '1.2 Make simple scientific observations',
        'Identify living and non-living things',
        [
          'i. Conduct simple observations and scientific investigations to identify key characteristics of living things.',
          'ii. Compare living and non-living things found in the environment through group discussions and guiding questions.',
        ],
        16,
        'Scientific investigation, Group discussion, Questions and answers',
        'Plants, animals, non-living things such as stones, videos, animations, simulations, and pictures',
        'Living and non-living things are correctly identified'
      ),
      A(
        '1.2(c)',
        'Main Groups of Living Things (Plants and Animals)',
        '1.0 Demonstrate mastery of scientific theories',
        '1.2 Make simple scientific observations',
        'Identify the main groups of living things (plants and animals)',
        [
          'i. Use inquiry-based learning to observe and group living things in the local environment into plants and animals.',
          'ii. Compare observable features of plants and animals using real specimens, diagrams, and charts.',
        ],
        14,
        'Inquiry-based learning, Questions and answers',
        'Plants, animals, diagrams, pictures, and charts showing plants and animals',
        'Main groups of living things are clearly identified'
      ),
      A(
        '2.1(a)',
        'Basic Steps in Conducting Scientific Investigations',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct simple scientific experiments',
        'Describe basic steps in conducting scientific investigations',
        [
          'i. Explain the meaning of scientific investigation and discuss its basic sequential steps in groups.',
          'ii. Practise applying basic investigation steps (observing, measuring, recording) to simple classroom tasks.',
        ],
        15,
        'Questions and answers, Group discussion, Inquiry-based learning',
        'Ruler, notebook, pencil, weighing balances, stopwatch, tape measure, beaker, measuring cylinder, basin, tin, basket, bucket, and sack',
        'Steps for conducting scientific investigations are clearly described'
      ),
      A(
        '2.1(b)',
        'Elementary Experiments on Living and Non-Living Things',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct simple scientific experiments',
        'Conduct elementary experiments on various living and non-living things',
        [
          'i. Perform hands-on elementary experiments investigating basic needs and characteristics of living things (e.g., water and light for plants).',
          'ii. Carry out simple comparative observations on non-living things (stones, sand, books) and record findings.',
        ],
        14,
        'Hands-on activities',
        'Plants, animals, stones, football, books, and some sand',
        'Elementary experiments on various living and non-living things are correctly conducted'
      ),
      A(
        '2.1(c)',
        'Caring for Living Things in the Environment',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct simple scientific experiments',
        'Care for living things in the environment',
        [
          'i. Brainstorm and explore through gallery walk the importance of living things and proper ways to care for plants and animals.',
          'ii. Carry out a practical school garden or pet-care project demonstrating responsible care for living things.',
        ],
        14,
        'Brainstorming, Group discussion, Gallery walk, Project work',
        'Garden of flowers, vegetables, trees, and animals',
        'Living things are cared for correctly in the environment'
      ),
      A(
        '3.1(a)',
        'Using ICT to Play Science Learning Games',
        '3.0 Demonstrate mastery of ICT skills',
        '3.1 Use ICT for learning',
        'Use ICT to play simple games that promote ability to explain scientific phenomena and concepts',
        [
          'i. Discuss safety rules and basic procedures for operating ICT devices (computers, tablets, smartphones) for learning.',
          'ii. Follow interactive demonstrations and play simple educational ICT games that reinforce scientific concepts and phenomena.',
        ],
        44,
        'Discussion, Demonstration, Hands-on activities',
        'Smartphones, computer, tablet, television, camera, printer, and scanner',
        'ICT is used properly to play simple games'
      ),
    ],
  },

  'STANDARD FOUR': {
    ppw: 7,
    orient: false,
    book: "TIE (2023). Science Pupil's Book Standard Four & Science Syllabus Standard III–VI. Dar es Salaam: TIE.",
    activities: [
      A(
        '1.1(a)',
        'Basic Principles of Health and Safety Signs',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Explain the basic principles of health (balanced diet, physical exercises, personal and environmental hygiene, safety signs and symbols)',
        [
          'i. Brainstorm and discuss balanced diet, physical exercise, and personal/environmental hygiene using case studies and a health guest speaker.',
          'ii. Interpret common safety signs and symbols and explain how following health principles protects well-being.',
        ],
        8,
        'Brainstorming, Group discussion, Guest speaker, Questions and answers, Case study/scenarios',
        'Tools for personal and environmental hygiene, charts and diagrams showing safety signs and symbols, videos and animations',
        'The basic principles of health are clearly explained'
      ),
      A(
        '1.1(b)',
        'Common Human Diseases (Causes, Transmission and Prevention)',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Describe types of common human diseases (modes of transmission, causes, control and preventions)',
        [
          'i. Identify common communicable and non-communicable human diseases, their causes, and modes of transmission with guidance from brochures or a health expert.',
          'ii. Analyse case studies and scenarios to propose practical ways of controlling and preventing common human diseases.',
        ],
        8,
        'Group discussion, Guest speaker, Case study/scenario',
        'Videos, pictures, animations demonstrating hygiene and health, brochures or pamphlets of various common human diseases',
        'Types of human diseases are correctly described'
      ),
      A(
        '1.1(c)',
        'Concept, Types and Characteristics of Matter',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Explain the concept of matter (types and characteristics)',
        [
          'i. Explain the meaning of matter and classify everyday objects into solids, liquids, and gases.',
          'ii. Discuss and compare observable physical characteristics of solids, liquids, and gases.',
        ],
        7,
        'Questions and answers, Group discussion',
        'Various materials in solid, liquid and gas forms, pictures and animations illustrating types of matter',
        'The concept of matter is clearly explained'
      ),
      A(
        '1.1(d)',
        'Concept of Combustion (Meaning, Causes and Effects)',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Explain the concept of combustion (meaning, causes and effects)',
        [
          'i. Explore combustible and non-combustible materials in the environment and identify conditions necessary for combustion.',
          'ii. Observe safe teacher-guided combustion demonstrations and discuss useful and harmful effects of combustion.',
        ],
        7,
        'Questions and answers, Inquiry-based learning, Group discussion, Practical',
        'Matches or lighter, combustible materials such as papers and wood, animations showing burning of combustible materials',
        'The concept of combustion is clearly explained'
      ),
      A(
        '1.2(a)',
        'Life Cycle of Insect Vectors',
        '1.0 Demonstrate mastery of scientific theories',
        '1.2 Make simple scientific observations',
        'Investigate the life cycle of insect vectors (housefly, cockroach and mosquito)',
        [
          'i. Conduct a local field trip and investigation to observe breeding sites and life-cycle stages of houseflies, cockroaches, and mosquitoes.',
          'ii. Compare complete and incomplete metamorphosis across insect vectors and discuss control measures in groups.',
        ],
        30,
        'Investigation, Field trip, Group discussion',
        'Science kit, insects such as houseflies, cockroaches and mosquitoes, charts, videos/animations showing stages of growth and development',
        'Life cycles of insect vectors are clearly investigated'
      ),
      A(
        '1.3(a)',
        'Types of Energy (Heat, Light and Sound) and Their Uses',
        '1.0 Demonstrate mastery of scientific theories',
        '1.3 Demonstrate a basic understanding of types of energy and their uses',
        'Describe types of energy (heat, light and sound energy) and their uses',
        [
          'i. Explore sources and characteristics of heat, light, and sound energy through brainstorming and inquiry activities.',
          'ii. Demonstrate and discuss everyday uses of heat, light, and sound energy at home and school.',
        ],
        30,
        'Brainstorming, Inquiry-based learning, Group discussion, Demonstration',
        'Thermometer, heater, batteries, electric wires, bulb, guitar, bell, radio, microphones, solar cells, speakers, videos and animations',
        'Types of energy and their uses are clearly described'
      ),
      A(
        '2.1(a)',
        'Simple Experiments on States of Matter',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct elementary scientific experiments',
        'Conduct simple experiments to investigate the states of matter',
        [
          'i. Analyse a case study and carry out hands-on experiments demonstrating shape, volume, and changes of state in solids, liquids, and gases.',
          'ii. Record observations from state-of-matter experiments and explain findings in groups.',
        ],
        10,
        'Case study, Hands-on activities',
        'Source of heat, materials in liquid, solid and gaseous forms',
        'Simple experiments on characteristics of matter are conducted correctly'
      ),
      A(
        '2.1(b)',
        'Simple Experiments on Importance of Air in Combustion',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct elementary scientific experiments',
        'Conduct simple experiments to demonstrate importance of air in combustion',
        [
          'i. Discuss safety precautions and perform simple hands-on experiments (e.g., covering a burning candle with a tin/jar) showing that air supports burning.',
          'ii. Conclude and explain why air (oxygen) is necessary for combustion in everyday life.',
        ],
        10,
        'Group discussion, Hands-on activities',
        'Science kit, sources of heat, combustible materials, and tin',
        'Simple experiments on importance of air in combustion are correctly conducted'
      ),
      A(
        '2.1(c)',
        'Simple Experiments on Heat, Light and Sound Energy',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct elementary scientific experiments',
        'Conduct simple experiments on heat, light and sound energy',
        [
          'i. Discuss experimental procedures and carry out guided investigations on heat transfer and light travel/reflection.',
          'ii. Perform simple experiments demonstrating how sound is produced by vibrations and record observations.',
        ],
        10,
        'Group discussion, Experimentation',
        'Sources of heat, light and sound, and science kit',
        'Simple experiments on heat, light and sound energy are correctly conducted'
      ),
      A(
        '3.1(a)',
        'Using ICT to Draw and Arrange Shapes in Logical Sequence',
        '3.0 Demonstrate mastery of elementary ICT skills',
        '3.1 Use ICT for learning',
        'Use ICT to draw and arrange various shapes in a logical sequence',
        [
          'i. Discuss procedures and observe interactive demonstrations for drawing shapes using simple ICT software.',
          'ii. Practise drawing, colouring, and arranging shapes in logical sequences on a computer or tablet.',
        ],
        25,
        'Group discussion, Demonstration',
        'Mobile phone, computer tablet, simple programme software for drawing and arranging various shapes',
        'ICT is used properly to draw and arrange various shapes in a logical sequence'
      ),
      A(
        '4.1(a)',
        'Developing Single-Shape Games with Block-Based Programming',
        '4.0 Design simple computer programme',
        '4.1 Design simple computer programme',
        'Develop simple games that use a single shape by using block-based programming language',
        [
          'i. Observe interactive demonstrations of block-based programming interfaces (e.g., Scratch) and basic motion/event blocks.',
          'ii. Create, test, and present a simple single-shape interactive game project using block-based programming.',
        ],
        30,
        'Project work, Demonstration',
        'Computer programmes, computer, and projector',
        'Simple games that use a single shape are correctly developed by using block-based programming languages'
      ),
    ],
  },

  'STANDARD FIVE': {
    ppw: 6,
    orient: false,
    book: "TIE (2023). Science Pupil's Book Standard Five & Science Syllabus Standard III–VI. Dar es Salaam: TIE.",
    activities: [
      A(
        '1.1(a)',
        'Human Digestive System (Meaning, Parts and Functions)',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Explain the human digestive system (meaning, parts and their functions)',
        [
          'i. Brainstorm the meaning of digestion and identify major parts of the human digestive system using models and charts.',
          'ii. Explain the functions of each digestive organ and trace food movement using ICT simulations.',
        ],
        12,
        'Brainstorming, Discussion, ICT-based learning',
        'Models, charts, diagrams and animations showing the human digestive system',
        'Human digestive system is correctly explained'
      ),
      A(
        '1.1(b)',
        'Human Reproductive Systems',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Explain the human reproductive systems',
        [
          'i. Identify and discuss main parts and functions of the male and female human reproductive systems in manageable groups.',
          'ii. Observe educational diagrams and ICT simulations to explain reproductive health and hygiene practices.',
        ],
        11,
        'Discussion, ICT-based learning',
        'Models, pictures, diagrams, videos and animations showing human reproductive systems',
        'Female and male reproductive systems are correctly explained'
      ),
      A(
        '1.1(c)',
        'Growth in Animals and Plants',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Explain the growth in animals and plants',
        [
          'i. Brainstorm the meaning of growth and discuss essential conditions required for growth in plants and animals.',
          'ii. Compare observable stages of growth in selected animals and plants using models, videos, and pictures.',
        ],
        11,
        'Brainstorming, Discussion',
        'Science kit, models, animations, videos, and pictures showing growth in animals and plants',
        'Growth in animals and plants is clearly explained'
      ),
      A(
        '1.1(d)',
        'Stages of Development of the Human Body',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate an elementary understanding of scientific theories',
        'Explain the stages of development of the human body',
        [
          'i. Identify the main stages of human body development (infancy, childhood, adolescence, adulthood, old age) using charts and posters.',
          'ii. Discuss physical and developmental changes across stages through group discussions and Q&A.',
        ],
        11,
        'Discussion, Questions and answers',
        'Animations, videos, pictures, charts and posters about stages of development of the human body',
        'Stages of development of the human body are correctly explained'
      ),
      A(
        '1.2(a)',
        'Concept, Properties and Applications of Magnetism',
        '1.0 Demonstrate mastery of scientific theories',
        '1.2 Demonstrate a basic understanding of types of energy and their uses',
        'Explain the concept of magnetism (meaning, properties and applications)',
        [
          'i. Explain the meaning of magnetism and distinguish magnetic (ferromagnetic) from non-magnetic materials using real magnets and videos.',
          'ii. Explore key properties of magnets (poles, attraction, repulsion) and investigate everyday uses of magnets through gallery walks and discussions.',
        ],
        45,
        'Questions and answers, ICT-based learning, Discussion, Gallery walk',
        'Magnet, science kit, ferromagnetic materials including metals such as iron, animations and videos showing properties and uses of magnets',
        'Concept of magnetism is correctly explained'
      ),
      A(
        '2.1(a)',
        'Simple Scientific Experiments on Growth in Animals and Plants',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct elementary scientific experiments',
        'Conduct simple scientific experiments on growth in animals and plants',
        [
          'i. Describe experimental procedures and set up seed germination and plant growth observations measuring height over time.',
          'ii. Observe and record growth changes in plants and small animals/insects accurately in tables.',
        ],
        23,
        'Questions and answers, Experimentation',
        'Science kit, animals, insects, plant seeds, tape measure or ruler, animations, videos and pictures showing growth stages',
        'Simple scientific experiments on growth in animals and plants are correctly conducted'
      ),
      A(
        '2.1(b)',
        'Simple Experiments on Magnetic Properties',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct elementary scientific experiments',
        'Conduct simple experiments to demonstrate magnetic properties',
        [
          'i. Perform group experiments testing attraction/repulsion between magnetic poles and sorting ferromagnetic materials.',
          'ii. Investigate magnetic force across barriers and record experimental conclusions clearly.',
        ],
        22,
        'Experimentation',
        'Science kit, magnets, ferromagnetic materials including iron, videos and animations showing magnetic properties',
        'Simple experiments to demonstrate magnetic properties are correctly conducted'
      ),
      A(
        '3.1(a)',
        'Developing Two-Shape Games with Block-Based Programming',
        '3.0 Design simple computer programme',
        '3.1 Design simple computer programme',
        'Develop simple games that use two shapes by using block-based programming language',
        [
          'i. Discuss game logic and follow teacher demonstrations on coordinating two interactive shapes/sprites using block-based coding.',
          'ii. Design, code, debug, and present a simple two-shape game through hands-on computer activities.',
        ],
        40,
        'Discussion, Demonstration, Hands-on activities',
        'Computer, computer program, and projector',
        'Block-based programming language is used correctly to develop simple games of two shapes'
      ),
    ],
  },

  'STANDARD SIX': {
    ppw: 6,
    orient: false,
    book: "TIE (2023). Science Pupil's Book Standard Six & Science Syllabus Standard III–VI. Dar es Salaam: TIE.",
    activities: [
      A(
        '1.1(a)',
        'Respiratory Systems in Animals and Plants',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate elementary understanding of scientific theories',
        'Explain respiratory systems in animals and plants (meaning, parts and mechanisms)',
        [
          'i. Brainstorm the meaning of respiration and identify parts of human/animal and plant respiratory structures using models and diagrams.',
          'ii. Explain breathing and gaseous exchange mechanisms in humans and plants using group discussions and ICT simulations.',
        ],
        12,
        'Brainstorming, Group discussion, ICT-based learning',
        'Pictures, diagrams and models of respiratory systems of humans and plants, videos/animations showing mechanisms of respiration',
        'Respiratory systems in animals and plants are clearly explained'
      ),
      A(
        '1.1(b)',
        'Concept of Acids and Bases',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate elementary understanding of scientific theories',
        'Explain the concept of acids and bases (meaning, properties, source and uses)',
        [
          'i. Discuss the meaning, natural/everyday sources, and uses of acids and bases in groups.',
          'ii. Use litmus paper practicals on safe everyday substances to explain observable properties of acids and bases.',
        ],
        11,
        'Group discussion, Practicals',
        'Real objects containing acids and bases, and litmus papers',
        'The concepts of acids and bases are clearly explained'
      ),
      A(
        '1.1(c)',
        'Concept, Types and Uses of Machines',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate elementary understanding of scientific theories',
        'Explain the concept of a machine (meaning, type and uses)',
        [
          'i. Explain the meaning of a machine and classify simple and complex machines using Q&A, videos, and local field visits.',
          'ii. Perform hands-on tasks with simple machines (levers, pulleys, inclined planes) to explain how machines make work easier.',
        ],
        11,
        'Questions and answers, Group discussion, Field trip, Hands-on activities',
        'Simple and complex machines, videos and animations showing uses of machines',
        'The concept of a machine is clearly explained'
      ),
      A(
        '1.1(d)',
        'Concepts of Floating and Sinking',
        '1.0 Demonstrate mastery of scientific theories',
        '1.1 Demonstrate elementary understanding of scientific theories',
        'Explain the concepts of floating and sinking',
        [
          'i. Discuss why some objects float while others sink in water using real objects such as wood, coins, and water containers.',
          'ii. Identify physical characteristics (shape, density, buoyancy) of objects that float or sink.',
        ],
        11,
        'Group discussion, Questions and answers',
        'Real objects such as water, piece of wood, and coins',
        'The concepts of floating and sinking of objects are explained clearly'
      ),
      A(
        '1.2(a)',
        'Concept, Sources and Uses of Electricity',
        '1.0 Demonstrate mastery of scientific theories',
        '1.2 Demonstrate a basic understanding of types of energy and their uses',
        'Explain the concept of electricity (meaning, sources and uses)',
        [
          'i. Discuss the meaning of electricity and identify renewable and non-renewable sources of electricity via a gallery walk.',
          'ii. Brainstorm everyday applications of electricity and essential electrical safety rules at home and school.',
        ],
        22,
        'Group discussion, Gallery walk, Brainstorming, Questions and answers',
        'Electric cables, switch, bulb, ammeter, voltmeter, and batteries',
        'The concept of electricity is clearly explained'
      ),
      A(
        '1.2(b)',
        'Simple Electric Circuit (Parts, Types, Symbols and Construction)',
        '1.0 Demonstrate mastery of scientific theories',
        '1.2 Demonstrate a basic understanding of types of energy and their uses',
        'Describe simple electric circuit (parts, type, symbols and constructions)',
        [
          'i. Identify components and standard circuit symbols (cell/battery, switch, bulb, wire, ammeter, voltmeter) and distinguish series and parallel circuits.',
          'ii. Follow teacher demonstrations to describe how parts are connected to construct a working simple electric circuit.',
        ],
        23,
        'Questions and answers, Group discussion, Demonstration',
        'Electric cables, bulb, switch, ammeter, voltmeter, and batteries',
        'The concept of simple electric circuit is explained clearly'
      ),
      A(
        '2.1(a)',
        'Simple Experiments Identifying Acids and Bases in the Environment',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct elementary scientific experiments',
        'Conduct simple experiments to identify acids and bases in the environment',
        [
          'i. Brainstorm common household and environmental substances that may contain acids or bases.',
          'ii. Test collected safe environmental substances with red and blue litmus papers and classify results as acidic, basic, or neutral.',
        ],
        11,
        'Brainstorming, Practicals',
        'Real objects that contain acids and bases, and litmus papers',
        'Experiments to identify acids and bases in substances in the environment are correctly conducted'
      ),
      A(
        '2.1(b)',
        'Simple Experiments About Machines',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct elementary scientific experiments',
        'Conduct simple experiments about machines',
        [
          'i. Conduct practical experiments using simple machines (levers, pulleys, wheels) to observe effort and load.',
          'ii. Design and construct a simple working machine model as a group project.',
        ],
        11,
        'Practicals, Project work',
        'Real objects, simple and complex machines',
        'Simple experiments about machines are correctly performed'
      ),
      A(
        '2.1(c)',
        'Simple Experiments on Floating or Sinking',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct elementary scientific experiments',
        'Conduct simple experiments on floating or sinking',
        [
          'i. Carry out water experiments predicting and testing which everyday objects float or sink, and observe water transport buoyancy.',
          'ii. Construct simple models demonstrating floating and sinking principles (e.g., boat hull vs. solid lump).',
        ],
        12,
        'Practicals, Field trip, Hands-on activities',
        'Real objects such as water, piece of wood, coins, air-filled balloon, and pictures of objects that float or sink',
        'Experiments to identify objects that float or sink are correctly conducted'
      ),
      A(
        '2.1(d)',
        'Experiments on Simple Electric Circuits',
        '2.0 Demonstrate mastery of elementary scientific skills',
        '2.1 Conduct elementary scientific experiments',
        'Conduct experiments on simple electric circuits',
        [
          'i. Assemble working open and closed simple electric circuits using batteries, cables, switches, and bulbs.',
          'ii. Investigate circuit structures (series vs. parallel) through hands-on project work and record bulb brightness observations.',
        ],
        11,
        'Project work, Hands-on activities',
        'Batteries, electric cables, bulb, and switch',
        'Experiments on construction of simple electric circuits are correctly conducted'
      ),
      A(
        '3.1(a)',
        'Developing Multi-Shape Games with Block-Based Programming',
        '3.0 Design simple computer programme',
        '3.1 Design simple computer programme',
        'Develop simple games that use more than two shapes using block-based programming languages',
        [
          'i. Discuss how block-based programming languages model scientific concepts and observe demonstrations connecting more than two shapes.',
          'ii. Build, test, and refine interactive games connecting three or more shapes in block-based programming practicals.',
        ],
        40,
        'Group discussion, Demonstration, Practicals',
        'Computer, projector, and computer programmes',
        'Appropriate block-based programming languages are used correctly to create simple games that connect more than two shapes'
      ),
    ],
  },
};
