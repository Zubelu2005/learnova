// Sample study notes, written for this app so the Learn tab has something
// to show. Like the sample questions, they must be checked by a subject
// teacher (or replaced with your own notes) before real students use them.
//
// Format: "## Heading" lines, "- " bullets, "1. " numbered lines and plain
// paragraphs, with **bold**, ~sub~ and ^sup^ inside a line.

export const NOTES = {
  separation: `A mixture can be separated because its parts keep their own properties. Choose the method from what is different about the parts.

## Which method to use
- **Filtration**: an insoluble solid from a liquid, such as sand from water.
- **Evaporation**: a dissolved solid from its solution, such as salt from brine.
- **Distillation**: a pure liquid from a solution, such as water from salt solution.
- **Fractional distillation**: liquids that mix and have different boiling points, such as ethanol and water.
- **Separating funnel**: liquids that do not mix, such as kerosene and water.
- **Sublimation**: a solid that turns straight to vapour, such as iodine or ammonium chloride, from one that does not.
- **Chromatography**: dissolved substances that travel at different speeds, such as the dyes in ink.

## Worked example
How would you get both sand and salt from a mixture of the two?
1. Add water and stir. The salt dissolves; the sand does not.
2. Filter. The sand stays on the filter paper.
3. Evaporate the filtrate. The salt is left behind.`,

  mole: `The mole is the chemist's counting unit. One mole of any substance contains 6.02 × 10^23^ particles (the Avogadro constant).

## Key relationships
- Moles = mass ÷ molar mass.
- Molar mass is the sum of the relative atomic masses in the formula, in g/mol.
- Number of particles = moles × 6.02 × 10^23^.
- At s.t.p., one mole of any gas occupies 22.4 dm^3^.

## Worked example
What mass of water is formed when 4 g of hydrogen burns completely in oxygen? (H = 1, O = 16)
1. Write the balanced equation: 2H~2~ + O~2~ → 2H~2~O.
2. Moles of H~2~ = 4 ÷ 2 = 2 mol.
3. The equation shows that 2 mol of H~2~ gives 2 mol of H~2~O.
4. Mass of water = 2 × 18 = **36 g**.`,

  gasLaws: `The gas laws describe how the pressure, volume and temperature of a fixed mass of gas are related.

## The laws
- **Boyle's law**: at constant temperature, pressure × volume stays the same. P~1~V~1~ = P~2~V~2~.
- **Charles's law**: at constant pressure, volume is proportional to the kelvin temperature. V~1~/T~1~ = V~2~/T~2~.
- **General gas equation**: P~1~V~1~/T~1~ = P~2~V~2~/T~2~.
- Always change °C to kelvin: K = °C + 273.

## Worked example
A gas occupies 300 cm^3^ at 27 °C. What volume will it occupy at 127 °C if the pressure does not change?
1. T~1~ = 27 + 273 = 300 K and T~2~ = 127 + 273 = 400 K.
2. V~2~ = V~1~ × T~2~ ÷ T~1~ = 300 × 400 ÷ 300.
3. V~2~ = **400 cm^3^**.`,

  atomicStructure: `An atom has a small nucleus of protons and neutrons, with electrons in shells around it.

## The three particles
- **Proton**: charge +1, relative mass 1, in the nucleus.
- **Neutron**: no charge, relative mass 1, in the nucleus.
- **Electron**: charge −1, mass about 1/1840 of a proton, in the shells.

## Numbers to know
- Atomic number = number of protons.
- Mass number = protons + neutrons.
- In a neutral atom, electrons = protons.
- Isotopes are atoms of the same element with different numbers of neutrons.
- For the first 20 elements, the first three shells hold up to 2, 8 and 8 electrons.

## Worked example
An atom of chlorine has atomic number 17 and mass number 35.
1. Protons = 17, so electrons = 17.
2. Neutrons = 35 − 17 = **18**.
3. Electron arrangement: **2, 8, 7**.`,

  bonding: `Atoms bond to get a full outer shell of electrons.

## Types of bond
- **Ionic (electrovalent)**: a metal gives electrons to a non-metal, and the ions formed attract each other. Example: NaCl.
- **Covalent**: non-metals share pairs of electrons. Examples: H~2~O and CH~4~.
- **Dative (co-ordinate) covalent**: both shared electrons come from one atom. Example: the ammonium ion, NH~4~^+^.
- **Metallic**: positive metal ions held together by a "sea" of free electrons.

## How to tell them apart
- Ionic compounds are usually solids with high melting points. They conduct electricity when molten or dissolved, and most dissolve in water.
- Simple covalent compounds usually have low melting points and do not conduct electricity.

## Worked example
What type of bond is in magnesium oxide, MgO?
1. Magnesium is a metal; oxygen is a non-metal.
2. Magnesium gives two electrons to oxygen, forming Mg^2+^ and O^2−^.
3. The bond is **ionic**.`,

  oxidationNumbers: `The oxidation number of an element is the charge its atom would have if every bond in the compound were ionic. A rise in oxidation number is oxidation; a fall is reduction.

## The rules
1. An element on its own is 0.
2. In their compounds, Group 1 metals are +1 and Group 2 metals are +2.
3. Oxygen is −2, except in peroxides (−1).
4. Hydrogen is +1, except in metal hydrides (−1).
5. In a compound the numbers add up to 0; in an ion, to its charge.

## Worked example 1
Find the oxidation number of Mn in KMnO~4~.
1. K is +1 and each O is −2.
2. (+1) + Mn + 4(−2) = 0.
3. Mn = **+7**.

## Worked example 2
Find the oxidation number of Cr in Cr~2~O~7~^2−^.
1. Seven oxygens give 7 × (−2) = −14.
2. The numbers add up to the charge: 2Cr − 14 = −2.
3. 2Cr = +12, so Cr = **+6**.

## In names
The Roman numeral in a name is the oxidation number: iron(III) oxide contains iron at +3.`,

  numberBases: `A number base tells you how many digits are used and what each place is worth. Base ten uses the digits 0 to 9; base two uses only 0 and 1.

## Place values
- In base two the places are 1, 2, 4, 8, 16 … from the right.
- In any base b, the places are 1, b, b^2^, b^3^ … from the right.

## Changing bases
- **To base ten**: multiply each digit by its place value and add.
- **From base ten**: keep dividing by the new base, then read the remainders from the last to the first.

## Worked example 1
Change 1101~2~ to base ten.
1. Places from the right: 1, 2, 4, 8.
2. (1 × 8) + (1 × 4) + (0 × 2) + (1 × 1).
3. 8 + 4 + 0 + 1 = **13**.

## Worked example 2
Change 19 to base two.
1. 19 ÷ 2 = 9 remainder 1.
2. 9 ÷ 2 = 4 remainder 1; 4 ÷ 2 = 2 remainder 0; 2 ÷ 2 = 1 remainder 0; 1 ÷ 2 = 0 remainder 1.
3. Read the remainders upwards: **10011~2~**.`,

  indices: `An index (power) shows repeated multiplication: a^3^ = a × a × a. A logarithm asks the opposite question: what power gives this number?

## Laws of indices
- a^m^ × a^n^ = a^m+n^
- a^m^ ÷ a^n^ = a^m−n^
- (a^m^)^n^ = a^mn^
- a^0^ = 1, and a^−n^ = 1/a^n^ (a is not 0)

## Laws of logarithms
- If a^x^ = N, then log~a~ N = x.
- log(ab) = log a + log b
- log(a/b) = log a − log b
- log(a^n^) = n log a

## Worked example 1
Simplify 2^5^ × 2^3^ ÷ 2^6^.
1. Add and subtract the powers: 5 + 3 − 6 = 2.
2. 2^2^ = **4**.

## Worked example 2
Find log~2~ 32.
1. Ask: 2 to what power gives 32?
2. 2^5^ = 32, so log~2~ 32 = **5**.`,

  quadratics: `A quadratic equation has the form ax^2^ + bx + c = 0, where a is not 0. It has at most two solutions, called roots.

## Ways to solve
- **Factorising**: find two numbers that multiply to ac and add to b.
- **The formula**: x = (−b ± √(b^2^ − 4ac)) ÷ (2a).
- **Completing the square**: useful when the equation will not factorise.

## About the roots
- Sum of roots = −b/a.
- Product of roots = c/a.
- b^2^ − 4ac tells you the kind of roots: positive gives two different real roots, zero gives equal roots, negative gives no real roots.

## Worked example
Solve x^2^ − 5x + 6 = 0.
1. Find two numbers that multiply to 6 and add to −5: they are −2 and −3.
2. (x − 2)(x − 3) = 0.
3. x = **2** or x = **3**.`,

  circles: `The radius (r) is the distance from the centre to the edge. The diameter (d) is twice the radius.

## Formulas
- Circumference = 2πr (or πd).
- Area = πr^2^.
- Length of an arc = (θ/360) × 2πr, where θ is the angle at the centre.
- Area of a sector = (θ/360) × πr^2^.

## Worked example
Find the circumference and area of a circle of radius 7 cm. (Take π = 22/7)
1. Circumference = 2 × 22/7 × 7 = **44 cm**.
2. Area = 22/7 × 7 × 7 = **154 cm^2^**.`,

  probability: `Probability measures how likely an event is, from 0 (impossible) to 1 (certain).

## Rules
- When all outcomes are equally likely, probability = favourable outcomes ÷ all possible outcomes.
- P(not A) = 1 − P(A).
- For events that cannot happen together: P(A or B) = P(A) + P(B).
- For independent events: P(A and B) = P(A) × P(B).

## Worked example 1
A fair die is thrown once. What is the probability of a number greater than 4?
1. Favourable outcomes: 5 and 6, so 2.
2. Possible outcomes: 6.
3. Probability = 2/6 = **1/3**.

## Worked example 2
Two fair coins are tossed. What is the probability of two heads?
1. The tosses are independent.
2. P(head and head) = 1/2 × 1/2 = **1/4**.`,

  motion: `These equations describe motion in a straight line with constant (uniform) acceleration.

## The symbols
- u = initial velocity and v = final velocity, in m/s
- a = acceleration in m/s^2^, t = time in s, s = displacement (distance in a straight line) in m

## The equations
- v = u + at
- s = ut + ½at^2^
- v^2^ = u^2^ + 2as
- s = ½(u + v)t

## Tips
- "From rest" means u = 0. "Comes to rest" means v = 0.
- When a body slows down, a is negative (a retardation), taking the direction of motion as positive.
- For a body falling freely, a = g ≈ 10 m/s^2^.

## Worked example
A car starts from rest and accelerates at 2 m/s^2^ for 5 s. Find its final velocity and the distance covered.
1. v = u + at = 0 + (2 × 5) = **10 m/s**.
2. s = ut + ½at^2^ = 0 + (½ × 2 × 25) = **25 m**.`,

  energy: `Work is done when a force moves something in the direction of the force. Energy is the ability to do work, and power is how fast work is done.

## Formulas
- Work = force × distance moved in the direction of the force, in joules (J).
- Potential energy = mgh.
- Kinetic energy = ½mv^2^.
- Power = work ÷ time, in watts (W), with time in seconds.
- Efficiency = useful work output ÷ work input × 100%.

## Conservation of energy
Energy is not created or destroyed; it only changes from one form to another. For a falling body, the potential energy lost equals the kinetic energy gained, if air resistance is ignored.

## Worked example
A 50 kg student climbs stairs 4 m high in 10 s. Find the work done and the power. (g = 10 m/s^2^)
1. Work = mgh = 50 × 10 × 4 = **2000 J**.
2. Power = work ÷ time = 2000 ÷ 10 = **200 W**.`,

  waves: `A wave carries energy from one place to another without carrying matter along.

## Two kinds of wave
- **Transverse**: the vibration is at right angles to the direction of travel. Examples: light, water waves and waves on a string.
- **Longitudinal**: the vibration is along the direction of travel. Example: sound.

## Terms
- Amplitude: the greatest displacement from the rest position.
- Wavelength (λ): the distance between two neighbouring crests.
- Frequency (f): the number of waves each second, in hertz (Hz).
- Period (T): the time for one wave. T = 1/f.
- Speed: v = fλ.

## What waves do
All waves can be reflected, refracted and diffracted, and can interfere. Only transverse waves can be polarised.

## Worked example
A wave has a frequency of 50 Hz and a wavelength of 4 m. Find its speed.
1. v = fλ.
2. v = 50 × 4 = **200 m/s**.`,

  ohm: `Ohm's law: the current through a metal conductor is proportional to the potential difference across it, as long as the temperature stays the same.

## Formulas
- V = IR, where V is in volts, I in amperes and R in ohms (Ω).
- Resistors in series: R = R~1~ + R~2~ + … The same current flows through each.
- Resistors in parallel: 1/R = 1/R~1~ + 1/R~2~ + … Each has the same potential difference.
- Electrical power: P = IV = I^2^R.

## Worked example 1
A 4 Ω and a 6 Ω resistor are joined in series to a 20 V battery. Find the current.
1. Total resistance = 4 + 6 = 10 Ω.
2. I = V ÷ R = 20 ÷ 10 = **2 A**.

## Worked example 2
The same two resistors are joined in parallel. Find the total resistance.
1. 1/R = 1/4 + 1/6 = 5/12.
2. R = 12/5 = **2.4 Ω**.`,

  synonyms: `A synonym is a word that means the same, or nearly the same, as another word. In the exam you choose the option nearest in meaning to a word as it is used in the sentence.

## How to answer
1. Read the whole sentence first. The same word can mean different things in different sentences.
2. Say the meaning in your own words before you look at the options.
3. Put your choice into the sentence. It should still make sense and mean the same.
4. Keep the same part of speech: a verb replaces a verb, an adjective replaces an adjective.

## Watch out for
- Options that mean the opposite. They are common traps.
- Options that only sound or look like the word.

## Worked example
"The manager was **candid** about the company's problems."
1. He spoke openly about the problems.
2. The nearest in meaning is **frank**, not "secretive" or "angry".`,

  antonyms: `An antonym is a word opposite in meaning to another word. In the exam you choose the option most nearly opposite to a word as it is used in the sentence.

## How to answer
1. Read the whole sentence and work out what the word means there.
2. Think of its opposite before you look at the options.
3. Check that your choice is the same part of speech.

## Watch out for
- Options that mean the same as the word. They are the most common trap.
- Prefixes that make opposites: un-, in-, im-, dis- and non- (happy, unhappy; possible, impossible).

## Worked example
"The chairman gave a **lengthy** speech."
1. "Lengthy" means long.
2. The opposite is **brief**, not "long" or "boring".`,

  concord: `Concord means agreement. A singular subject takes a singular verb, and a plural subject takes a plural verb.

## Rules that come up often
- "Each", "every", "either", "neither", "everyone" and "nobody" take a singular verb: Each of the boys **has** a pen.
- With "either … or" and "neither … nor", the verb agrees with the nearer subject: Neither the teacher nor the students **were** present.
- Two nouns that name one person or thing take a singular verb: Rice and beans **is** my favourite meal.
- Words joined by "as well as" or "together with" do not change the subject: The captain, as well as his players, **was** late.
- Amounts of money, time and distance take a singular verb: Ten kilometres **is** a long walk.
- "The number of" takes a singular verb; "a number of" takes a plural verb.

## Worked example
"One of the girls ___ absent today." (is / are)
1. The subject is "one", not "girls".
2. "One" is singular, so the answer is **is**.`,

  prepositions: `A preposition shows how a noun or pronoun relates to another word, often in time or place: in, on, at, by, with, for, to.

## Time and place
- **at** for exact times and points: at 8 o'clock, at the gate.
- **on** for days and surfaces: on Monday, on the table.
- **in** for months, years and enclosed spaces: in May, in 2027, in the room.

## Words that take a fixed preposition
- good **at**, afraid **of**, interested **in**, different **from**
- depend **on**, congratulate someone **on**, accuse someone **of**
- prefer one thing **to** another, married **to**, angry **with** a person

## Worked example
"She has been living in Lagos ___ 2019." (since / for)
1. "Since" goes with the point when something started.
2. "For" goes with a length of time.
3. 2019 is a starting point, so the answer is **since**.`,
} as const;
