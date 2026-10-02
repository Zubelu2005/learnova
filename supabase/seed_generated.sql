-- =====================================================================
-- Made by tools/make-seed.ts from the app's own content. Do not edit by
-- hand: change the app's files and run the tool again.
-- Run this after 0001_initial_schema.sql and seed.sql. Safe to run twice.
-- =====================================================================

-- 281 universities and polytechnics (src/content/schools.ts)
insert into public.universities (id, name, short_name, state, kind) values
  ('abdu-gusau-polytechnic', 'Abdu Gusau Polytechnic', '', 'Zamfara', 'poly'),
  ('abdulkadir-kure-university', 'Abdulkadir Kure University', '', 'Niger', 'state'),
  ('absu', 'Abia State University', 'ABSU', 'Abia', 'state'),
  ('tech-u', 'Abiola Ajimobi Technical University', 'TECH-U', 'Oyo', 'state'),
  ('abraham-adesanya-polytechnic', 'Abraham Adesanya Polytechnic', '', 'Ogun', 'poly'),
  ('atbu', 'Abubakar Tafawa Balewa University', 'ATBU', 'Bauchi', 'federal'),
  ('abubakar-tatari-ali-polytechnic', 'Abubakar Tatari Ali Polytechnic', '', 'Bauchi', 'poly'),
  ('achievers-university', 'Achievers University', '', 'Ondo', 'private'),
  ('adamawa-state-polytechnic', 'Adamawa State Polytechnic', '', 'Adamawa', 'poly'),
  ('adsu', 'Adamawa State University', 'ADSU', 'Adamawa', 'state'),
  ('aaua', 'Adekunle Ajasin University', 'AAUA', 'Ondo', 'state'),
  ('adeleke-university', 'Adeleke University', '', 'Osun', 'private'),
  ('adeseun-ogundoyin-polytechnic', 'Adeseun Ogundoyin Polytechnic', '', 'Oyo', 'poly'),
  ('afued', 'Adeyemi Federal University of Education', 'AFUED', 'Ondo', 'federal'),
  ('adun', 'Admiralty University, Ibusa', 'ADUN', 'Delta', 'federal'),
  ('abuad', 'Afe Babalola University', 'ABUAD', 'Ekiti', 'private'),
  ('aaau', 'African Aviation and Aerospace University', 'AAAU', 'Abuja', 'federal'),
  ('aust', 'African University of Science and Technology', 'AUST', 'FCT', 'private'),
  ('abu', 'Ahmadu Bello University', 'ABU', 'Kaduna', 'federal'),
  ('ahman-pategi-university', 'Ahman Pategi University', '', 'Kwara', 'private'),
  ('afit', 'Air Force Institute of Technology', 'AFIT', 'Kaduna', 'federal'),
  ('acu', 'Ajayi Crowther University', 'ACU', 'Oyo', 'private'),
  ('akanu-ibiam-federal-polytechnic', 'Akanu Ibiam Federal Polytechnic', '', 'Ebonyi', 'poly'),
  ('akawe-torkula-polytechnic', 'Akawe Torkula Polytechnic', '', 'Benue', 'poly'),
  ('akwa-ibom-state-college-of-arts-and-science', 'Akwa Ibom State College of Arts and Science', '', 'Akwa Ibom', 'poly'),
  ('akwa-ibom-state-polytechnic', 'Akwa Ibom State Polytechnic', '', 'Akwa Ibom', 'poly'),
  ('aksu', 'Akwa Ibom State University', 'AKSU', 'Akwa Ibom', 'state'),
  ('al-ansar-university-maiduguri', 'Al-Ansar University, Maiduguri', '', 'Borno', 'private'),
  ('al-hikmah-university', 'Al-Hikmah University', '', 'Kwara', 'private'),
  ('al-qalam-university', 'Al-Qalam University', '', 'Katsina', 'private'),
  ('ae-funai', 'Alex Ekwueme Federal University, Ndufu-Alike Ikwo', 'AE-FUNAI', 'Ebonyi', 'federal'),
  ('adustech', 'Aliko Dangote University of Science and Technology', 'ADUSTECH', 'Kano', 'state'),
  ('aifue', 'Alvan Ikoku Federal University of Education', 'AIFUE', 'Imo', 'federal'),
  ('aau', 'Ambrose Alli University', 'AAU', 'Edo', 'state'),
  ('aun', 'American University of Nigeria', 'AUN', 'Adamawa', 'private'),
  ('anambra-state-polytechnic', 'Anambra State Polytechnic', '', 'Anambra', 'poly'),
  ('anchor-university', 'Anchor University', '', 'Lagos', 'private'),
  ('arthur-jarvis-university', 'Arthur Jarvis University', '', 'Cross River', 'private'),
  ('auchi-polytechnic', 'Auchi Polytechnic', '', 'Edo', 'poly'),
  ('ave-maria-university', 'Ave Maria University', '', 'Nasarawa', 'private'),
  ('babcock-university', 'Babcock University', '', 'Ogun', 'private'),
  ('basug', 'Bauchi State University', 'BASUG', 'Bauchi', 'state'),
  ('bmu', 'Bayelsa Medical University', 'BMU', 'Bayelsa', 'state'),
  ('bayelsa-state-polytechnic', 'Bayelsa State Polytechnic', '', 'Bayelsa', 'poly'),
  ('buk', 'Bayero University', 'BUK', 'Kano', 'federal'),
  ('baze-university', 'Baze University', '', 'FCT', 'private'),
  ('bells-university-of-technology', 'Bells University of Technology', '', 'Ogun', 'private'),
  ('biu', 'Benson Idahosa University', 'BIU', 'Edo', 'private'),
  ('benue-state-polytechnic', 'Benue State Polytechnic', '', 'Benue', 'poly'),
  ('bsu', 'Benue State University', 'BSU', 'Benue', 'state'),
  ('bingham-university', 'Bingham University', '', 'Nasarawa', 'private'),
  ('binyaminu-usman-polytechnic', 'Binyaminu Usman Polytechnic', '', 'Jigawa', 'poly'),
  ('bosu', 'Borno State University', 'BOSU', 'Borno', 'state'),
  ('bowen-university', 'Bowen University', '', 'Osun', 'private'),
  ('caleb-university', 'Caleb University', '', 'Lagos', 'private'),
  ('captain-elechi-amadi-polytechnic', 'Captain Elechi Amadi Polytechnic', '', 'Rivers', 'poly'),
  ('caritas-university', 'Caritas University', '', 'Enugu', 'private'),
  ('cetep-city-university', 'CETEP City University', '', 'Lagos', 'private'),
  ('chrisland-university', 'Chrisland University', '', 'Ogun', 'private'),
  ('christopher-university', 'Christopher University', '', 'Ogun', 'private'),
  ('coou', 'Chukwuemeka Odumegwu Ojukwu University', 'COOU', 'Anambra', 'state'),
  ('clifford-university', 'Clifford University', '', 'Abia', 'private'),
  ('coal-city-university', 'Coal City University', '', 'Enugu', 'private'),
  ('college-of-administration-management-and-technology-potiskum', 'College of Administration, Management and Technology, Potiskum', '', 'Yobe', 'poly'),
  ('college-of-agriculture-science-and-technology-gujba', 'College of Agriculture, Science and Technology, Gujba', '', 'Yobe', 'poly'),
  ('college-of-agriculture-science-and-technology-lafia', 'College of Agriculture, Science and Technology, Lafia', '', 'Nasarawa', 'poly'),
  ('covenant-university', 'Covenant University', '', 'Ogun', 'private'),
  ('crawford-university', 'Crawford University', '', 'Ogun', 'private'),
  ('crescent-university', 'Crescent University', '', 'Ogun', 'private'),
  ('cross-river-institute-of-technology-and-management', 'Cross River Institute of Technology and Management', '', 'Cross River', 'poly'),
  ('d-s-adegbenro-ict-polytechnic-itori-ewekoro', 'D.S. Adegbenro ICT Polytechnic, Itori-Ewekoro', '', 'Ogun', 'poly'),
  ('delta-state-maritime-polytechnic', 'Delta State Maritime Polytechnic', '', 'Delta', 'poly'),
  ('delta-state-polytechnic-ogwashi-uku', 'Delta State Polytechnic, Ogwashi-Uku', '', 'Delta', 'poly'),
  ('delta-state-polytechnic-otefe-oghara', 'Delta State Polytechnic, Otefe-Oghara', '', 'Delta', 'poly'),
  ('delta-state-university-of-science-and-technology-ozoro', 'Delta State University of Science and Technology, Ozoro', '', 'Delta', 'state'),
  ('delsu', 'Delta State University, Abraka', 'DELSU', 'Delta', 'state'),
  ('dou', 'Dennis Osadebay University', 'DOU', 'Delta', 'state'),
  ('dominican-university-ibadan', 'Dominican University, Ibadan', '', 'Oyo', 'private'),
  ('ebsu', 'Ebonyi State University', 'EBSU', 'Ebonyi', 'state'),
  ('edo-state-polytechnic-usen', 'Edo State Polytechnic, Usen', '', 'Edo', 'poly'),
  ('edsu', 'Edo State University, Uzairue', 'EDSU', 'Edo', 'state'),
  ('edwin-clark-university', 'Edwin Clark University', '', 'Delta', 'private'),
  ('ekiti-state-college-of-agriculture-and-technology', 'Ekiti State College of Agriculture and Technology', '', 'Ekiti', 'poly'),
  ('eksu', 'Ekiti State University', 'EKSU', 'Ekiti', 'state'),
  ('elizade-university', 'Elizade University', '', 'Ondo', 'private'),
  ('emmanuel-alayande-university-of-education', 'Emmanuel Alayande University of Education', '', 'Oyo', 'state'),
  ('esut', 'Enugu State University of Science and Technology', 'ESUT', 'Enugu', 'state'),
  ('evangel-university-akaeze', 'Evangel University, Akaeze', '', 'Ebonyi', 'private'),
  ('federal-polytechnic-of-oil-and-gas-bonny', 'Federal Polytechnic of Oil and Gas, Bonny', '', 'Rivers', 'poly'),
  ('federal-polytechnic-ado-ekiti', 'Federal Polytechnic, Ado-Ekiti', '', 'Ekiti', 'poly'),
  ('federal-polytechnic-ayede', 'Federal Polytechnic, Ayede', '', 'Oyo', 'poly'),
  ('federal-polytechnic-bali', 'Federal Polytechnic, Bali', '', 'Taraba', 'poly'),
  ('federal-polytechnic-bauchi', 'Federal Polytechnic, Bauchi', '', 'Bauchi', 'poly'),
  ('federal-polytechnic-bida', 'Federal Polytechnic, Bida', '', 'Niger', 'poly'),
  ('federal-polytechnic-damaturu', 'Federal Polytechnic, Damaturu', '', 'Yobe', 'poly'),
  ('federal-polytechnic-daura', 'Federal Polytechnic, Daura', '', 'Katsina', 'poly'),
  ('federal-polytechnic-ede', 'Federal Polytechnic, Ede', '', 'Osun', 'poly'),
  ('federal-polytechnic-ekowe', 'Federal Polytechnic, Ekowe', '', 'Bayelsa', 'poly'),
  ('federal-polytechnic-idah', 'Federal Polytechnic, Idah', '', 'Kogi', 'poly'),
  ('federal-polytechnic-ilaro', 'Federal Polytechnic, Ilaro', '', 'Ogun', 'poly'),
  ('federal-polytechnic-ile-oluji', 'Federal Polytechnic, Ile-Oluji', '', 'Ondo', 'poly'),
  ('federal-polytechnic-kabo', 'Federal Polytechnic, Kabo', '', 'Kano', 'poly'),
  ('federal-polytechnic-kaltungo', 'Federal Polytechnic, Kaltungo', '', 'Gombe', 'poly'),
  ('federal-polytechnic-kaura-namoda', 'Federal Polytechnic, Kaura-Namoda', '', 'Zamfara', 'poly'),
  ('federal-polytechnic-monguno', 'Federal Polytechnic, Monguno', '', 'Borno', 'poly'),
  ('federal-polytechnic-mubi', 'Federal Polytechnic, Mubi', '', 'Adamawa', 'poly'),
  ('federal-polytechnic-nasarawa', 'Federal Polytechnic, Nasarawa', '', 'Nasarawa', 'poly'),
  ('federal-polytechnic-nekede', 'Federal Polytechnic, Nekede', '', 'Imo', 'poly'),
  ('federal-polytechnic-ngodo-isuochi', 'Federal Polytechnic, Ngodo Isuochi', '', 'Abia', 'poly'),
  ('federal-polytechnic-nyak-shendam', 'Federal Polytechnic, Nyak Shendam', '', 'Plateau', 'poly'),
  ('federal-polytechnic-offa', 'Federal Polytechnic, Offa', '', 'Kwara', 'poly'),
  ('federal-polytechnic-ohodo', 'Federal Polytechnic, Ohodo', '', 'Enugu', 'poly'),
  ('federal-polytechnic-oko', 'Federal Polytechnic, Oko', '', 'Anambra', 'poly'),
  ('federal-polytechnic-orogun', 'Federal Polytechnic, Orogun', '', 'Delta', 'poly'),
  ('federal-polytechnic-ugep', 'Federal Polytechnic, Ugep', '', 'Cross River', 'poly'),
  ('federal-polytechnic-ukana', 'Federal Polytechnic, Ukana', '', 'Akwa Ibom', 'poly'),
  ('federal-polytechnic-wannune', 'Federal Polytechnic, Wannune', '', 'Benue', 'poly'),
  ('fubk', 'Federal University Birnin Kebbi', 'FUBK', 'Kebbi', 'federal'),
  ('fud', 'Federal University Dutse', 'FUD', 'Jigawa', 'federal'),
  ('fudma', 'Federal University Dutsin-Ma', 'FUDMA', 'Katsina', 'federal'),
  ('fugashua', 'Federal University Gashua', 'FUGASHUA', 'Yobe', 'federal'),
  ('fugus', 'Federal University Gusau', 'FUGUS', 'Zamfara', 'federal'),
  ('fuk', 'Federal University Kashere', 'FUK', 'Gombe', 'federal'),
  ('fulafia', 'Federal University Lafia', 'FULAFIA', 'Nasarawa', 'federal'),
  ('ful', 'Federal University Lokoja', 'FUL', 'Kogi', 'federal'),
  ('funaab', 'Federal University of Agriculture, Abeokuta', 'FUNAAB', 'Ogun', 'federal'),
  ('federal-university-of-agriculture-mubi', 'Federal University of Agriculture, Mubi', '', 'Adamawa', 'federal'),
  ('fuaz', 'Federal University of Agriculture, Zuru', 'FUAZ', 'Kebbi', 'federal'),
  ('federal-university-of-applied-sciences-kachia', 'Federal University of Applied Sciences, Kachia', '', 'Kaduna', 'federal'),
  ('federal-university-of-education-pankshin', 'Federal University of Education, Pankshin', '', 'Plateau', 'federal'),
  ('federal-university-of-education-zaria', 'Federal University of Education, Zaria', '', 'Kaduna', 'federal'),
  ('fuhsa', 'Federal University of Health Sciences, Azare', 'FUHSA', 'Bauchi', 'federal'),
  ('fupre', 'Federal University of Petroleum Resources, Effurun', 'FUPRE', 'Delta', 'federal'),
  ('futa', 'Federal University of Technology, Akure', 'FUTA', 'Ondo', 'federal'),
  ('futia', 'Federal University of Technology, Ikot Abasi', 'FUTIA', 'Akwa Ibom', 'federal'),
  ('futminna', 'Federal University of Technology, Minna', 'FUTMINNA', 'Niger', 'federal'),
  ('futo', 'Federal University of Technology, Owerri', 'FUTO', 'Imo', 'federal'),
  ('federal-university-of-transportation-daura', 'Federal University of Transportation, Daura', '', 'Katsina', 'federal'),
  ('fuo', 'Federal University Otuoke', 'FUO', 'Bayelsa', 'federal'),
  ('fuoye', 'Federal University Oye-Ekiti', 'FUOYE', 'Ekiti', 'federal'),
  ('fuw', 'Federal University Wukari', 'FUW', 'Taraba', 'federal'),
  ('fountain-university', 'Fountain University', '', 'Osun', 'private'),
  ('gateway-polytechnic-saapade', 'Gateway Polytechnic, Saapade', '', 'Ogun', 'poly'),
  ('gouni', 'Godfrey Okoye University', 'GOUNI', 'Enugu', 'private'),
  ('gombe-state-polytechnic', 'Gombe State Polytechnic', '', 'Gombe', 'poly'),
  ('gsu', 'Gombe State University', 'GSU', 'Gombe', 'state'),
  ('gombe-state-university-of-science-and-technology', 'Gombe State University of Science and Technology', '', 'Gombe', 'state'),
  ('greenfield-university', 'Greenfield University', '', 'Kaduna', 'private'),
  ('gregory-university', 'Gregory University', '', 'Abia', 'private'),
  ('hallmark-university', 'Hallmark University', '', 'Ogun', 'private'),
  ('hassan-usman-katsina-polytechnic', 'Hassan Usman Katsina Polytechnic', '', 'Katsina', 'poly'),
  ('hezekiah-university', 'Hezekiah University', '', 'Imo', 'private'),
  ('hussaini-adamu-federal-polytechnic', 'Hussaini Adamu Federal Polytechnic', '', 'Jigawa', 'poly'),
  ('ibbul', 'Ibrahim Badamasi Babangida University', 'IBBUL', 'Niger', 'state'),
  ('igbinedion-university', 'Igbinedion University', '', 'Edo', 'private'),
  ('iaue', 'Ignatius Ajuru University of Education', 'IAUE', 'Rivers', 'state'),
  ('imo-state-polytechnic', 'Imo State Polytechnic', '', 'Imo', 'poly'),
  ('imsu', 'Imo State University', 'IMSU', 'Imo', 'state'),
  ('imt', 'Institute of Management and Technology, Enugu', 'IMT', 'Enugu', 'poly'),
  ('isa-mustapha-agwai-polytechnic-lafia', 'Isa Mustapha Agwai Polytechnic, Lafia', '', 'Nasarawa', 'poly'),
  ('james-hope-university', 'James Hope University', '', 'Lagos', 'private'),
  ('jigawa-state-polytechnic', 'Jigawa State Polytechnic', '', 'Jigawa', 'poly'),
  ('jabu', 'Joseph Ayo Babalola University', 'JABU', 'Osun', 'private'),
  ('jostum', 'Joseph Sarwuan Tarka University', 'JOSTUM', 'Benue', 'federal'),
  ('kadpoly', 'Kaduna Polytechnic', 'KADPOLY', 'Kaduna', 'poly'),
  ('kasu', 'Kaduna State University', 'KASU', 'Kaduna', 'state'),
  ('kano-state-polytechnic', 'Kano State Polytechnic', '', 'Kano', 'poly'),
  ('katsina-institute-of-technology-and-management', 'Katsina Institute of Technology and Management', '', 'Katsina', 'poly'),
  ('kebbi-state-polytechnic', 'Kebbi State Polytechnic', '', 'Kebbi', 'poly'),
  ('ksusta', 'Kebbi State University of Science and Technology', 'KSUSTA', 'Kebbi', 'state'),
  ('kenule-beeson-saro-wiwa-polytechnic-bori', 'Kenule Beeson Saro-Wiwa Polytechnic, Bori', '', 'Rivers', 'poly'),
  ('khadija-university', 'Khadija University', '', 'Jigawa', 'private'),
  ('kings-university', 'Kings University', '', 'Osun', 'private'),
  ('komu', 'Kingsley Ozumba Mbadiwe University', 'KOMU', 'Imo', 'state'),
  ('kogi-state-polytechnic', 'Kogi State Polytechnic', '', 'Kogi', 'poly'),
  ('koladaisi-university', 'Koladaisi University', '', 'Oyo', 'private'),
  ('kwara-state-polytechnic', 'Kwara State Polytechnic', '', 'Kwara', 'poly'),
  ('kwasu', 'Kwara State University', 'KWASU', 'Kwara', 'state'),
  ('kwararafa-university', 'Kwararafa University', '', 'Taraba', 'private'),
  ('lautech', 'Ladoke Akintola University of Technology', 'LAUTECH', 'Oyo', 'state'),
  ('lasu', 'Lagos State University', 'LASU', 'Lagos', 'state'),
  ('lasued', 'Lagos State University of Education', 'LASUED', 'Lagos', 'state'),
  ('lasustech', 'Lagos State University of Science and Technology', 'LASUSTECH', 'Lagos', 'state'),
  ('landmark-university', 'Landmark University', '', 'Kwara', 'private'),
  ('lead-city-university', 'Lead City University', '', 'Oyo', 'private'),
  ('legacy-university-okija', 'Legacy University, Okija', '', 'Anambra', 'private'),
  ('madonna-university', 'Madonna University', '', 'Rivers', 'private'),
  ('mai-idris-alooma-polytechnic-geidam', 'Mai Idris Alooma Polytechnic, Geidam', '', 'Yobe', 'poly'),
  ('maritime-academy-of-nigeria', 'Maritime Academy of Nigeria', '', 'Akwa Ibom', 'poly'),
  ('mcpherson-university', 'McPherson University', '', 'Ogun', 'private'),
  ('mewar-university', 'Mewar University', '', 'Nasarawa', 'private'),
  ('michael-and-cecilia-ibru-university', 'Michael and Cecilia Ibru University', '', 'Delta', 'private'),
  ('mouau', 'Michael Okpara University of Agriculture, Umudike', 'MOUAU', 'Abia', 'federal'),
  ('mau', 'Modibbo Adama University, Yola', 'MAU', 'Adamawa', 'federal'),
  ('mapoly', 'Moshood Abiola Polytechnic', 'MAPOLY', 'Ogun', 'poly'),
  ('mtu', 'Mountain Top University', 'MTU', 'Ogun', 'private'),
  ('mudiame-university', 'Mudiame University', '', 'Edo', 'private'),
  ('nsuk', 'Nasarawa State University', 'NSUK', 'Nasarawa', 'state'),
  ('national-institute-of-construction-technology-and-management', 'National Institute of Construction Technology and Management', '', 'Edo', 'poly'),
  ('noun', 'National Open University of Nigeria', 'NOUN', 'Lagos', 'federal'),
  ('ndu', 'Niger Delta University', 'NDU', 'Bayelsa', 'state'),
  ('niger-state-polytechnic', 'Niger State Polytechnic', '', 'Niger', 'poly'),
  ('nigeria-police-academy-wudil', 'Nigeria Police Academy, Wudil', '', 'Kano', 'federal'),
  ('nigerian-army-college-of-environmental-science-and-technology', 'Nigerian Army College of Environmental Science and Technology', '', 'Benue', 'poly'),
  ('naub', 'Nigerian Army University, Biu', 'NAUB', 'Borno', 'federal'),
  ('nigerian-college-of-aviation-technology', 'Nigerian College of Aviation Technology', '', 'Kaduna', 'poly'),
  ('nda', 'Nigerian Defence Academy', 'NDA', 'Kaduna', 'federal'),
  ('nmu', 'Nigerian Maritime University', 'NMU', 'Delta', 'federal'),
  ('nutm', 'Nigerian University of Technology and Management', 'NUTM', 'Lagos', 'private'),
  ('nile-university-of-nigeria', 'Nile University of Nigeria', '', 'FCT', 'private'),
  ('unizik', 'Nnamdi Azikiwe University', 'UNIZIK', 'Anambra', 'federal'),
  ('nok-university-kachia', 'Nok University, Kachia', '', 'Kaduna', 'private'),
  ('novena-university', 'Novena University', '', 'Delta', 'private'),
  ('nuhu-bamalli-polytechnic', 'Nuhu Bamalli Polytechnic', '', 'Kaduna', 'poly'),
  ('oau', 'Obafemi Awolowo University', 'OAU', 'Osun', 'federal'),
  ('obong-university', 'Obong University', '', 'Akwa Ibom', 'private'),
  ('oduduwa-university', 'Oduduwa University', '', 'Osun', 'private'),
  ('ogbonnaya-onu-polytechnic-abia-state-polytechnic', 'Ogbonnaya Onu Polytechnic (Abia State Polytechnic)', '', 'Abia', 'poly'),
  ('ogun-state-institute-of-technology', 'Ogun State Institute of Technology', '', 'Ogun', 'poly'),
  ('oou', 'Olabisi Onabanjo University', 'OOU', 'Ogun', 'state'),
  ('oaustech', 'Olusegun Agagu University of Science and Technology', 'OAUSTECH', 'Ondo', 'state'),
  ('osun-state-college-of-technology', 'Osun State College of Technology', '', 'Osun', 'poly'),
  ('osun-state-polytechnic', 'Osun State Polytechnic', '', 'Osun', 'poly'),
  ('uniosun', 'Osun State University', 'UNIOSUN', 'Osun', 'state'),
  ('oyo-state-college-of-agriculture-and-technology', 'Oyo State College of Agriculture and Technology', '', 'Oyo', 'poly'),
  ('pamo-university-of-medical-sciences', 'PAMO University of Medical Sciences', '', 'Rivers', 'private'),
  ('pau', 'Pan-Atlantic University', 'PAU', 'Lagos', 'private'),
  ('paul-university', 'Paul University', '', 'Anambra', 'private'),
  ('peaceland-university', 'Peaceland University', '', 'Enugu', 'private'),
  ('pti', 'Petroleum Training Institute', 'PTI', 'Delta', 'poly'),
  ('plateau-state-polytechnic', 'Plateau State Polytechnic', '', 'Plateau', 'poly'),
  ('plasu', 'Plateau State University', 'PLASU', 'Plateau', 'state'),
  ('precious-cornerstone-university', 'Precious Cornerstone University', '', 'Oyo', 'private'),
  ('paau', 'Prince Abubakar Audu University', 'PAAU', 'Kogi', 'state'),
  ('ramat-polytechnic', 'Ramat Polytechnic', '', 'Borno', 'poly'),
  ('run', 'Redeemer''s University', 'RUN', 'Osun', 'private'),
  ('renaissance-university', 'Renaissance University', '', 'Enugu', 'private'),
  ('rhema-university', 'Rhema University', '', 'Abia', 'private'),
  ('ritman-university', 'Ritman University', '', 'Akwa Ibom', 'private'),
  ('rsu', 'Rivers State University', 'RSU', 'Rivers', 'state'),
  ('rufus-giwa-polytechnic', 'Rufus Giwa Polytechnic', '', 'Ondo', 'poly'),
  ('salem-university', 'Salem University', '', 'Kogi', 'private'),
  ('sam-maris-university', 'Sam Maris University', '', 'Ondo', 'private'),
  ('samuel-adegboyega-university', 'Samuel Adegboyega University', '', 'Edo', 'private'),
  ('skyline-university', 'Skyline University', '', 'Kano', 'private'),
  ('ssu', 'Sokoto State University', 'SSU', 'Sokoto', 'state'),
  ('slu', 'Sule Lamido University', 'SLU', 'Jigawa', 'state'),
  ('summit-university', 'Summit University', '', 'Kwara', 'private'),
  ('tasfued', 'Tai Solarin Federal University of Education', 'TASFUED', 'Ogun', 'federal'),
  ('taraba-state-polytechnic', 'Taraba State Polytechnic', '', 'Taraba', 'poly'),
  ('tsu', 'Taraba State University', 'TSU', 'Taraba', 'state'),
  ('the-oke-ogun-polytechnic', 'The Oke-Ogun Polytechnic', '', 'Oyo', 'poly'),
  ('the-polytechnic-ibadan', 'The Polytechnic, Ibadan', '', 'Oyo', 'poly'),
  ('the-polytechnic-iresi', 'The Polytechnic, Iresi', '', 'Osun', 'poly'),
  ('umaru-ali-shinkafi-polytechnic', 'Umaru Ali Shinkafi Polytechnic', '', 'Sokoto', 'poly'),
  ('umyu', 'Umaru Musa Yar''adua University', 'UMYU', 'Katsina', 'state'),
  ('uniabuja', 'University of Abuja', 'UNIABUJA', 'FCT', 'federal'),
  ('uniben', 'University of Benin', 'UNIBEN', 'Edo', 'federal'),
  ('unical', 'University of Calabar', 'UNICAL', 'Cross River', 'federal'),
  ('unicross', 'University of Cross River State', 'UNICROSS', 'Cross River', 'state'),
  ('unidel', 'University of Delta', 'UNIDEL', 'Delta', 'state'),
  ('ui', 'University of Ibadan', 'UI', 'Oyo', 'federal'),
  ('unilorin', 'University of Ilorin', 'UNILORIN', 'Kwara', 'federal'),
  ('unijos', 'University of Jos', 'UNIJOS', 'Plateau', 'federal'),
  ('unilag', 'University of Lagos', 'UNILAG', 'Lagos', 'federal'),
  ('unimaid', 'University of Maiduguri', 'UNIMAID', 'Borno', 'federal'),
  ('university-of-mkar', 'University of Mkar', '', 'Benue', 'private'),
  ('unn', 'University of Nigeria, Nsukka', 'UNN', 'Enugu', 'federal'),
  ('uniport', 'University of Port Harcourt', 'UNIPORT', 'Rivers', 'federal'),
  ('uniuyo', 'University of Uyo', 'UNIUYO', 'Akwa Ibom', 'federal'),
  ('udus', 'Usmanu Danfodiyo University', 'UDUS', 'Sokoto', 'federal'),
  ('veritas-university-abuja', 'Veritas University, Abuja', '', 'FCT', 'private'),
  ('waziri-umaru-federal-polytechnic', 'Waziri Umaru Federal Polytechnic', '', 'Kebbi', 'poly'),
  ('wesley-university', 'Wesley University', '', 'Ondo', 'private'),
  ('western-delta-university', 'Western Delta University', '', 'Delta', 'private'),
  ('westland-university', 'Westland University', '', 'Osun', 'private'),
  ('yabatech', 'Yaba College of Technology', 'YABATECH', 'Lagos', 'poly'),
  ('ysu', 'Yobe State University', 'YSU', 'Yobe', 'state'),
  ('yusuf-maitama-sule-federal-university-of-education', 'Yusuf Maitama Sule Federal University of Education', '', 'Kano', 'federal'),
  ('yumsuk', 'Yusuf Maitama Sule University', 'YUMSUK', 'Kano', 'state'),
  ('zsu', 'Zamfara State University', 'ZSU', 'Zamfara', 'state')
on conflict (id) do update set name = excluded.name, short_name = excluded.short_name, state = excluded.state, kind = excluded.kind;

-- ---------------------------------------------------------------------
-- Sample content: english
-- ---------------------------------------------------------------------
insert into public.topics (id, subject_id, name, comes_up_often, quick_rules_md, notes_md, video_url, video_title, video_duration_sec) values
  ('c3000000-0000-0000-0000-000000000001', 'english', 'Synonyms', true, '- Choose the word closest in meaning in that sentence.
- Read the whole sentence before you look at the options.', 'A synonym is a word that means the same, or nearly the same, as another word. In the exam you choose the option nearest in meaning to a word as it is used in the sentence.

## How to answer
1. Read the whole sentence first. The same word can mean different things in different sentences.
2. Say the meaning in your own words before you look at the options.
3. Put your choice into the sentence. It should still make sense and mean the same.
4. Keep the same part of speech: a verb replaces a verb, an adjective replaces an adjective.

## Watch out for
- Options that mean the opposite. They are common traps.
- Options that only sound or look like the word.

## Worked example
"The manager was **candid** about the company''s problems."
1. He spoke openly about the problems.
2. The nearest in meaning is **frank**, not "secretive" or "angry".', null, null, null),
  ('c3000000-0000-0000-0000-000000000002', 'english', 'Antonyms', true, '- Choose the word opposite in meaning.
- Watch for options that mean the same as the word: they are traps.', 'An antonym is a word opposite in meaning to another word. In the exam you choose the option most nearly opposite to a word as it is used in the sentence.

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
2. The opposite is **brief**, not "long" or "boring".', null, null, null),
  ('c3000000-0000-0000-0000-000000000003', 'english', 'Concord', true, '- "Each", "every", "either" and "neither" on their own take a singular verb.
- With "neither … nor", the verb agrees with the nearer subject.
- Two nouns that name one thing take a singular verb.', 'Concord means agreement. A singular subject takes a singular verb, and a plural subject takes a plural verb.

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
2. "One" is singular, so the answer is **is**.', null, null, null),
  ('c3000000-0000-0000-0000-000000000004', 'english', 'Prepositions', false, null, 'A preposition shows how a noun or pronoun relates to another word, often in time or place: in, on, at, by, with, for, to.

## Time and place
- **at** for exact times and points: at 8 o''clock, at the gate.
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
3. 2019 is a starting point, so the answer is **since**.', null, null, null)
on conflict (id) do update set quick_rules_md = excluded.quick_rules_md, notes_md = excluded.notes_md,
  video_url = excluded.video_url, video_title = excluded.video_title, video_duration_sec = excluded.video_duration_sec;

insert into public.syllabus_versions (id, exam_id, subject_id, exam_year, published) values
  ('a1000000-0000-0000-0000-000000000001', 'UTME', 'english', 2027, false),
  ('a2000000-0000-0000-0000-000000000001', 'WASSCE', 'english', 2027, false),
  ('a3000000-0000-0000-0000-000000000001', 'NECO_SSCE', 'english', 2027, false)
on conflict do nothing;

insert into public.syllabus_sections (id, syllabus_version_id, position, name) values
  ('b1000000-0000-0000-0001-000000000001', 'a1000000-0000-0000-0000-000000000001', 1, 'Lexis and structure'),
  ('b2000000-0000-0000-0001-000000000001', 'a2000000-0000-0000-0000-000000000001', 1, 'Lexis'),
  ('b2000000-0000-0000-0001-000000000002', 'a2000000-0000-0000-0000-000000000001', 2, 'Structure'),
  ('b3000000-0000-0000-0001-000000000001', 'a3000000-0000-0000-0000-000000000001', 1, 'Vocabulary development'),
  ('b3000000-0000-0000-0001-000000000002', 'a3000000-0000-0000-0000-000000000001', 2, 'English structure')
on conflict do nothing;

insert into public.syllabus_topics (section_id, topic_id, position, objectives) values
  ('b1000000-0000-0000-0001-000000000001', 'c3000000-0000-0000-0000-000000000001', 1, '{}'::text[]),
  ('b1000000-0000-0000-0001-000000000001', 'c3000000-0000-0000-0000-000000000002', 2, '{}'::text[]),
  ('b1000000-0000-0000-0001-000000000001', 'c3000000-0000-0000-0000-000000000003', 3, '{}'::text[]),
  ('b1000000-0000-0000-0001-000000000001', 'c3000000-0000-0000-0000-000000000004', 4, '{}'::text[]),
  ('b2000000-0000-0000-0001-000000000001', 'c3000000-0000-0000-0000-000000000001', 1, '{}'::text[]),
  ('b2000000-0000-0000-0001-000000000001', 'c3000000-0000-0000-0000-000000000002', 2, '{}'::text[]),
  ('b2000000-0000-0000-0001-000000000002', 'c3000000-0000-0000-0000-000000000003', 1, '{}'::text[]),
  ('b2000000-0000-0000-0001-000000000002', 'c3000000-0000-0000-0000-000000000004', 2, '{}'::text[]),
  ('b3000000-0000-0000-0001-000000000001', 'c3000000-0000-0000-0000-000000000001', 1, '{}'::text[]),
  ('b3000000-0000-0000-0001-000000000001', 'c3000000-0000-0000-0000-000000000002', 2, '{}'::text[]),
  ('b3000000-0000-0000-0001-000000000002', 'c3000000-0000-0000-0000-000000000003', 1, '{}'::text[]),
  ('b3000000-0000-0000-0001-000000000002', 'c3000000-0000-0000-0000-000000000004', 2, '{}'::text[])
on conflict do nothing;

insert into public.questions (id, subject_id, topic_id, stem_md, difficulty, expected_seconds, source_type, source_note, status) values
  ('d0000000-0000-0000-0000-000000000301', 'english', 'c3000000-0000-0000-0000-000000000001', 'Choose the option nearest in meaning to the word in capitals.

The principal was FURIOUS when he saw the broken window.', 1, 25, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000302', 'english', 'c3000000-0000-0000-0000-000000000001', 'Choose the option nearest in meaning to the word in capitals.

Our new teacher is very DILIGENT.', 1, 25, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000303', 'english', 'c3000000-0000-0000-0000-000000000002', 'Choose the option opposite in meaning to the word in capitals.

The water in the stream was SHALLOW.', 1, 25, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000304', 'english', 'c3000000-0000-0000-0000-000000000002', 'Choose the option opposite in meaning to the word in capitals.

Ada is usually TIMID in class.', 1, 25, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000305', 'english', 'c3000000-0000-0000-0000-000000000003', 'Choose the option that best completes the sentence.

Each of the students ___ a textbook.', 2, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000306', 'english', 'c3000000-0000-0000-0000-000000000003', 'Choose the option that best completes the sentence.

Neither the teacher nor the students ___ in the hall.', 2, 35, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000307', 'english', 'c3000000-0000-0000-0000-000000000003', 'Choose the option that best completes the sentence.

Bread and butter ___ my favourite breakfast.', 2, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000308', 'english', 'c3000000-0000-0000-0000-000000000004', 'Choose the option that best completes the sentence.

The man was accused ___ stealing a goat.', 1, 25, 'original', 'Sample question', 'draft')
on conflict do nothing;

insert into public.question_exams (question_id, exam_id) values
  ('d0000000-0000-0000-0000-000000000301', 'UTME'),
  ('d0000000-0000-0000-0000-000000000301', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000301', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000302', 'UTME'),
  ('d0000000-0000-0000-0000-000000000302', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000302', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000303', 'UTME'),
  ('d0000000-0000-0000-0000-000000000303', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000303', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000304', 'UTME'),
  ('d0000000-0000-0000-0000-000000000304', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000304', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000305', 'UTME'),
  ('d0000000-0000-0000-0000-000000000305', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000305', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000306', 'UTME'),
  ('d0000000-0000-0000-0000-000000000306', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000306', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000307', 'UTME'),
  ('d0000000-0000-0000-0000-000000000307', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000307', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000308', 'UTME'),
  ('d0000000-0000-0000-0000-000000000308', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000308', 'NECO_SSCE')
on conflict do nothing;

insert into public.question_options (id, question_id, label, text_md, is_correct) values
  ('e0000000-0000-0000-0300-000000000001', 'd0000000-0000-0000-0000-000000000301', 'A', 'angry', true),
  ('e0000000-0000-0000-0300-000000000002', 'd0000000-0000-0000-0000-000000000301', 'B', 'sad', false),
  ('e0000000-0000-0000-0300-000000000003', 'd0000000-0000-0000-0000-000000000301', 'C', 'confused', false),
  ('e0000000-0000-0000-0300-000000000004', 'd0000000-0000-0000-0000-000000000301', 'D', 'surprised', false),
  ('e0000000-0000-0000-0301-000000000001', 'd0000000-0000-0000-0000-000000000302', 'A', 'lazy', false),
  ('e0000000-0000-0000-0301-000000000002', 'd0000000-0000-0000-0000-000000000302', 'B', 'hardworking', true),
  ('e0000000-0000-0000-0301-000000000003', 'd0000000-0000-0000-0000-000000000302', 'C', 'strict', false),
  ('e0000000-0000-0000-0301-000000000004', 'd0000000-0000-0000-0000-000000000302', 'D', 'friendly', false),
  ('e0000000-0000-0000-0302-000000000001', 'd0000000-0000-0000-0000-000000000303', 'A', 'deep', true),
  ('e0000000-0000-0000-0302-000000000002', 'd0000000-0000-0000-0000-000000000303', 'B', 'clean', false),
  ('e0000000-0000-0000-0302-000000000003', 'd0000000-0000-0000-0000-000000000303', 'C', 'cold', false),
  ('e0000000-0000-0000-0302-000000000004', 'd0000000-0000-0000-0000-000000000303', 'D', 'narrow', false),
  ('e0000000-0000-0000-0303-000000000001', 'd0000000-0000-0000-0000-000000000304', 'A', 'quiet', false),
  ('e0000000-0000-0000-0303-000000000002', 'd0000000-0000-0000-0000-000000000304', 'B', 'bold', true),
  ('e0000000-0000-0000-0303-000000000003', 'd0000000-0000-0000-0000-000000000304', 'C', 'clever', false),
  ('e0000000-0000-0000-0303-000000000004', 'd0000000-0000-0000-0000-000000000304', 'D', 'shy', false),
  ('e0000000-0000-0000-0304-000000000001', 'd0000000-0000-0000-0000-000000000305', 'A', 'have', false),
  ('e0000000-0000-0000-0304-000000000002', 'd0000000-0000-0000-0000-000000000305', 'B', 'has', true),
  ('e0000000-0000-0000-0304-000000000003', 'd0000000-0000-0000-0000-000000000305', 'C', 'are having', false),
  ('e0000000-0000-0000-0304-000000000004', 'd0000000-0000-0000-0000-000000000305', 'D', 'were having', false),
  ('e0000000-0000-0000-0305-000000000001', 'd0000000-0000-0000-0000-000000000306', 'A', 'is', false),
  ('e0000000-0000-0000-0305-000000000002', 'd0000000-0000-0000-0000-000000000306', 'B', 'was', false),
  ('e0000000-0000-0000-0305-000000000003', 'd0000000-0000-0000-0000-000000000306', 'C', 'are', true),
  ('e0000000-0000-0000-0305-000000000004', 'd0000000-0000-0000-0000-000000000306', 'D', 'has been', false),
  ('e0000000-0000-0000-0306-000000000001', 'd0000000-0000-0000-0000-000000000307', 'A', 'is', true),
  ('e0000000-0000-0000-0306-000000000002', 'd0000000-0000-0000-0000-000000000307', 'B', 'are', false),
  ('e0000000-0000-0000-0306-000000000003', 'd0000000-0000-0000-0000-000000000307', 'C', 'were', false),
  ('e0000000-0000-0000-0306-000000000004', 'd0000000-0000-0000-0000-000000000307', 'D', 'have been', false),
  ('e0000000-0000-0000-0307-000000000001', 'd0000000-0000-0000-0000-000000000308', 'A', 'for', false),
  ('e0000000-0000-0000-0307-000000000002', 'd0000000-0000-0000-0000-000000000308', 'B', 'of', true),
  ('e0000000-0000-0000-0307-000000000003', 'd0000000-0000-0000-0000-000000000308', 'C', 'with', false),
  ('e0000000-0000-0000-0307-000000000004', 'd0000000-0000-0000-0000-000000000308', 'D', 'on', false)
on conflict do nothing;

insert into public.explanations (question_id, steps_md, common_mistake_md) values
  ('d0000000-0000-0000-0000-000000000301', '- Furious means **extremely angry**.', 'Surprised and confused describe other reactions. Furious is about anger.'),
  ('d0000000-0000-0000-0000-000000000302', '- Diligent means careful and **hardworking**.', 'Lazy is the opposite: an antonym, not a synonym.'),
  ('d0000000-0000-0000-0000-000000000303', '- Shallow means not deep, so the opposite is **deep**.', 'Narrow is about width, not depth.'),
  ('d0000000-0000-0000-0000-000000000304', '- Timid means shy and easily frightened. The opposite is **bold**.', 'Shy and quiet mean nearly the same as timid.'),
  ('d0000000-0000-0000-0000-000000000305', '1. The subject is "each", which is singular.
2. So the verb is singular: **has**.', '"Students" is plural, but it is not the subject of the sentence.'),
  ('d0000000-0000-0000-0000-000000000306', '1. With "neither … nor", the verb agrees with the nearer subject.
2. "Students" is plural, so the verb is **are**.', '"Is" would be right only if the nearer subject were singular: "Neither the students nor the teacher is in the hall."'),
  ('d0000000-0000-0000-0000-000000000307', '1. "Bread and butter" names one dish.
2. One thing takes a singular verb: **is**.', 'Two nouns joined by "and" usually take a plural verb, but not when together they name one thing.'),
  ('d0000000-0000-0000-0000-000000000308', '- "Accuse" is followed by **of**: accused of stealing.', 'You can be "charged with" a crime, but you are "accused of" it.')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Sample content: mathematics
-- ---------------------------------------------------------------------
insert into public.topics (id, subject_id, name, comes_up_often, quick_rules_md, notes_md, video_url, video_title, video_duration_sec) values
  ('c1000000-0000-0000-0000-000000000001', 'mathematics', 'Number bases', true, '- Each place is worth the base times the place to its right.
- In base 2 the places are 1, 2, 4, 8, 16 … from the right.', 'A number base tells you how many digits are used and what each place is worth. Base ten uses the digits 0 to 9; base two uses only 0 and 1.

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
3. Read the remainders upwards: **10011~2~**.', null, null, null),
  ('c1000000-0000-0000-0000-000000000002', 'mathematics', 'Indices and logarithms', true, '- a^m^ × a^n^ = a^m+n^
- log(a^n^) = n log a
- log(ab) = log a + log b', 'An index (power) shows repeated multiplication: a^3^ = a × a × a. A logarithm asks the opposite question: what power gives this number?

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
2. 2^5^ = 32, so log~2~ 32 = **5**.', null, null, null),
  ('c1000000-0000-0000-0000-000000000003', 'mathematics', 'Quadratic equations', true, '- For ax^2^ + bx + c = 0: sum of roots = −b/a, product = c/a.
- Factorise by finding two numbers that multiply to ac and add to b.', 'A quadratic equation has the form ax^2^ + bx + c = 0, where a is not 0. It has at most two solutions, called roots.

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
3. x = **2** or x = **3**.', null, null, null),
  ('c1000000-0000-0000-0000-000000000004', 'mathematics', 'Circles: area and perimeter', false, '- Area = πr^2^
- Circumference = 2πr', 'The radius (r) is the distance from the centre to the edge. The diameter (d) is twice the radius.

## Formulas
- Circumference = 2πr (or πd).
- Area = πr^2^.
- Length of an arc = (θ/360) × 2πr, where θ is the angle at the centre.
- Area of a sector = (θ/360) × πr^2^.

## Worked example
Find the circumference and area of a circle of radius 7 cm. (Take π = 22/7)
1. Circumference = 2 × 22/7 × 7 = **44 cm**.
2. Area = 22/7 × 7 × 7 = **154 cm^2^**.', null, null, null),
  ('c1000000-0000-0000-0000-000000000005', 'mathematics', 'Probability', true, '- When all outcomes are equally likely, probability = favourable outcomes ÷ all possible outcomes.
- List every outcome when coins or dice are involved.', 'Probability measures how likely an event is, from 0 (impossible) to 1 (certain).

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
2. P(head and head) = 1/2 × 1/2 = **1/4**.', null, null, null)
on conflict (id) do update set quick_rules_md = excluded.quick_rules_md, notes_md = excluded.notes_md,
  video_url = excluded.video_url, video_title = excluded.video_title, video_duration_sec = excluded.video_duration_sec;

insert into public.syllabus_versions (id, exam_id, subject_id, exam_year, published) values
  ('a1000000-0000-0000-0000-000000000002', 'UTME', 'mathematics', 2027, false),
  ('a2000000-0000-0000-0000-000000000002', 'WASSCE', 'mathematics', 2027, false),
  ('a3000000-0000-0000-0000-000000000002', 'NECO_SSCE', 'mathematics', 2027, false)
on conflict do nothing;

insert into public.syllabus_sections (id, syllabus_version_id, position, name) values
  ('b1000000-0000-0000-0002-000000000001', 'a1000000-0000-0000-0000-000000000002', 1, 'Number and numeration'),
  ('b1000000-0000-0000-0002-000000000002', 'a1000000-0000-0000-0000-000000000002', 2, 'Algebra'),
  ('b1000000-0000-0000-0002-000000000003', 'a1000000-0000-0000-0000-000000000002', 3, 'Geometry and trigonometry'),
  ('b1000000-0000-0000-0002-000000000004', 'a1000000-0000-0000-0000-000000000002', 4, 'Statistics'),
  ('b2000000-0000-0000-0002-000000000001', 'a2000000-0000-0000-0000-000000000002', 1, 'Number and numeration'),
  ('b2000000-0000-0000-0002-000000000002', 'a2000000-0000-0000-0000-000000000002', 2, 'Algebraic processes'),
  ('b2000000-0000-0000-0002-000000000003', 'a2000000-0000-0000-0000-000000000002', 3, 'Mensuration'),
  ('b2000000-0000-0000-0002-000000000004', 'a2000000-0000-0000-0000-000000000002', 4, 'Statistics and probability'),
  ('b3000000-0000-0000-0002-000000000001', 'a3000000-0000-0000-0000-000000000002', 1, 'Number and numeration'),
  ('b3000000-0000-0000-0002-000000000002', 'a3000000-0000-0000-0000-000000000002', 2, 'Algebraic processes'),
  ('b3000000-0000-0000-0002-000000000003', 'a3000000-0000-0000-0000-000000000002', 3, 'Geometry'),
  ('b3000000-0000-0000-0002-000000000004', 'a3000000-0000-0000-0000-000000000002', 4, 'Statistics')
on conflict do nothing;

insert into public.syllabus_topics (section_id, topic_id, position, objectives) values
  ('b1000000-0000-0000-0002-000000000001', 'c1000000-0000-0000-0000-000000000001', 1, '{}'::text[]),
  ('b1000000-0000-0000-0002-000000000001', 'c1000000-0000-0000-0000-000000000002', 2, '{}'::text[]),
  ('b1000000-0000-0000-0002-000000000002', 'c1000000-0000-0000-0000-000000000003', 1, '{}'::text[]),
  ('b1000000-0000-0000-0002-000000000003', 'c1000000-0000-0000-0000-000000000004', 1, '{}'::text[]),
  ('b1000000-0000-0000-0002-000000000004', 'c1000000-0000-0000-0000-000000000005', 1, '{}'::text[]),
  ('b2000000-0000-0000-0002-000000000001', 'c1000000-0000-0000-0000-000000000001', 1, '{}'::text[]),
  ('b2000000-0000-0000-0002-000000000001', 'c1000000-0000-0000-0000-000000000002', 2, '{}'::text[]),
  ('b2000000-0000-0000-0002-000000000002', 'c1000000-0000-0000-0000-000000000003', 1, '{}'::text[]),
  ('b2000000-0000-0000-0002-000000000003', 'c1000000-0000-0000-0000-000000000004', 1, '{}'::text[]),
  ('b2000000-0000-0000-0002-000000000004', 'c1000000-0000-0000-0000-000000000005', 1, '{}'::text[]),
  ('b3000000-0000-0000-0002-000000000001', 'c1000000-0000-0000-0000-000000000002', 1, '{}'::text[]),
  ('b3000000-0000-0000-0002-000000000001', 'c1000000-0000-0000-0000-000000000001', 2, '{}'::text[]),
  ('b3000000-0000-0000-0002-000000000002', 'c1000000-0000-0000-0000-000000000003', 1, '{}'::text[]),
  ('b3000000-0000-0000-0002-000000000003', 'c1000000-0000-0000-0000-000000000004', 1, '{}'::text[]),
  ('b3000000-0000-0000-0002-000000000004', 'c1000000-0000-0000-0000-000000000005', 1, '{}'::text[])
on conflict do nothing;

insert into public.questions (id, subject_id, topic_id, stem_md, difficulty, expected_seconds, source_type, source_note, status) values
  ('d0000000-0000-0000-0000-000000000101', 'mathematics', 'c1000000-0000-0000-0000-000000000002', 'Given that log~10~ 2 = 0.3010, find the value of log~10~ 8.', 2, 45, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000102', 'mathematics', 'c1000000-0000-0000-0000-000000000002', 'If 2^x^ = 32, find the value of x.', 1, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000103', 'mathematics', 'c1000000-0000-0000-0000-000000000003', 'Find the roots of x^2^ − 5x + 6 = 0.', 2, 50, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000104', 'mathematics', 'c1000000-0000-0000-0000-000000000003', 'What is the sum of the roots of 2x^2^ − 8x + 3 = 0?', 2, 40, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000105', 'mathematics', 'c1000000-0000-0000-0000-000000000005', 'A bag holds 3 red balls and 5 blue balls. One ball is picked at random. What is the probability that it is red?', 1, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000106', 'mathematics', 'c1000000-0000-0000-0000-000000000005', 'Two fair coins are tossed. What is the probability of getting two heads?', 2, 40, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000107', 'mathematics', 'c1000000-0000-0000-0000-000000000001', 'Convert 1011~2~ to base ten.', 1, 35, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000108', 'mathematics', 'c1000000-0000-0000-0000-000000000004', 'Find the area of a circle of radius 7 cm. (Take π = 22/7)', 1, 40, 'original', 'Sample question', 'draft')
on conflict do nothing;

insert into public.question_exams (question_id, exam_id) values
  ('d0000000-0000-0000-0000-000000000101', 'UTME'),
  ('d0000000-0000-0000-0000-000000000101', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000101', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000102', 'UTME'),
  ('d0000000-0000-0000-0000-000000000102', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000102', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000103', 'UTME'),
  ('d0000000-0000-0000-0000-000000000103', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000103', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000104', 'UTME'),
  ('d0000000-0000-0000-0000-000000000104', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000104', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000105', 'UTME'),
  ('d0000000-0000-0000-0000-000000000105', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000105', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000106', 'UTME'),
  ('d0000000-0000-0000-0000-000000000106', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000106', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000107', 'UTME'),
  ('d0000000-0000-0000-0000-000000000107', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000107', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000108', 'UTME'),
  ('d0000000-0000-0000-0000-000000000108', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000108', 'NECO_SSCE')
on conflict do nothing;

insert into public.question_options (id, question_id, label, text_md, is_correct) values
  ('e0000000-0000-0000-0100-000000000001', 'd0000000-0000-0000-0000-000000000101', 'A', '0.0903', false),
  ('e0000000-0000-0000-0100-000000000002', 'd0000000-0000-0000-0000-000000000101', 'B', '0.6020', false),
  ('e0000000-0000-0000-0100-000000000003', 'd0000000-0000-0000-0000-000000000101', 'C', '0.9030', true),
  ('e0000000-0000-0000-0100-000000000004', 'd0000000-0000-0000-0000-000000000101', 'D', '1.2040', false),
  ('e0000000-0000-0000-0101-000000000001', 'd0000000-0000-0000-0000-000000000102', 'A', '4', false),
  ('e0000000-0000-0000-0101-000000000002', 'd0000000-0000-0000-0000-000000000102', 'B', '5', true),
  ('e0000000-0000-0000-0101-000000000003', 'd0000000-0000-0000-0000-000000000102', 'C', '6', false),
  ('e0000000-0000-0000-0101-000000000004', 'd0000000-0000-0000-0000-000000000102', 'D', '16', false),
  ('e0000000-0000-0000-0102-000000000001', 'd0000000-0000-0000-0000-000000000103', 'A', 'x = 2 or 3', true),
  ('e0000000-0000-0000-0102-000000000002', 'd0000000-0000-0000-0000-000000000103', 'B', 'x = −2 or −3', false),
  ('e0000000-0000-0000-0102-000000000003', 'd0000000-0000-0000-0000-000000000103', 'C', 'x = 1 or 6', false),
  ('e0000000-0000-0000-0102-000000000004', 'd0000000-0000-0000-0000-000000000103', 'D', 'x = −1 or 6', false),
  ('e0000000-0000-0000-0103-000000000001', 'd0000000-0000-0000-0000-000000000104', 'A', '−4', false),
  ('e0000000-0000-0000-0103-000000000002', 'd0000000-0000-0000-0000-000000000104', 'B', '4', true),
  ('e0000000-0000-0000-0103-000000000003', 'd0000000-0000-0000-0000-000000000104', 'C', '3/2', false),
  ('e0000000-0000-0000-0103-000000000004', 'd0000000-0000-0000-0000-000000000104', 'D', '−3/2', false),
  ('e0000000-0000-0000-0104-000000000001', 'd0000000-0000-0000-0000-000000000105', 'A', '3/5', false),
  ('e0000000-0000-0000-0104-000000000002', 'd0000000-0000-0000-0000-000000000105', 'B', '3/8', true),
  ('e0000000-0000-0000-0104-000000000003', 'd0000000-0000-0000-0000-000000000105', 'C', '5/8', false),
  ('e0000000-0000-0000-0104-000000000004', 'd0000000-0000-0000-0000-000000000105', 'D', '1/3', false),
  ('e0000000-0000-0000-0105-000000000001', 'd0000000-0000-0000-0000-000000000106', 'A', '1/2', false),
  ('e0000000-0000-0000-0105-000000000002', 'd0000000-0000-0000-0000-000000000106', 'B', '1/3', false),
  ('e0000000-0000-0000-0105-000000000003', 'd0000000-0000-0000-0000-000000000106', 'C', '1/4', true),
  ('e0000000-0000-0000-0105-000000000004', 'd0000000-0000-0000-0000-000000000106', 'D', '3/4', false),
  ('e0000000-0000-0000-0106-000000000001', 'd0000000-0000-0000-0000-000000000107', 'A', '9', false),
  ('e0000000-0000-0000-0106-000000000002', 'd0000000-0000-0000-0000-000000000107', 'B', '11', true),
  ('e0000000-0000-0000-0106-000000000003', 'd0000000-0000-0000-0000-000000000107', 'C', '13', false),
  ('e0000000-0000-0000-0106-000000000004', 'd0000000-0000-0000-0000-000000000107', 'D', '1011', false),
  ('e0000000-0000-0000-0107-000000000001', 'd0000000-0000-0000-0000-000000000108', 'A', '22 cm^2^', false),
  ('e0000000-0000-0000-0107-000000000002', 'd0000000-0000-0000-0000-000000000108', 'B', '44 cm^2^', false),
  ('e0000000-0000-0000-0107-000000000003', 'd0000000-0000-0000-0000-000000000108', 'C', '154 cm^2^', true),
  ('e0000000-0000-0000-0107-000000000004', 'd0000000-0000-0000-0000-000000000108', 'D', '308 cm^2^', false)
on conflict do nothing;

insert into public.explanations (question_id, steps_md, common_mistake_md) values
  ('d0000000-0000-0000-0000-000000000101', '1. Write 8 as a power of 2: 8 = 2^3^.
2. log 8 = 3 log 2 = 3 × 0.3010 = **0.9030**.', 'Why not 1.2040? That is 4 log 2, which is log 16.'),
  ('d0000000-0000-0000-0000-000000000102', '1. Write 32 as a power of 2: 32 = 2^5^.
2. So 2^x^ = 2^5^, which gives x = **5**.', 'Why not 16? That divides 32 by 2. Write 32 as a power of 2 instead.'),
  ('d0000000-0000-0000-0000-000000000103', '1. Find two numbers that multiply to 6 and add to −5: −2 and −3.
2. (x − 2)(x − 3) = 0
3. So **x = 2 or x = 3**.', 'Why not −2 or −3? Those are the numbers inside the brackets. The roots have the opposite sign.'),
  ('d0000000-0000-0000-0000-000000000104', '1. For ax^2^ + bx + c = 0, the sum of the roots is −b/a.
2. −(−8) ÷ 2 = **4**.', 'Why not 3/2? That is the product of the roots, c/a.'),
  ('d0000000-0000-0000-0000-000000000105', '1. Total number of balls = 3 + 5 = 8.
2. P(red) = 3 ÷ 8 = **3/8**.', 'Why not 3/5? That compares red with blue. Divide by the total instead.'),
  ('d0000000-0000-0000-0000-000000000106', '1. The outcomes are HH, HT, TH and TT: four, all equally likely.
2. Only HH gives two heads, so the probability is **1/4**.', 'Why not 1/3? HT and TH are different outcomes, so there are four, not three.'),
  ('d0000000-0000-0000-0000-000000000107', '1. From the right, the places are worth 1, 2, 4 and 8.
2. 1×8 + 0×4 + 1×2 + 1×1 = **11**.', 'Why not 13? That is 1101~2~. Start counting places from the right.'),
  ('d0000000-0000-0000-0000-000000000108', '1. Area = πr^2^.
2. 22/7 × 7 × 7 = **154 cm^2^**.', 'Why not 44? That is the circumference, 2πr, not the area.')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Sample content: physics
-- ---------------------------------------------------------------------
insert into public.topics (id, subject_id, name, comes_up_often, quick_rules_md, notes_md, video_url, video_title, video_duration_sec) values
  ('c2000000-0000-0000-0000-000000000001', 'physics', 'Equations of motion', true, '- v = u + at
- s = ut + ½at^2^
- v^2^ = u^2^ + 2as
- "From rest" means u = 0.', 'These equations describe motion in a straight line with constant (uniform) acceleration.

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
2. s = ut + ½at^2^ = 0 + (½ × 2 × 25) = **25 m**.', null, null, null),
  ('c2000000-0000-0000-0000-000000000002', 'physics', 'Work, energy and power', true, '- Potential energy = mgh
- Kinetic energy = ½mv^2^
- Power = work ÷ time, with time in seconds.', 'Work is done when a force moves something in the direction of the force. Energy is the ability to do work, and power is how fast work is done.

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
2. Power = work ÷ time = 2000 ÷ 10 = **200 W**.', null, null, null),
  ('c2000000-0000-0000-0000-000000000003', 'physics', 'Wave properties', true, '- v = fλ
- Transverse: vibration across the direction of travel (light, water, strings).
- Longitudinal: vibration along the direction of travel (sound).', 'A wave carries energy from one place to another without carrying matter along.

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
2. v = 50 × 4 = **200 m/s**.', null, null, null),
  ('c2000000-0000-0000-0000-000000000004', 'physics', 'Ohm’s law and resistors', true, '- V = IR
- Series: R = R~1~ + R~2~ + …
- Parallel: 1/R = 1/R~1~ + 1/R~2~ + …', 'Ohm''s law: the current through a metal conductor is proportional to the potential difference across it, as long as the temperature stays the same.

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
2. R = 12/5 = **2.4 Ω**.', null, null, null)
on conflict (id) do update set quick_rules_md = excluded.quick_rules_md, notes_md = excluded.notes_md,
  video_url = excluded.video_url, video_title = excluded.video_title, video_duration_sec = excluded.video_duration_sec;

insert into public.syllabus_versions (id, exam_id, subject_id, exam_year, published) values
  ('a1000000-0000-0000-0000-000000000003', 'UTME', 'physics', 2027, false),
  ('a2000000-0000-0000-0000-000000000003', 'WASSCE', 'physics', 2027, false),
  ('a3000000-0000-0000-0000-000000000003', 'NECO_SSCE', 'physics', 2027, false)
on conflict do nothing;

insert into public.syllabus_sections (id, syllabus_version_id, position, name) values
  ('b1000000-0000-0000-0003-000000000001', 'a1000000-0000-0000-0000-000000000003', 1, 'Motion'),
  ('b1000000-0000-0000-0003-000000000002', 'a1000000-0000-0000-0000-000000000003', 2, 'Work, energy and power'),
  ('b1000000-0000-0000-0003-000000000003', 'a1000000-0000-0000-0000-000000000003', 3, 'Waves'),
  ('b1000000-0000-0000-0003-000000000004', 'a1000000-0000-0000-0000-000000000003', 4, 'Current electricity'),
  ('b2000000-0000-0000-0003-000000000001', 'a2000000-0000-0000-0000-000000000003', 1, 'Interaction of matter, space and time'),
  ('b2000000-0000-0000-0003-000000000002', 'a2000000-0000-0000-0000-000000000003', 2, 'Energy: mechanical and heat'),
  ('b2000000-0000-0000-0003-000000000003', 'a2000000-0000-0000-0000-000000000003', 3, 'Waves'),
  ('b2000000-0000-0000-0003-000000000004', 'a2000000-0000-0000-0000-000000000003', 4, 'Fields'),
  ('b3000000-0000-0000-0003-000000000001', 'a3000000-0000-0000-0000-000000000003', 1, 'Interaction of matter, space and time'),
  ('b3000000-0000-0000-0003-000000000002', 'a3000000-0000-0000-0000-000000000003', 2, 'Conservation principles'),
  ('b3000000-0000-0000-0003-000000000003', 'a3000000-0000-0000-0000-000000000003', 3, 'Waves: motion without material transfer'),
  ('b3000000-0000-0000-0003-000000000004', 'a3000000-0000-0000-0000-000000000003', 4, 'Fields at rest and in motion')
on conflict do nothing;

insert into public.syllabus_topics (section_id, topic_id, position, objectives) values
  ('b1000000-0000-0000-0003-000000000001', 'c2000000-0000-0000-0000-000000000001', 1, '{}'::text[]),
  ('b1000000-0000-0000-0003-000000000002', 'c2000000-0000-0000-0000-000000000002', 1, '{}'::text[]),
  ('b1000000-0000-0000-0003-000000000003', 'c2000000-0000-0000-0000-000000000003', 1, '{}'::text[]),
  ('b1000000-0000-0000-0003-000000000004', 'c2000000-0000-0000-0000-000000000004', 1, '{}'::text[]),
  ('b2000000-0000-0000-0003-000000000001', 'c2000000-0000-0000-0000-000000000001', 1, '{}'::text[]),
  ('b2000000-0000-0000-0003-000000000002', 'c2000000-0000-0000-0000-000000000002', 1, '{}'::text[]),
  ('b2000000-0000-0000-0003-000000000003', 'c2000000-0000-0000-0000-000000000003', 1, '{}'::text[]),
  ('b2000000-0000-0000-0003-000000000004', 'c2000000-0000-0000-0000-000000000004', 1, '{}'::text[]),
  ('b3000000-0000-0000-0003-000000000001', 'c2000000-0000-0000-0000-000000000001', 1, '{}'::text[]),
  ('b3000000-0000-0000-0003-000000000002', 'c2000000-0000-0000-0000-000000000002', 1, '{}'::text[]),
  ('b3000000-0000-0000-0003-000000000003', 'c2000000-0000-0000-0000-000000000003', 1, '{}'::text[]),
  ('b3000000-0000-0000-0003-000000000004', 'c2000000-0000-0000-0000-000000000004', 1, '{}'::text[])
on conflict do nothing;

insert into public.questions (id, subject_id, topic_id, stem_md, difficulty, expected_seconds, source_type, source_note, status) values
  ('d0000000-0000-0000-0000-000000000201', 'physics', 'c2000000-0000-0000-0000-000000000001', 'A car starts from rest and accelerates uniformly at 2 m/s^2^ for 5 s. What is its final velocity?', 1, 35, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000202', 'physics', 'c2000000-0000-0000-0000-000000000001', 'A stone is dropped from rest and hits the ground 3 s later. From what height was it dropped? (g = 10 m/s^2^)', 2, 45, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000203', 'physics', 'c2000000-0000-0000-0000-000000000002', 'A 2 kg mass is lifted through a height of 5 m. What is its gain in potential energy? (g = 10 m/s^2^)', 1, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000204', 'physics', 'c2000000-0000-0000-0000-000000000002', 'A machine does 600 J of work in 2 minutes. What is its power?', 2, 40, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000205', 'physics', 'c2000000-0000-0000-0000-000000000003', 'A wave has a frequency of 50 Hz and a wavelength of 4 m. What is its speed?', 1, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000206', 'physics', 'c2000000-0000-0000-0000-000000000003', 'Which of these is a longitudinal wave?', 1, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000207', 'physics', 'c2000000-0000-0000-0000-000000000004', 'Resistors of 2 Ω, 3 Ω and 6 Ω are connected in parallel. What is their combined resistance?', 2, 50, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000208', 'physics', 'c2000000-0000-0000-0000-000000000004', 'A current of 2 A flows through a 6 Ω resistor. What is the potential difference across it?', 1, 25, 'original', 'Sample question', 'draft')
on conflict do nothing;

insert into public.question_exams (question_id, exam_id) values
  ('d0000000-0000-0000-0000-000000000201', 'UTME'),
  ('d0000000-0000-0000-0000-000000000201', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000201', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000202', 'UTME'),
  ('d0000000-0000-0000-0000-000000000202', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000202', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000203', 'UTME'),
  ('d0000000-0000-0000-0000-000000000203', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000203', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000204', 'UTME'),
  ('d0000000-0000-0000-0000-000000000204', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000204', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000205', 'UTME'),
  ('d0000000-0000-0000-0000-000000000205', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000205', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000206', 'UTME'),
  ('d0000000-0000-0000-0000-000000000206', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000206', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000207', 'UTME'),
  ('d0000000-0000-0000-0000-000000000207', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000207', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000208', 'UTME'),
  ('d0000000-0000-0000-0000-000000000208', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000208', 'NECO_SSCE')
on conflict do nothing;

insert into public.question_options (id, question_id, label, text_md, is_correct) values
  ('e0000000-0000-0000-0200-000000000001', 'd0000000-0000-0000-0000-000000000201', 'A', '2.5 m/s', false),
  ('e0000000-0000-0000-0200-000000000002', 'd0000000-0000-0000-0000-000000000201', 'B', '7 m/s', false),
  ('e0000000-0000-0000-0200-000000000003', 'd0000000-0000-0000-0000-000000000201', 'C', '10 m/s', true),
  ('e0000000-0000-0000-0200-000000000004', 'd0000000-0000-0000-0000-000000000201', 'D', '25 m/s', false),
  ('e0000000-0000-0000-0201-000000000001', 'd0000000-0000-0000-0000-000000000202', 'A', '15 m', false),
  ('e0000000-0000-0000-0201-000000000002', 'd0000000-0000-0000-0000-000000000202', 'B', '30 m', false),
  ('e0000000-0000-0000-0201-000000000003', 'd0000000-0000-0000-0000-000000000202', 'C', '45 m', true),
  ('e0000000-0000-0000-0201-000000000004', 'd0000000-0000-0000-0000-000000000202', 'D', '90 m', false),
  ('e0000000-0000-0000-0202-000000000001', 'd0000000-0000-0000-0000-000000000203', 'A', '10 J', false),
  ('e0000000-0000-0000-0202-000000000002', 'd0000000-0000-0000-0000-000000000203', 'B', '20 J', false),
  ('e0000000-0000-0000-0202-000000000003', 'd0000000-0000-0000-0000-000000000203', 'C', '50 J', false),
  ('e0000000-0000-0000-0202-000000000004', 'd0000000-0000-0000-0000-000000000203', 'D', '100 J', true),
  ('e0000000-0000-0000-0203-000000000001', 'd0000000-0000-0000-0000-000000000204', 'A', '5 W', true),
  ('e0000000-0000-0000-0203-000000000002', 'd0000000-0000-0000-0000-000000000204', 'B', '50 W', false),
  ('e0000000-0000-0000-0203-000000000003', 'd0000000-0000-0000-0000-000000000204', 'C', '300 W', false),
  ('e0000000-0000-0000-0203-000000000004', 'd0000000-0000-0000-0000-000000000204', 'D', '1200 W', false),
  ('e0000000-0000-0000-0204-000000000001', 'd0000000-0000-0000-0000-000000000205', 'A', '0.08 m/s', false),
  ('e0000000-0000-0000-0204-000000000002', 'd0000000-0000-0000-0000-000000000205', 'B', '12.5 m/s', false),
  ('e0000000-0000-0000-0204-000000000003', 'd0000000-0000-0000-0000-000000000205', 'C', '54 m/s', false),
  ('e0000000-0000-0000-0204-000000000004', 'd0000000-0000-0000-0000-000000000205', 'D', '200 m/s', true),
  ('e0000000-0000-0000-0205-000000000001', 'd0000000-0000-0000-0000-000000000206', 'A', 'Light', false),
  ('e0000000-0000-0000-0205-000000000002', 'd0000000-0000-0000-0000-000000000206', 'B', 'Sound in air', true),
  ('e0000000-0000-0000-0205-000000000003', 'd0000000-0000-0000-0000-000000000206', 'C', 'Radio waves', false),
  ('e0000000-0000-0000-0205-000000000004', 'd0000000-0000-0000-0000-000000000206', 'D', 'A wave on a stretched string', false),
  ('e0000000-0000-0000-0206-000000000001', 'd0000000-0000-0000-0000-000000000207', 'A', '0.5 Ω', false),
  ('e0000000-0000-0000-0206-000000000002', 'd0000000-0000-0000-0000-000000000207', 'B', '1 Ω', true),
  ('e0000000-0000-0000-0206-000000000003', 'd0000000-0000-0000-0000-000000000207', 'C', '3.67 Ω', false),
  ('e0000000-0000-0000-0206-000000000004', 'd0000000-0000-0000-0000-000000000207', 'D', '11 Ω', false),
  ('e0000000-0000-0000-0207-000000000001', 'd0000000-0000-0000-0000-000000000208', 'A', '0.33 V', false),
  ('e0000000-0000-0000-0207-000000000002', 'd0000000-0000-0000-0000-000000000208', 'B', '3 V', false),
  ('e0000000-0000-0000-0207-000000000003', 'd0000000-0000-0000-0000-000000000208', 'C', '8 V', false),
  ('e0000000-0000-0000-0207-000000000004', 'd0000000-0000-0000-0000-000000000208', 'D', '12 V', true)
on conflict do nothing;

insert into public.explanations (question_id, steps_md, common_mistake_md) values
  ('d0000000-0000-0000-0000-000000000201', '1. From rest means u = 0.
2. v = u + at = 0 + 2 × 5 = **10 m/s**.', 'Why not 25? That is the distance travelled, s = ½at^2^ = 25 m, not the velocity.'),
  ('d0000000-0000-0000-0000-000000000202', '1. s = ut + ½gt^2^, with u = 0.
2. s = ½ × 10 × 3^2^ = 5 × 9 = **45 m**.', 'Why not 90 m? That forgets the ½.'),
  ('d0000000-0000-0000-0000-000000000203', '1. Potential energy = mgh.
2. 2 × 10 × 5 = **100 J**.', 'Why not 10 J? That leaves out g.'),
  ('d0000000-0000-0000-0000-000000000204', '1. Change minutes to seconds: 2 min = 120 s.
2. Power = work ÷ time = 600 ÷ 120 = **5 W**.', 'Why not 300 W? That divides by 2 instead of 120 seconds.'),
  ('d0000000-0000-0000-0000-000000000205', '1. v = fλ
2. 50 × 4 = **200 m/s**.', 'Why not 12.5 m/s? That divides instead of multiplying.'),
  ('d0000000-0000-0000-0000-000000000206', '1. In a longitudinal wave, particles vibrate along the direction the wave travels.
2. **Sound** travels through air as compressions and rarefactions.', 'Light and radio waves are electromagnetic waves, which are transverse. A wave on a string is transverse too.'),
  ('d0000000-0000-0000-0000-000000000207', '1. 1/R = 1/2 + 1/3 + 1/6
2. = 3/6 + 2/6 + 1/6 = 6/6 = 1
3. So R = **1 Ω**.', 'Why not 11 Ω? That is the total in series. In parallel, the result is smaller than the smallest resistor.'),
  ('d0000000-0000-0000-0000-000000000208', '1. V = IR
2. 2 × 6 = **12 V**.', 'Why not 3 V? That divides R by I.')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Sample content: chemistry
-- ---------------------------------------------------------------------
insert into public.topics (id, subject_id, name, comes_up_often, quick_rules_md, notes_md, video_url, video_title, video_duration_sec) values
  ('c0000000-0000-0000-0000-000000000003', 'chemistry', 'Separation techniques', true, null, 'A mixture can be separated because its parts keep their own properties. Choose the method from what is different about the parts.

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
3. Evaporate the filtrate. The salt is left behind.', null, null, null),
  ('c0000000-0000-0000-0000-000000000013', 'chemistry', 'The mole and stoichiometry', true, '- Moles = mass ÷ molar mass.
- Molar mass is the sum of the relative atomic masses in the formula, in g/mol.
- One mole of any substance contains 6.02 × 10^23^ particles.', 'The mole is the chemist''s counting unit. One mole of any substance contains 6.02 × 10^23^ particles (the Avogadro constant).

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
4. Mass of water = 2 × 18 = **36 g**.', null, null, null),
  ('c0000000-0000-0000-0000-000000000022', 'chemistry', 'Gas laws', true, '- Boyle: P~1~V~1~ = P~2~V~2~ at constant temperature.
- Charles: V~1~/T~1~ = V~2~/T~2~ at constant pressure.
- Always use kelvin: K = °C + 273.', 'The gas laws describe how the pressure, volume and temperature of a fixed mass of gas are related.

## The laws
- **Boyle''s law**: at constant temperature, pressure × volume stays the same. P~1~V~1~ = P~2~V~2~.
- **Charles''s law**: at constant pressure, volume is proportional to the kelvin temperature. V~1~/T~1~ = V~2~/T~2~.
- **General gas equation**: P~1~V~1~/T~1~ = P~2~V~2~/T~2~.
- Always change °C to kelvin: K = °C + 273.

## Worked example
A gas occupies 300 cm^3^ at 27 °C. What volume will it occupy at 127 °C if the pressure does not change?
1. T~1~ = 27 + 273 = 300 K and T~2~ = 127 + 273 = 400 K.
2. V~2~ = V~1~ × T~2~ ÷ T~1~ = 300 × 400 ÷ 300.
3. V~2~ = **400 cm^3^**.', null, null, null),
  ('c0000000-0000-0000-0000-000000000031', 'chemistry', 'Atomic structure', true, '- Atomic number = number of protons.
- Mass number = protons + neutrons.
- In a neutral atom, electrons = protons.', 'An atom has a small nucleus of protons and neutrons, with electrons in shells around it.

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
3. Electron arrangement: **2, 8, 7**.', null, null, null),
  ('c0000000-0000-0000-0000-000000000032', 'chemistry', 'Chemical bonding', true, null, 'Atoms bond to get a full outer shell of electrons.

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
3. The bond is **ionic**.', null, null, null),
  ('c0000000-0000-0000-0000-000000000042', 'chemistry', 'Oxidation numbers', true, '- An element on its own is 0.
- In their compounds, Group 1 metals are +1 and Group 2 metals are +2.
- Oxygen is −2, except in peroxides (−1).
- Hydrogen is +1, except in metal hydrides (−1).
- In a compound the numbers add up to 0; in an ion, to its charge.', 'The oxidation number of an element is the charge its atom would have if every bond in the compound were ionic. A rise in oxidation number is oxidation; a fall is reduction.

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
The Roman numeral in a name is the oxidation number: iron(III) oxide contains iron at +3.', 'https://youtu.be/aPEIRfkM7dY', 'Oxidation numbers', null)
on conflict (id) do update set quick_rules_md = excluded.quick_rules_md, notes_md = excluded.notes_md,
  video_url = excluded.video_url, video_title = excluded.video_title, video_duration_sec = excluded.video_duration_sec;

insert into public.questions (id, subject_id, topic_id, stem_md, difficulty, expected_seconds, source_type, source_note, status) values
  ('d0000000-0000-0000-0000-000000000001', 'chemistry', 'c0000000-0000-0000-0000-000000000042', 'What is the oxidation number of manganese in KMnO~4~?', 2, 45, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000002', 'chemistry', 'c0000000-0000-0000-0000-000000000042', 'What is the oxidation number of sulphur in H~2~SO~4~?', 2, 45, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000003', 'chemistry', 'c0000000-0000-0000-0000-000000000042', 'What is the oxidation number of chromium in the dichromate ion, Cr~2~O~7~^2−^?', 3, 60, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000004', 'chemistry', 'c0000000-0000-0000-0000-000000000042', 'What is the oxidation number of nitrogen in the ammonium ion, NH~4~^+^?', 2, 45, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000005', 'chemistry', 'c0000000-0000-0000-0000-000000000042', 'What is the oxidation number of oxygen in hydrogen peroxide, H~2~O~2~?', 1, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000006', 'chemistry', 'c0000000-0000-0000-0000-000000000042', 'In which of these compounds does hydrogen have an oxidation number of −1?', 2, 40, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000007', 'chemistry', 'c0000000-0000-0000-0000-000000000042', 'What is the oxidation number of iron in Fe~2~O~3~?', 1, 35, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000008', 'chemistry', 'c0000000-0000-0000-0000-000000000013', 'How many moles are there in 22 g of carbon(IV) oxide, CO~2~? (C = 12, O = 16)', 1, 40, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000009', 'chemistry', 'c0000000-0000-0000-0000-000000000022', 'A gas occupies 200 cm^3^ at 300 K. At constant pressure, what volume will it occupy at 450 K?', 2, 50, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000010', 'chemistry', 'c0000000-0000-0000-0000-000000000003', 'Which method is best for getting pure water from salt solution?', 1, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000011', 'chemistry', 'c0000000-0000-0000-0000-000000000032', 'Which of these compounds is held together by ionic bonds?', 1, 30, 'original', 'Sample question', 'draft'),
  ('d0000000-0000-0000-0000-000000000012', 'chemistry', 'c0000000-0000-0000-0000-000000000031', 'An atom has a mass number of 23 and an atomic number of 11. How many neutrons does it have?', 1, 25, 'original', 'Sample question', 'draft')
on conflict do nothing;

insert into public.question_exams (question_id, exam_id) values
  ('d0000000-0000-0000-0000-000000000001', 'UTME'),
  ('d0000000-0000-0000-0000-000000000001', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000001', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000002', 'UTME'),
  ('d0000000-0000-0000-0000-000000000002', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000002', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000003', 'UTME'),
  ('d0000000-0000-0000-0000-000000000003', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000003', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000004', 'UTME'),
  ('d0000000-0000-0000-0000-000000000004', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000004', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000005', 'UTME'),
  ('d0000000-0000-0000-0000-000000000005', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000005', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000006', 'UTME'),
  ('d0000000-0000-0000-0000-000000000006', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000006', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000007', 'UTME'),
  ('d0000000-0000-0000-0000-000000000007', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000007', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000008', 'UTME'),
  ('d0000000-0000-0000-0000-000000000008', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000008', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000009', 'UTME'),
  ('d0000000-0000-0000-0000-000000000009', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000009', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000010', 'UTME'),
  ('d0000000-0000-0000-0000-000000000010', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000010', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000011', 'UTME'),
  ('d0000000-0000-0000-0000-000000000011', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000011', 'NECO_SSCE'),
  ('d0000000-0000-0000-0000-000000000012', 'UTME'),
  ('d0000000-0000-0000-0000-000000000012', 'WASSCE'),
  ('d0000000-0000-0000-0000-000000000012', 'NECO_SSCE')
on conflict do nothing;

insert into public.question_options (id, question_id, label, text_md, is_correct) values
  ('e0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'A', '+2', false),
  ('e0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001', 'B', '+4', false),
  ('e0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000001', 'C', '+6', false),
  ('e0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000001', 'D', '+7', true),
  ('e0000000-0000-0000-0001-000000000001', 'd0000000-0000-0000-0000-000000000002', 'A', '+2', false),
  ('e0000000-0000-0000-0001-000000000002', 'd0000000-0000-0000-0000-000000000002', 'B', '+4', false),
  ('e0000000-0000-0000-0001-000000000003', 'd0000000-0000-0000-0000-000000000002', 'C', '+6', true),
  ('e0000000-0000-0000-0001-000000000004', 'd0000000-0000-0000-0000-000000000002', 'D', '−2', false),
  ('e0000000-0000-0000-0002-000000000001', 'd0000000-0000-0000-0000-000000000003', 'A', '+3', false),
  ('e0000000-0000-0000-0002-000000000002', 'd0000000-0000-0000-0000-000000000003', 'B', '+6', true),
  ('e0000000-0000-0000-0002-000000000003', 'd0000000-0000-0000-0000-000000000003', 'C', '+7', false),
  ('e0000000-0000-0000-0002-000000000004', 'd0000000-0000-0000-0000-000000000003', 'D', '+12', false),
  ('e0000000-0000-0000-0003-000000000001', 'd0000000-0000-0000-0000-000000000004', 'A', '−3', true),
  ('e0000000-0000-0000-0003-000000000002', 'd0000000-0000-0000-0000-000000000004', 'B', '+3', false),
  ('e0000000-0000-0000-0003-000000000003', 'd0000000-0000-0000-0000-000000000004', 'C', '+4', false),
  ('e0000000-0000-0000-0003-000000000004', 'd0000000-0000-0000-0000-000000000004', 'D', '+5', false),
  ('e0000000-0000-0000-0004-000000000001', 'd0000000-0000-0000-0000-000000000005', 'A', '−2', false),
  ('e0000000-0000-0000-0004-000000000002', 'd0000000-0000-0000-0000-000000000005', 'B', '−1', true),
  ('e0000000-0000-0000-0004-000000000003', 'd0000000-0000-0000-0000-000000000005', 'C', '0', false),
  ('e0000000-0000-0000-0004-000000000004', 'd0000000-0000-0000-0000-000000000005', 'D', '+1', false),
  ('e0000000-0000-0000-0005-000000000001', 'd0000000-0000-0000-0000-000000000006', 'A', 'HCl', false),
  ('e0000000-0000-0000-0005-000000000002', 'd0000000-0000-0000-0000-000000000006', 'B', 'H~2~O', false),
  ('e0000000-0000-0000-0005-000000000003', 'd0000000-0000-0000-0000-000000000006', 'C', 'NaH', true),
  ('e0000000-0000-0000-0005-000000000004', 'd0000000-0000-0000-0000-000000000006', 'D', 'NH~3~', false),
  ('e0000000-0000-0000-0006-000000000001', 'd0000000-0000-0000-0000-000000000007', 'A', '+2', false),
  ('e0000000-0000-0000-0006-000000000002', 'd0000000-0000-0000-0000-000000000007', 'B', '+3', true),
  ('e0000000-0000-0000-0006-000000000003', 'd0000000-0000-0000-0000-000000000007', 'C', '+6', false),
  ('e0000000-0000-0000-0006-000000000004', 'd0000000-0000-0000-0000-000000000007', 'D', '−3', false),
  ('e0000000-0000-0000-0007-000000000001', 'd0000000-0000-0000-0000-000000000008', 'A', '0.25 mol', false),
  ('e0000000-0000-0000-0007-000000000002', 'd0000000-0000-0000-0000-000000000008', 'B', '0.5 mol', true),
  ('e0000000-0000-0000-0007-000000000003', 'd0000000-0000-0000-0000-000000000008', 'C', '1.0 mol', false),
  ('e0000000-0000-0000-0007-000000000004', 'd0000000-0000-0000-0000-000000000008', 'D', '2.0 mol', false),
  ('e0000000-0000-0000-0008-000000000001', 'd0000000-0000-0000-0000-000000000009', 'A', '133 cm^3^', false),
  ('e0000000-0000-0000-0008-000000000002', 'd0000000-0000-0000-0000-000000000009', 'B', '250 cm^3^', false),
  ('e0000000-0000-0000-0008-000000000003', 'd0000000-0000-0000-0000-000000000009', 'C', '300 cm^3^', true),
  ('e0000000-0000-0000-0008-000000000004', 'd0000000-0000-0000-0000-000000000009', 'D', '450 cm^3^', false),
  ('e0000000-0000-0000-0009-000000000001', 'd0000000-0000-0000-0000-000000000010', 'A', 'Filtration', false),
  ('e0000000-0000-0000-0009-000000000002', 'd0000000-0000-0000-0000-000000000010', 'B', 'Distillation', true),
  ('e0000000-0000-0000-0009-000000000003', 'd0000000-0000-0000-0000-000000000010', 'C', 'Decantation', false),
  ('e0000000-0000-0000-0009-000000000004', 'd0000000-0000-0000-0000-000000000010', 'D', 'Sublimation', false),
  ('e0000000-0000-0000-0010-000000000001', 'd0000000-0000-0000-0000-000000000011', 'A', 'CH~4~', false),
  ('e0000000-0000-0000-0010-000000000002', 'd0000000-0000-0000-0000-000000000011', 'B', 'NaCl', true),
  ('e0000000-0000-0000-0010-000000000003', 'd0000000-0000-0000-0000-000000000011', 'C', 'HCl', false),
  ('e0000000-0000-0000-0010-000000000004', 'd0000000-0000-0000-0000-000000000011', 'D', 'H~2~O', false),
  ('e0000000-0000-0000-0011-000000000001', 'd0000000-0000-0000-0000-000000000012', 'A', '11', false),
  ('e0000000-0000-0000-0011-000000000002', 'd0000000-0000-0000-0000-000000000012', 'B', '12', true),
  ('e0000000-0000-0000-0011-000000000003', 'd0000000-0000-0000-0000-000000000012', 'C', '23', false),
  ('e0000000-0000-0000-0011-000000000004', 'd0000000-0000-0000-0000-000000000012', 'D', '34', false)
on conflict do nothing;

insert into public.explanations (question_id, steps_md, common_mistake_md) values
  ('d0000000-0000-0000-0000-000000000001', '1. Potassium is always +1, and each oxygen is −2.
2. The compound is neutral: +1 + Mn + 4(−2) = 0
3. So +1 + Mn − 8 = 0, which gives Mn = **+7**.', 'Why not +6? That''s manganese in K~2~MnO~4~, which has two potassium atoms.'),
  ('d0000000-0000-0000-0000-000000000002', '1. Each hydrogen is +1, so two give +2.
2. Each oxygen is −2, so four give −8.
3. The acid is neutral: +2 + S − 8 = 0, which gives S = **+6**.', 'Why not +4? That is sulphur in H~2~SO~3~, which has one oxygen fewer.'),
  ('d0000000-0000-0000-0000-000000000003', '1. Seven oxygens give 7 × (−2) = −14.
2. The ion has a charge of −2, so 2Cr − 14 = −2.
3. 2Cr = +12, so each chromium is **+6**.', 'Why not +12? That is the total for both chromium atoms. Divide by 2.'),
  ('d0000000-0000-0000-0000-000000000004', '1. Four hydrogens give 4 × (+1) = +4.
2. The ion has a charge of +1, so N + 4 = +1.
3. That gives N = **−3**.', 'Why not +5? That is nitrogen in the nitrate ion, NO~3~^−^.'),
  ('d0000000-0000-0000-0000-000000000005', '1. Each hydrogen is +1, so two give +2.
2. The compound is neutral: +2 + 2(O) = 0.
3. So each oxygen is **−1**. Peroxides are the exception to the −2 rule.', 'Why not −2? That is oxygen''s usual value, but peroxides are the exception.'),
  ('d0000000-0000-0000-0000-000000000006', '1. Hydrogen is −1 only in metal hydrides.
2. NaH is sodium hydride: sodium is a Group 1 metal at +1.
3. So hydrogen must be **−1** to make the compound neutral.', 'In HCl, H~2~O and NH~3~ hydrogen is joined to a non-metal, so it is +1.'),
  ('d0000000-0000-0000-0000-000000000007', '1. Three oxygens give 3 × (−2) = −6.
2. The compound is neutral, so the two irons add up to +6.
3. Each iron is **+3**.', 'Why not +6? That is the total for both iron atoms.'),
  ('d0000000-0000-0000-0000-000000000008', '1. Molar mass of CO~2~ = 12 + 2(16) = 44 g/mol.
2. Moles = mass ÷ molar mass = 22 ÷ 44 = **0.5 mol**.', 'Why not 2.0? That divides 44 by 22. The mass goes on top.'),
  ('d0000000-0000-0000-0000-000000000009', '1. At constant pressure use Charles''s law: V~1~/T~1~ = V~2~/T~2~.
2. V~2~ = 200 × 450 ÷ 300 = **300 cm^3^**.', 'Why not 133 cm^3^? That flips the ratio. Volume rises when temperature rises.'),
  ('d0000000-0000-0000-0000-000000000010', '1. The salt is dissolved, so it passes through filter paper.
2. Distillation boils the water off and condenses the steam, leaving the salt behind.
3. So the answer is **distillation**.', 'Filtration only removes solids that have not dissolved.'),
  ('d0000000-0000-0000-0000-000000000011', '1. Ionic bonds form when a metal gives electrons to a non-metal.
2. Sodium is a metal and gives its outer electron to chlorine.
3. So **NaCl** is ionic. The others are all non-metals sharing electrons.', 'HCl contains chlorine too, but hydrogen is a non-metal, so the bond is covalent.'),
  ('d0000000-0000-0000-0000-000000000012', '1. Neutrons = mass number − atomic number.
2. 23 − 11 = **12**.', 'Why not 11? That is the number of protons.')
on conflict do nothing;
