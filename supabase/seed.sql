-- =====================================================================
-- Starter data. Safe to run more than once.
-- Check the syllabus sections against the official JAMB syllabus before
-- publishing: this is a sample to build and test the app with.
-- =====================================================================

insert into public.exams (id, name, body) values
  ('UTME',      'Unified Tertiary Matriculation Examination', 'JAMB'),
  ('WASSCE',    'West African Senior School Certificate Examination', 'WAEC'),
  ('NECO_SSCE', 'Senior School Certificate Examination', 'NECO'),
  ('POST_UTME', 'Post-UTME screening', 'University')
on conflict (id) do nothing;

insert into public.subjects (id, name, is_launch_subject) values
  ('english',              'Use of English',        true),
  ('mathematics',          'Mathematics',           true),
  ('physics',              'Physics',               true),
  ('chemistry',            'Chemistry',             true),
  ('biology',              'Biology',               true),
  ('economics',            'Economics',             true),
  ('government',           'Government',            true),
  ('literature',           'Literature in English', true),
  ('commerce',             'Commerce',              false),
  ('financial_accounting', 'Financial Accounting',  false),
  ('crs',                  'Christian Religious Studies', false),
  ('irs',                  'Islamic Religious Studies',   false),
  ('geography',            'Geography',             false),
  ('agricultural_science', 'Agricultural Science',  false),
  ('further_mathematics',  'Further Mathematics',   false)
on conflict (id) do nothing;

-- Post-UTME formats are left empty until confirmed with each school.
insert into public.universities (id, name, short_name) values
  ('unilag', 'University of Lagos', 'UNILAG'),
  ('ui',     'University of Ibadan', 'UI'),
  ('oau',    'Obafemi Awolowo University', 'OAU'),
  ('unn',    'University of Nigeria, Nsukka', 'UNN'),
  ('abu',    'Ahmadu Bello University', 'ABU')
on conflict (id) do nothing;


-- ---------------------------------------------------------------------
-- Sample: part of the UTME Chemistry syllabus (unpublished until checked)
-- ---------------------------------------------------------------------

insert into public.syllabus_versions (id, exam_id, subject_id, exam_year, published)
values ('a0000000-0000-0000-0000-000000000001', 'UTME', 'chemistry', 2027, false)
on conflict do nothing;

insert into public.syllabus_sections (id, syllabus_version_id, position, name) values
  ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 1, 'Separation of mixtures and purification'),
  ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 2, 'Chemical combination'),
  ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 3, 'Kinetic theory of matter and gas laws'),
  ('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 4, 'Atomic structure and bonding'),
  ('b0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000001', 10, 'Oxidation and reduction')
on conflict do nothing;

insert into public.topics (id, subject_id, name, comes_up_often, quick_rules_md) values
  ('c0000000-0000-0000-0000-000000000001', 'chemistry', 'Pure and impure substances', false, null),
  ('c0000000-0000-0000-0000-000000000002', 'chemistry', 'Elements, compounds and mixtures', false, null),
  ('c0000000-0000-0000-0000-000000000003', 'chemistry', 'Separation techniques', true, null),
  ('c0000000-0000-0000-0000-000000000004', 'chemistry', 'Tests for purity', false, null),
  ('c0000000-0000-0000-0000-000000000011', 'chemistry', 'Laws of chemical combination', false, null),
  ('c0000000-0000-0000-0000-000000000012', 'chemistry', 'Formulae and equations', true, null),
  ('c0000000-0000-0000-0000-000000000013', 'chemistry', 'The mole and stoichiometry', true, null),
  ('c0000000-0000-0000-0000-000000000021', 'chemistry', 'Kinetic theory', false, null),
  ('c0000000-0000-0000-0000-000000000022', 'chemistry', 'Gas laws', true, null),
  ('c0000000-0000-0000-0000-000000000031', 'chemistry', 'Atomic structure', true, null),
  ('c0000000-0000-0000-0000-000000000032', 'chemistry', 'Chemical bonding', true, null),
  ('c0000000-0000-0000-0000-000000000041', 'chemistry', 'Oxidation and reduction as electron transfer', false, null),
  ('c0000000-0000-0000-0000-000000000042', 'chemistry', 'Oxidation numbers', true,
   E'- An element on its own is 0.\n- In their compounds, Group 1 metals are +1 and Group 2 metals are +2.\n- Oxygen is −2, except in peroxides (−1).\n- Hydrogen is +1, except in metal hydrides (−1).\n- In a compound the numbers add up to 0; in an ion, to its charge.'),
  ('c0000000-0000-0000-0000-000000000043', 'chemistry', 'Redox equations', false, null),
  ('c0000000-0000-0000-0000-000000000044', 'chemistry', 'Oxidising and reducing agents', false, null)
on conflict do nothing;

insert into public.syllabus_topics (section_id, topic_id, position, objectives) values
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 1, '{}'),
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 2, '{}'),
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003', 3, '{}'),
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000004', 4, '{}'),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000011', 1, '{}'),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000012', 2, '{}'),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000013', 3, '{}'),
  ('b0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000021', 1, '{}'),
  ('b0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000022', 2, '{}'),
  ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000031', 1, '{}'),
  ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000032', 2, '{}'),
  ('b0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000041', 1, '{}'),
  ('b0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000042', 2,
   '{"Work out the oxidation number of an element in a compound or ion","Use oxidation numbers to tell oxidation from reduction","Use oxidation numbers in the names of compounds"}'),
  ('b0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000043', 3, '{}'),
  ('b0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000044', 4, '{}')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Sample: the same Chemistry topics placed in the WAEC and NECO
-- syllabuses. Each exam body has its own sections, order and objectives;
-- the topics (and their questions and lessons) are shared. The section
-- names and objectives are examples: copy the real ones from each body's
-- official syllabus before publishing.
-- ---------------------------------------------------------------------

insert into public.syllabus_versions (id, exam_id, subject_id, exam_year, published) values
  ('a0000000-0000-0000-0000-000000000002', 'WASSCE',    'chemistry', 2027, false),
  ('a0000000-0000-0000-0000-000000000003', 'NECO_SSCE', 'chemistry', 2027, false)
on conflict do nothing;

insert into public.syllabus_sections (id, syllabus_version_id, position, name) values
  ('b1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', 1, 'Structure of the atom'),
  ('b1000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 2, 'Standard separation techniques for mixtures'),
  ('b1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', 3, 'Chemical bonds'),
  ('b1000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 4, 'Stoichiometry and chemical reactions'),
  ('b1000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000002', 5, 'States of matter'),
  ('b1000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000002', 6, 'Redox reactions'),
  ('b2000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 1, 'Particulate nature of matter'),
  ('b2000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000003', 2, 'Chemical combination'),
  ('b2000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003', 3, 'Gas laws'),
  ('b2000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000003', 4, 'Standard separation techniques for mixtures'),
  ('b2000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000003', 5, 'Mass and volume relationships'),
  ('b2000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000003', 6, 'Oxidation and reduction (redox) reactions')
on conflict do nothing;

insert into public.syllabus_topics (section_id, topic_id, position, objectives) values
  -- WAEC
  ('b1000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000031', 1,
   '{"Describe the particles in an atom, with their charges and masses","Explain isotopes and calculate relative atomic mass"}'),
  ('b1000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000003', 1,
   '{"Describe filtration, distillation, chromatography and the other techniques","Say how each technique is used in the laboratory and in industry"}'),
  ('b1000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000032', 1,
   '{"Explain how ionic and covalent bonds form","Compare the properties of ionic and covalent compounds"}'),
  ('b1000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000013', 1,
   '{"Use the mole and the Avogadro constant in calculations","Calculate reacting masses and volumes from equations"}'),
  ('b1000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000022', 1,
   '{"State Boyle''s law, Charles''s law and the general gas law","Use the gas laws in calculations, with temperature in kelvin"}'),
  ('b1000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000042', 1,
   '{"Explain oxidation and reduction as a change in oxidation number","Work out oxidation numbers in compounds and ions","Balance redox equations in acidic and alkaline solutions"}'),
  -- NECO
  ('b2000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000031', 1,
   '{"Describe the structure of the atom","Work out protons, neutrons and electrons from the atomic and mass numbers"}'),
  ('b2000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000032', 1,
   '{"Explain electrovalent and covalent combination","Give examples of compounds with each type of bond"}'),
  ('b2000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000022', 1,
   '{"State the gas laws","Solve simple problems using the gas laws"}'),
  ('b2000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000003', 1,
   '{"Choose and describe a technique for separating a mixture","Carry out simple separations in the laboratory"}'),
  ('b2000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000013', 1,
   '{"Use the mole in calculations of mass and volume","Use the molar volume of a gas at s.t.p."}'),
  ('b2000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000042', 1,
   '{"Calculate the oxidation numbers of elements in compounds","Use oxidation numbers in the IUPAC names of compounds","Identify what is oxidised and what is reduced in a reaction"}')
on conflict do nothing;


-- ---------------------------------------------------------------------
-- Sample question (draft: a second teacher must review it before it goes live)
-- ---------------------------------------------------------------------

insert into public.questions (id, subject_id, topic_id, stem_md, difficulty, expected_seconds, source_type, source_note, status)
values ('d0000000-0000-0000-0000-000000000001', 'chemistry', 'c0000000-0000-0000-0000-000000000042',
        'What is the oxidation number of manganese in KMnO~4~?', 2, 45, 'original', 'Sample question', 'draft')
on conflict do nothing;

insert into public.question_exams (question_id, exam_id) values
  ('d0000000-0000-0000-0000-000000000001', 'UTME'),
  ('d0000000-0000-0000-0000-000000000001', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000001', 'NECO_SSCE')
on conflict do nothing;

insert into public.question_options (id, question_id, label, text_md, is_correct) values
  ('e0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'A', '+2', false),
  ('e0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001', 'B', '+4', false),
  ('e0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000001', 'C', '+6', false),
  ('e0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000001', 'D', '+7', true)
on conflict do nothing;

insert into public.explanations (question_id, steps_md, common_mistake_md) values
  ('d0000000-0000-0000-0000-000000000001',
   E'1. Potassium is always +1, and each oxygen is −2.\n2. The compound is neutral: +1 + Mn + 4(−2) = 0\n3. So +1 + Mn − 8 = 0, which gives Mn = **+7**.',
   'Why not +6? That''s manganese in K~2~MnO~4~, which has two potassium atoms.')
on conflict do nothing;


-- ---------------------------------------------------------------------
-- Sample groups for testing
-- ---------------------------------------------------------------------

insert into public.groups (id, name, age_band, university_id, course, subject_ids, exam_year) values
  ('f0000000-0000-0000-0000-000000000001', 'Mech. Engineering · UNILAG', 'under_18', 'unilag', 'Mechanical Engineering', null, 2027),
  ('f0000000-0000-0000-0000-000000000002', 'Maths, Physics, Chemistry',  'under_18', null, null, '{chemistry,english,mathematics,physics}', 2027),
  ('f0000000-0000-0000-0000-000000000003', 'Engineering · UI',           'under_18', 'ui', 'Mechanical Engineering', '{chemistry,english,mathematics,physics}', 2027),
  ('f0000000-0000-0000-0000-000000000004', 'UNILAG hopefuls · 2027',     'under_18', 'unilag', null, null, 2027),
  ('f0000000-0000-0000-0000-000000000005', 'Engineering repeaters · 2027', '18_plus', null, 'Mechanical Engineering', null, 2027)
on conflict do nothing;
