// Sample practice content so the app works before the real question bank
// exists. Every question here was written for this app (none is copied from
// a past paper or textbook). Replace them with your reviewed questions.
//
// Each subject has three sample syllabuses (UTME, WAEC, NECO). They place the
// same topics in different sections and orders, the way the real syllabuses
// do, but the section names and objectives here are examples: copy the real
// ones from each exam body's official syllabus before launch.
//
// Chemistry topic ids match supabase/seed.sql. The other subjects' topics
// are not in the database yet.

import oxidationNumbersVideo from '../../assets/lessons/oxidation-numbers.mp4';
import { NOTES } from './sample-notes';
import type { ExamId, OptionLabel, Pack, PackLesson, PackQuestion, PackSyllabus, PackTopic, SubjectId } from './types';

const ALL_EXAMS: ExamId[] = ['UTME', 'WASSCE', 'NECO_SSCE'];
const LABELS: OptionLabel[] = ['A', 'B', 'C', 'D'];

const pad = (n: number, len: number) => String(n).padStart(len, '0');

function q(
  n: number,
  subjectId: SubjectId,
  topicId: string,
  stem: string,
  options: [string, string, string, string],
  correct: OptionLabel,
  steps: string,
  commonMistake?: string,
  difficulty: 1 | 2 | 3 = 2,
  expectedSeconds = 45,
): PackQuestion {
  const id = `d0000000-0000-0000-0000-${pad(n, 12)}`;
  const opts = options.map((text, i) => ({
    id: `e0000000-0000-0000-${pad(n - 1, 4)}-${pad(i + 1, 12)}`,
    label: LABELS[i],
    text,
  }));
  return {
    id,
    subjectId,
    topicId,
    stem,
    options: opts,
    correctOptionId: opts[LABELS.indexOf(correct)].id,
    explanation: { steps, commonMistake },
    exams: ALL_EXAMS,
    difficulty,
    expectedSeconds,
  };
}

function topic(
  id: string,
  subjectId: SubjectId,
  name: string,
  comesUpOften: boolean,
  notes: string,
  quickRules?: string,
  video?: PackLesson['video'],
): PackTopic {
  return { id, subjectId, name, comesUpOften, quickRules, lesson: { notes: { body: notes }, video } };
}

// One exam's syllabus: sections in that exam body's order, each listing its
// topics as [topicId, objectives].
type SectionInput = [name: string, topics: [topicId: string, objectives?: string[]][]];

function syllabus(examId: ExamId, sections: SectionInput[]): PackSyllabus {
  return {
    examId,
    examYear: 2027,
    sections: sections.map(([name, topics]) => ({
      name,
      topics: topics.map(([topicId, objectives = []]) => ({ topicId, objectives })),
    })),
  };
}

// ---------------------------------------------------------------------------
// Chemistry
// ---------------------------------------------------------------------------

const C = (n: number) => `c0000000-0000-0000-0000-${pad(n, 12)}`;

const chemistry: Pack = {
  subjectId: 'chemistry',
  version: 1,
  sample: true,
  topics: [
    topic(C(3), 'chemistry', 'Separation techniques', true, NOTES.separation),
    topic(C(13), 'chemistry', 'The mole and stoichiometry', true, NOTES.mole,
      '- Moles = mass ÷ molar mass.\n- Molar mass is the sum of the relative atomic masses in the formula, in g/mol.\n- One mole of any substance contains 6.02 × 10^23^ particles.'),
    topic(C(22), 'chemistry', 'Gas laws', true, NOTES.gasLaws,
      '- Boyle: P~1~V~1~ = P~2~V~2~ at constant temperature.\n- Charles: V~1~/T~1~ = V~2~/T~2~ at constant pressure.\n- Always use kelvin: K = °C + 273.'),
    topic(C(31), 'chemistry', 'Atomic structure', true, NOTES.atomicStructure,
      '- Atomic number = number of protons.\n- Mass number = protons + neutrons.\n- In a neutral atom, electrons = protons.'),
    topic(C(32), 'chemistry', 'Chemical bonding', true, NOTES.bonding),
    topic(C(42), 'chemistry', 'Oxidation numbers', true, NOTES.oxidationNumbers,
      '- An element on its own is 0.\n- In their compounds, Group 1 metals are +1 and Group 2 metals are +2.\n- Oxygen is −2, except in peroxides (−1).\n- Hydrogen is +1, except in metal hydrides (−1).\n- In a compound the numbers add up to 0; in an ion, to its charge.',
      {
        title: 'Oxidation numbers, step by step',
        file: oxidationNumbersVideo,
        durationSec: 57,
        silent: true,
        chapters: [
          { atSec: 0, name: 'Introduction' },
          { atSec: 5, name: 'What an oxidation number is' },
          { atSec: 9, name: 'The five rules' },
          { atSec: 27, name: 'Worked example: KMnO₄' },
          { atSec: 41, name: 'Worked example: Cr₂O₇²⁻' },
        ],
      }),
  ],
  syllabuses: [
    syllabus('UTME', [
      ['Separation of mixtures and purification', [
        [C(3), ['Choose the right method for separating a given mixture', 'Tell pure substances from impure ones by their melting and boiling points']],
      ]],
      ['Chemical combination', [
        [C(13), ['Calculate moles from mass and molar mass', 'Use balanced equations to work out reacting masses and volumes']],
      ]],
      ['Kinetic theory of matter and gas laws', [
        [C(22), ['State and use Boyle’s and Charles’s laws', 'Solve problems with the general gas equation']],
      ]],
      ['Atomic structure and bonding', [
        [C(31), ['Work out the protons, neutrons and electrons in an atom', 'Write the electron arrangement of the first 20 elements']],
        [C(32), ['Tell ionic, covalent and metallic bonds apart', 'Relate the properties of a compound to its bonding']],
      ]],
      ['Oxidation and reduction', [
        [C(42), ['Work out the oxidation number of an element in a compound or ion', 'Use oxidation numbers to tell oxidation from reduction', 'Use oxidation numbers in the names of compounds']],
      ]],
    ]),
    syllabus('WASSCE', [
      ['Structure of the atom', [
        [C(31), ['Describe the particles in an atom, with their charges and masses', 'Explain isotopes and calculate relative atomic mass']],
      ]],
      ['Standard separation techniques for mixtures', [
        [C(3), ['Describe filtration, distillation, chromatography and the other techniques', 'Say how each technique is used in the laboratory and in industry']],
      ]],
      ['Chemical bonds', [
        [C(32), ['Explain how ionic and covalent bonds form', 'Compare the properties of ionic and covalent compounds']],
      ]],
      ['Stoichiometry and chemical reactions', [
        [C(13), ['Use the mole and the Avogadro constant in calculations', 'Calculate reacting masses and volumes from equations']],
      ]],
      ['States of matter', [
        [C(22), ['State Boyle’s law, Charles’s law and the general gas law', 'Use the gas laws in calculations, with temperature in kelvin']],
      ]],
      ['Redox reactions', [
        [C(42), ['Explain oxidation and reduction as a change in oxidation number', 'Work out oxidation numbers in compounds and ions', 'Balance redox equations in acidic and alkaline solutions']],
      ]],
    ]),
    syllabus('NECO_SSCE', [
      ['Particulate nature of matter', [
        [C(31), ['Describe the structure of the atom', 'Work out protons, neutrons and electrons from the atomic and mass numbers']],
      ]],
      ['Chemical combination', [
        [C(32), ['Explain electrovalent and covalent combination', 'Give examples of compounds with each type of bond']],
      ]],
      ['Gas laws', [
        [C(22), ['State the gas laws', 'Solve simple problems using the gas laws']],
      ]],
      ['Standard separation techniques for mixtures', [
        [C(3), ['Choose and describe a technique for separating a mixture', 'Carry out simple separations in the laboratory']],
      ]],
      ['Mass and volume relationships', [
        [C(13), ['Use the mole in calculations of mass and volume', 'Use the molar volume of a gas at s.t.p.']],
      ]],
      ['Oxidation and reduction (redox) reactions', [
        [C(42), ['Calculate the oxidation numbers of elements in compounds', 'Use oxidation numbers in the IUPAC names of compounds', 'Identify what is oxidised and what is reduced in a reaction']],
      ]],
    ]),
  ],
  questions: [
    q(1, 'chemistry', C(42), 'What is the oxidation number of manganese in KMnO~4~?',
      ['+2', '+4', '+6', '+7'], 'D',
      '1. Potassium is always +1, and each oxygen is −2.\n2. The compound is neutral: +1 + Mn + 4(−2) = 0\n3. So +1 + Mn − 8 = 0, which gives Mn = **+7**.',
      "Why not +6? That's manganese in K~2~MnO~4~, which has two potassium atoms."),
    q(2, 'chemistry', C(42), 'What is the oxidation number of sulphur in H~2~SO~4~?',
      ['+2', '+4', '+6', '−2'], 'C',
      '1. Each hydrogen is +1, so two give +2.\n2. Each oxygen is −2, so four give −8.\n3. The acid is neutral: +2 + S − 8 = 0, which gives S = **+6**.',
      'Why not +4? That is sulphur in H~2~SO~3~, which has one oxygen fewer.'),
    q(3, 'chemistry', C(42), 'What is the oxidation number of chromium in the dichromate ion, Cr~2~O~7~^2−^?',
      ['+3', '+6', '+7', '+12'], 'B',
      '1. Seven oxygens give 7 × (−2) = −14.\n2. The ion has a charge of −2, so 2Cr − 14 = −2.\n3. 2Cr = +12, so each chromium is **+6**.',
      'Why not +12? That is the total for both chromium atoms. Divide by 2.', 3, 60),
    q(4, 'chemistry', C(42), 'What is the oxidation number of nitrogen in the ammonium ion, NH~4~^+^?',
      ['−3', '+3', '+4', '+5'], 'A',
      '1. Four hydrogens give 4 × (+1) = +4.\n2. The ion has a charge of +1, so N + 4 = +1.\n3. That gives N = **−3**.',
      'Why not +5? That is nitrogen in the nitrate ion, NO~3~^−^.'),
    q(5, 'chemistry', C(42), 'What is the oxidation number of oxygen in hydrogen peroxide, H~2~O~2~?',
      ['−2', '−1', '0', '+1'], 'B',
      '1. Each hydrogen is +1, so two give +2.\n2. The compound is neutral: +2 + 2(O) = 0.\n3. So each oxygen is **−1**. Peroxides are the exception to the −2 rule.',
      "Why not −2? That is oxygen's usual value, but peroxides are the exception.", 1, 30),
    q(6, 'chemistry', C(42), 'In which of these compounds does hydrogen have an oxidation number of −1?',
      ['HCl', 'H~2~O', 'NaH', 'NH~3~'], 'C',
      '1. Hydrogen is −1 only in metal hydrides.\n2. NaH is sodium hydride: sodium is a Group 1 metal at +1.\n3. So hydrogen must be **−1** to make the compound neutral.',
      'In HCl, H~2~O and NH~3~ hydrogen is joined to a non-metal, so it is +1.', 2, 40),
    q(7, 'chemistry', C(42), 'What is the oxidation number of iron in Fe~2~O~3~?',
      ['+2', '+3', '+6', '−3'], 'B',
      '1. Three oxygens give 3 × (−2) = −6.\n2. The compound is neutral, so the two irons add up to +6.\n3. Each iron is **+3**.',
      'Why not +6? That is the total for both iron atoms.', 1, 35),
    q(8, 'chemistry', C(13), 'How many moles are there in 22 g of carbon(IV) oxide, CO~2~? (C = 12, O = 16)',
      ['0.25 mol', '0.5 mol', '1.0 mol', '2.0 mol'], 'B',
      '1. Molar mass of CO~2~ = 12 + 2(16) = 44 g/mol.\n2. Moles = mass ÷ molar mass = 22 ÷ 44 = **0.5 mol**.',
      'Why not 2.0? That divides 44 by 22. The mass goes on top.', 1, 40),
    q(9, 'chemistry', C(22), 'A gas occupies 200 cm^3^ at 300 K. At constant pressure, what volume will it occupy at 450 K?',
      ['133 cm^3^', '250 cm^3^', '300 cm^3^', '450 cm^3^'], 'C',
      "1. At constant pressure use Charles's law: V~1~/T~1~ = V~2~/T~2~.\n2. V~2~ = 200 × 450 ÷ 300 = **300 cm^3^**.",
      'Why not 133 cm^3^? That flips the ratio. Volume rises when temperature rises.', 2, 50),
    q(10, 'chemistry', C(3), 'Which method is best for getting pure water from salt solution?',
      ['Filtration', 'Distillation', 'Decantation', 'Sublimation'], 'B',
      '1. The salt is dissolved, so it passes through filter paper.\n2. Distillation boils the water off and condenses the steam, leaving the salt behind.\n3. So the answer is **distillation**.',
      'Filtration only removes solids that have not dissolved.', 1, 30),
    q(11, 'chemistry', C(32), 'Which of these compounds is held together by ionic bonds?',
      ['CH~4~', 'NaCl', 'HCl', 'H~2~O'], 'B',
      '1. Ionic bonds form when a metal gives electrons to a non-metal.\n2. Sodium is a metal and gives its outer electron to chlorine.\n3. So **NaCl** is ionic. The others are all non-metals sharing electrons.',
      'HCl contains chlorine too, but hydrogen is a non-metal, so the bond is covalent.', 1, 30),
    q(12, 'chemistry', C(31), 'An atom has a mass number of 23 and an atomic number of 11. How many neutrons does it have?',
      ['11', '12', '23', '34'], 'B',
      '1. Neutrons = mass number − atomic number.\n2. 23 − 11 = **12**.',
      'Why not 11? That is the number of protons.', 1, 25),
  ],
};

// ---------------------------------------------------------------------------
// Mathematics
// ---------------------------------------------------------------------------

const M = (n: number) => `c1000000-0000-0000-0000-${pad(n, 12)}`;

const mathematics: Pack = {
  subjectId: 'mathematics',
  version: 1,
  sample: true,
  topics: [
    topic(M(1), 'mathematics', 'Number bases', true, NOTES.numberBases,
      '- Each place is worth the base times the place to its right.\n- In base 2 the places are 1, 2, 4, 8, 16 … from the right.'),
    topic(M(2), 'mathematics', 'Indices and logarithms', true, NOTES.indices,
      '- a^m^ × a^n^ = a^m+n^\n- log(a^n^) = n log a\n- log(ab) = log a + log b'),
    topic(M(3), 'mathematics', 'Quadratic equations', true, NOTES.quadratics,
      '- For ax^2^ + bx + c = 0: sum of roots = −b/a, product = c/a.\n- Factorise by finding two numbers that multiply to ac and add to b.'),
    topic(M(4), 'mathematics', 'Circles: area and perimeter', false, NOTES.circles,
      '- Area = πr^2^\n- Circumference = 2πr'),
    topic(M(5), 'mathematics', 'Probability', true, NOTES.probability,
      '- When all outcomes are equally likely, probability = favourable outcomes ÷ all possible outcomes.\n- List every outcome when coins or dice are involved.'),
  ],
  syllabuses: [
    syllabus('UTME', [
      ['Number and numeration', [[M(1)], [M(2)]]],
      ['Algebra', [[M(3)]]],
      ['Geometry and trigonometry', [[M(4)]]],
      ['Statistics', [[M(5)]]],
    ]),
    syllabus('WASSCE', [
      ['Number and numeration', [[M(1)], [M(2)]]],
      ['Algebraic processes', [[M(3)]]],
      ['Mensuration', [[M(4)]]],
      ['Statistics and probability', [[M(5)]]],
    ]),
    syllabus('NECO_SSCE', [
      ['Number and numeration', [[M(2)], [M(1)]]],
      ['Algebraic processes', [[M(3)]]],
      ['Geometry', [[M(4)]]],
      ['Statistics', [[M(5)]]],
    ]),
  ],
  questions: [
    q(101, 'mathematics', M(2), 'Given that log~10~ 2 = 0.3010, find the value of log~10~ 8.',
      ['0.0903', '0.6020', '0.9030', '1.2040'], 'C',
      '1. Write 8 as a power of 2: 8 = 2^3^.\n2. log 8 = 3 log 2 = 3 × 0.3010 = **0.9030**.',
      'Why not 1.2040? That is 4 log 2, which is log 16.', 2, 45),
    q(102, 'mathematics', M(2), 'If 2^x^ = 32, find the value of x.',
      ['4', '5', '6', '16'], 'B',
      '1. Write 32 as a power of 2: 32 = 2^5^.\n2. So 2^x^ = 2^5^, which gives x = **5**.',
      'Why not 16? That divides 32 by 2. Write 32 as a power of 2 instead.', 1, 30),
    q(103, 'mathematics', M(3), 'Find the roots of x^2^ − 5x + 6 = 0.',
      ['x = 2 or 3', 'x = −2 or −3', 'x = 1 or 6', 'x = −1 or 6'], 'A',
      '1. Find two numbers that multiply to 6 and add to −5: −2 and −3.\n2. (x − 2)(x − 3) = 0\n3. So **x = 2 or x = 3**.',
      'Why not −2 or −3? Those are the numbers inside the brackets. The roots have the opposite sign.', 2, 50),
    q(104, 'mathematics', M(3), 'What is the sum of the roots of 2x^2^ − 8x + 3 = 0?',
      ['−4', '4', '3/2', '−3/2'], 'B',
      '1. For ax^2^ + bx + c = 0, the sum of the roots is −b/a.\n2. −(−8) ÷ 2 = **4**.',
      'Why not 3/2? That is the product of the roots, c/a.', 2, 40),
    q(105, 'mathematics', M(5), 'A bag holds 3 red balls and 5 blue balls. One ball is picked at random. What is the probability that it is red?',
      ['3/5', '3/8', '5/8', '1/3'], 'B',
      '1. Total number of balls = 3 + 5 = 8.\n2. P(red) = 3 ÷ 8 = **3/8**.',
      'Why not 3/5? That compares red with blue. Divide by the total instead.', 1, 30),
    q(106, 'mathematics', M(5), 'Two fair coins are tossed. What is the probability of getting two heads?',
      ['1/2', '1/3', '1/4', '3/4'], 'C',
      '1. The outcomes are HH, HT, TH and TT: four, all equally likely.\n2. Only HH gives two heads, so the probability is **1/4**.',
      'Why not 1/3? HT and TH are different outcomes, so there are four, not three.', 2, 40),
    q(107, 'mathematics', M(1), 'Convert 1011~2~ to base ten.',
      ['9', '11', '13', '1011'], 'B',
      '1. From the right, the places are worth 1, 2, 4 and 8.\n2. 1×8 + 0×4 + 1×2 + 1×1 = **11**.',
      'Why not 13? That is 1101~2~. Start counting places from the right.', 1, 35),
    q(108, 'mathematics', M(4), 'Find the area of a circle of radius 7 cm. (Take π = 22/7)',
      ['22 cm^2^', '44 cm^2^', '154 cm^2^', '308 cm^2^'], 'C',
      '1. Area = πr^2^.\n2. 22/7 × 7 × 7 = **154 cm^2^**.',
      'Why not 44? That is the circumference, 2πr, not the area.', 1, 40),
  ],
};

// ---------------------------------------------------------------------------
// Physics
// ---------------------------------------------------------------------------

const P = (n: number) => `c2000000-0000-0000-0000-${pad(n, 12)}`;

const physics: Pack = {
  subjectId: 'physics',
  version: 1,
  sample: true,
  topics: [
    topic(P(1), 'physics', 'Equations of motion', true, NOTES.motion,
      '- v = u + at\n- s = ut + ½at^2^\n- v^2^ = u^2^ + 2as\n- "From rest" means u = 0.'),
    topic(P(2), 'physics', 'Work, energy and power', true, NOTES.energy,
      '- Potential energy = mgh\n- Kinetic energy = ½mv^2^\n- Power = work ÷ time, with time in seconds.'),
    topic(P(3), 'physics', 'Wave properties', true, NOTES.waves,
      '- v = fλ\n- Transverse: vibration across the direction of travel (light, water, strings).\n- Longitudinal: vibration along the direction of travel (sound).'),
    topic(P(4), 'physics', 'Ohm’s law and resistors', true, NOTES.ohm,
      '- V = IR\n- Series: R = R~1~ + R~2~ + …\n- Parallel: 1/R = 1/R~1~ + 1/R~2~ + …'),
  ],
  syllabuses: [
    syllabus('UTME', [
      ['Motion', [[P(1)]]],
      ['Work, energy and power', [[P(2)]]],
      ['Waves', [[P(3)]]],
      ['Current electricity', [[P(4)]]],
    ]),
    syllabus('WASSCE', [
      ['Interaction of matter, space and time', [[P(1)]]],
      ['Energy: mechanical and heat', [[P(2)]]],
      ['Waves', [[P(3)]]],
      ['Fields', [[P(4)]]],
    ]),
    syllabus('NECO_SSCE', [
      ['Interaction of matter, space and time', [[P(1)]]],
      ['Conservation principles', [[P(2)]]],
      ['Waves: motion without material transfer', [[P(3)]]],
      ['Fields at rest and in motion', [[P(4)]]],
    ]),
  ],
  questions: [
    q(201, 'physics', P(1), 'A car starts from rest and accelerates uniformly at 2 m/s^2^ for 5 s. What is its final velocity?',
      ['2.5 m/s', '7 m/s', '10 m/s', '25 m/s'], 'C',
      '1. From rest means u = 0.\n2. v = u + at = 0 + 2 × 5 = **10 m/s**.',
      'Why not 25? That is the distance travelled, s = ½at^2^ = 25 m, not the velocity.', 1, 35),
    q(202, 'physics', P(1), 'A stone is dropped from rest and hits the ground 3 s later. From what height was it dropped? (g = 10 m/s^2^)',
      ['15 m', '30 m', '45 m', '90 m'], 'C',
      '1. s = ut + ½gt^2^, with u = 0.\n2. s = ½ × 10 × 3^2^ = 5 × 9 = **45 m**.',
      'Why not 90 m? That forgets the ½.', 2, 45),
    q(203, 'physics', P(2), 'A 2 kg mass is lifted through a height of 5 m. What is its gain in potential energy? (g = 10 m/s^2^)',
      ['10 J', '20 J', '50 J', '100 J'], 'D',
      '1. Potential energy = mgh.\n2. 2 × 10 × 5 = **100 J**.',
      'Why not 10 J? That leaves out g.', 1, 30),
    q(204, 'physics', P(2), 'A machine does 600 J of work in 2 minutes. What is its power?',
      ['5 W', '50 W', '300 W', '1200 W'], 'A',
      '1. Change minutes to seconds: 2 min = 120 s.\n2. Power = work ÷ time = 600 ÷ 120 = **5 W**.',
      'Why not 300 W? That divides by 2 instead of 120 seconds.', 2, 40),
    q(205, 'physics', P(3), 'A wave has a frequency of 50 Hz and a wavelength of 4 m. What is its speed?',
      ['0.08 m/s', '12.5 m/s', '54 m/s', '200 m/s'], 'D',
      '1. v = fλ\n2. 50 × 4 = **200 m/s**.',
      'Why not 12.5 m/s? That divides instead of multiplying.', 1, 30),
    q(206, 'physics', P(3), 'Which of these is a longitudinal wave?',
      ['Light', 'Sound in air', 'Radio waves', 'A wave on a stretched string'], 'B',
      '1. In a longitudinal wave, particles vibrate along the direction the wave travels.\n2. **Sound** travels through air as compressions and rarefactions.',
      'Light and radio waves are electromagnetic waves, which are transverse. A wave on a string is transverse too.', 1, 30),
    q(207, 'physics', P(4), 'Resistors of 2 Ω, 3 Ω and 6 Ω are connected in parallel. What is their combined resistance?',
      ['0.5 Ω', '1 Ω', '3.67 Ω', '11 Ω'], 'B',
      '1. 1/R = 1/2 + 1/3 + 1/6\n2. = 3/6 + 2/6 + 1/6 = 6/6 = 1\n3. So R = **1 Ω**.',
      'Why not 11 Ω? That is the total in series. In parallel, the result is smaller than the smallest resistor.', 2, 50),
    q(208, 'physics', P(4), 'A current of 2 A flows through a 6 Ω resistor. What is the potential difference across it?',
      ['0.33 V', '3 V', '8 V', '12 V'], 'D',
      '1. V = IR\n2. 2 × 6 = **12 V**.',
      'Why not 3 V? That divides R by I.', 1, 25),
  ],
};

// ---------------------------------------------------------------------------
// Use of English
// ---------------------------------------------------------------------------

const E = (n: number) => `c3000000-0000-0000-0000-${pad(n, 12)}`;

const english: Pack = {
  subjectId: 'english',
  version: 1,
  sample: true,
  topics: [
    topic(E(1), 'english', 'Synonyms', true, NOTES.synonyms,
      '- Choose the word closest in meaning in that sentence.\n- Read the whole sentence before you look at the options.'),
    topic(E(2), 'english', 'Antonyms', true, NOTES.antonyms,
      '- Choose the word opposite in meaning.\n- Watch for options that mean the same as the word: they are traps.'),
    topic(E(3), 'english', 'Concord', true, NOTES.concord,
      '- "Each", "every", "either" and "neither" on their own take a singular verb.\n- With "neither … nor", the verb agrees with the nearer subject.\n- Two nouns that name one thing take a singular verb.'),
    topic(E(4), 'english', 'Prepositions', false, NOTES.prepositions),
  ],
  syllabuses: [
    syllabus('UTME', [
      ['Lexis and structure', [[E(1)], [E(2)], [E(3)], [E(4)]]],
    ]),
    syllabus('WASSCE', [
      ['Lexis', [[E(1)], [E(2)]]],
      ['Structure', [[E(3)], [E(4)]]],
    ]),
    syllabus('NECO_SSCE', [
      ['Vocabulary development', [[E(1)], [E(2)]]],
      ['English structure', [[E(3)], [E(4)]]],
    ]),
  ],
  questions: [
    q(301, 'english', E(1), 'Choose the option nearest in meaning to the word in capitals.\n\nThe principal was FURIOUS when he saw the broken window.',
      ['angry', 'sad', 'confused', 'surprised'], 'A',
      '- Furious means **extremely angry**.',
      'Surprised and confused describe other reactions. Furious is about anger.', 1, 25),
    q(302, 'english', E(1), 'Choose the option nearest in meaning to the word in capitals.\n\nOur new teacher is very DILIGENT.',
      ['lazy', 'hardworking', 'strict', 'friendly'], 'B',
      '- Diligent means careful and **hardworking**.',
      'Lazy is the opposite: an antonym, not a synonym.', 1, 25),
    q(303, 'english', E(2), 'Choose the option opposite in meaning to the word in capitals.\n\nThe water in the stream was SHALLOW.',
      ['deep', 'clean', 'cold', 'narrow'], 'A',
      '- Shallow means not deep, so the opposite is **deep**.',
      'Narrow is about width, not depth.', 1, 25),
    q(304, 'english', E(2), 'Choose the option opposite in meaning to the word in capitals.\n\nAda is usually TIMID in class.',
      ['quiet', 'bold', 'clever', 'shy'], 'B',
      '- Timid means shy and easily frightened. The opposite is **bold**.',
      'Shy and quiet mean nearly the same as timid.', 1, 25),
    q(305, 'english', E(3), 'Choose the option that best completes the sentence.\n\nEach of the students ___ a textbook.',
      ['have', 'has', 'are having', 'were having'], 'B',
      '1. The subject is "each", which is singular.\n2. So the verb is singular: **has**.',
      '"Students" is plural, but it is not the subject of the sentence.', 2, 30),
    q(306, 'english', E(3), 'Choose the option that best completes the sentence.\n\nNeither the teacher nor the students ___ in the hall.',
      ['is', 'was', 'are', 'has been'], 'C',
      '1. With "neither … nor", the verb agrees with the nearer subject.\n2. "Students" is plural, so the verb is **are**.',
      '"Is" would be right only if the nearer subject were singular: "Neither the students nor the teacher is in the hall."', 2, 35),
    q(307, 'english', E(3), 'Choose the option that best completes the sentence.\n\nBread and butter ___ my favourite breakfast.',
      ['is', 'are', 'were', 'have been'], 'A',
      '1. "Bread and butter" names one dish.\n2. One thing takes a singular verb: **is**.',
      'Two nouns joined by "and" usually take a plural verb, but not when together they name one thing.', 2, 30),
    q(308, 'english', E(4), 'Choose the option that best completes the sentence.\n\nThe man was accused ___ stealing a goat.',
      ['for', 'of', 'with', 'on'], 'B',
      '- "Accuse" is followed by **of**: accused of stealing.',
      'You can be "charged with" a crime, but you are "accused of" it.', 1, 25),
  ],
};

export const samplePacks: Pack[] = [english, mathematics, physics, chemistry];
