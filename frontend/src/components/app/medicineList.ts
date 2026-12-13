/*
 * General information only: no doses. Summarised in our own words from the NHS (UK) medicine pages
 * read in December 2026, shortened, and not yet checked by a clinician or pharmacist.
 * "serious" lists are not complete.
 */
export type Medicine = {
  name: string
  kind: string
  also?: string
  slug: string
  uses: string[]
  symptoms: string[]
  precautions: string[]
  common: string[]
  serious: string[]
  mixing: string[]
  food: string
  pregnancy: string
}

const ALLERGY = 'Swollen lips, throat or tongue, a raised itchy rash, or trouble breathing (severe allergy)'

export const MEDICINES: Medicine[] = [
  {
    name: 'Paracetamol', kind: 'Pain and fever', also: 'acetaminophen', slug: 'paracetamol-for-adults',
    uses: ['Mild to moderate pain', 'Bringing down fever'],
    symptoms: ['Headache', 'Toothache', 'Sore throat', 'Joint pain and stiffness', 'Fever with a cold or flu'],
    precautions: ['Had an allergic reaction to it before', 'Liver or kidney disease', 'Heavy or binge drinking', 'Already taking a cold or flu remedy that contains it: too much can badly harm the liver'],
    common: ['Very rare when taken as directed'],
    serious: [ALLERGY, 'Yellow eyes or skin, or feeling sick (liver trouble)', 'Easy bruising or nosebleeds'],
    mixing: ['Other medicines containing paracetamol', 'Warfarin (blood thinner)', 'Metoclopramide or domperidone', 'Flucloxacillin (antibiotic)'],
    food: 'Eat and drink as usual.',
    pregnancy: 'Usually the preferred painkiller in pregnancy and breastfeeding. Check with your doctor.',
  },
  {
    name: 'Cholecalciferol', kind: 'Vitamin', also: 'vitamin D3, colecalciferol', slug: 'colecalciferol',
    uses: ['Treating low vitamin D', 'Preventing low vitamin D'],
    symptoms: ['Low vitamin D may cause no clear symptoms', 'Over time: bone loss, weak muscles, falls and fractures'],
    precautions: ['High calcium in blood or urine', 'Kidney disease or past kidney stones', 'Sarcoidosis', 'Peanut or soya allergy (some products)', 'Some capsules contain gelatine'],
    common: ['Uncommon at usual amounts', 'Stomach ache', 'Headache'],
    serious: [ALLERGY, 'Vomiting, confusion, bone pain or irregular heartbeat (too much calcium)', 'Peeing much more, or swelling', 'Fever with sharp pain in your side or lower back'],
    mixing: ['Digoxin (heart)', 'Some water tablets', 'Epilepsy medicines', 'Steroids', 'Some laxatives and antifungals', 'Other supplements containing vitamin D'],
    food: 'Taking it with food may help if it upsets your stomach.',
    pregnancy: 'Vitamin D is commonly advised in pregnancy and breastfeeding. Your doctor decides how much.',
  },
  {
    name: 'Ferrous sulphate', kind: 'Iron', also: 'ferrous sulfate, iron tablets', slug: 'ferrous-sulfate',
    uses: ['Treating anaemia caused by low iron', 'Preventing low iron'],
    symptoms: ['Tiredness', 'Paler skin than usual', 'Feeling out of breath', 'A racing or pounding heart'],
    precautions: ['Anaemia not caused by low iron', 'Iron overload (haemochromatosis)', 'Sickle cell disease or thalassaemia', 'Stomach ulcer or bowel disease', 'Repeated blood transfusions', 'Keep away from children'],
    common: ['Feeling or being sick', 'Constipation or diarrhoea', 'Stomach pain', 'Darker stools'],
    serious: [ALLERGY],
    mixing: ['Levothyroxine', 'Antacids and indigestion remedies', 'Some antibiotics, such as doxycycline or ciprofloxacin', 'Calcium, magnesium or zinc supplements', 'Parkinson’s medicines'],
    food: 'Tea, coffee, dairy and eggs reduce absorption, so leave a gap of about 2 hours. Vitamin C helps.',
    pregnancy: 'Often advised in pregnancy when tests show low iron. Usually fine while breastfeeding.',
  },
  {
    name: 'Levothyroxine', kind: 'Thyroid', also: 'thyroxine', slug: 'levothyroxine',
    uses: ['Replacing thyroid hormone when the thyroid is underactive'],
    symptoms: ['Tiredness', 'Weight gain', 'Low mood'],
    precautions: ['Overactive thyroid', 'Heart condition', 'Diabetes', 'Adrenal gland condition'],
    common: ['Trouble sleeping', 'Headache', 'Feeling anxious', 'Sweating', 'Hair loss. Often a sign the dose needs checking'],
    serious: [ALLERGY, 'High temperature, fast or irregular heartbeat, fainting, or yellow skin'],
    mixing: ['Iron and calcium supplements', 'Antacids and acid reducers', 'Epilepsy medicines', 'Some antidepressants', 'Some heart medicines', 'St John’s wort; biotin can upset thyroid tests'],
    food: 'Usually taken 30 to 60 minutes before breakfast, tea or coffee.',
    pregnancy: 'Can be taken. You may need more blood tests, so tell your doctor early.',
  },
  {
    name: 'Metformin', kind: 'Diabetes', slug: 'metformin',
    uses: ['Type 2 diabetes', 'Diabetes in pregnancy', 'Polycystic ovary syndrome'],
    symptoms: ['High blood sugar, which often causes no clear symptoms'],
    precautions: ['Kidney or liver disease', 'Heart failure', 'A severe infection', 'Heavy drinking', 'Vomiting, diarrhoea or fever: ask about the risk of dehydration'],
    common: ['Feeling or being sick', 'Diarrhoea', 'Stomach pain', 'Loss of appetite', 'Change in taste', 'Low vitamin B12, causing tiredness'],
    serious: [ALLERGY, 'Vomiting, muscle cramps, breathing problems or severe tiredness (acid build-up in the blood)', 'Yellow eyes or skin (liver)'],
    mixing: ['Water tablets', 'Painkillers such as ibuprofen or diclofenac', 'Some blood pressure medicines'],
    food: 'Usually taken with food. Limit alcohol.',
    pregnancy: 'Can often be used in pregnancy and breastfeeding, under a doctor’s care.',
  },
  {
    name: 'Amlodipine', kind: 'Blood pressure', slug: 'amlodipine',
    uses: ['High blood pressure', 'Preventing angina'],
    symptoms: ['High blood pressure usually has no symptoms', 'Chest pain from angina'],
    precautions: ['Low blood pressure', 'Heart failure or a recent heart attack', 'Heart valve disease'],
    common: ['Swollen ankles or feet', 'Headache, dizziness or sleepiness', 'Flushing', 'Pounding heartbeat', 'Stomach pain or nausea', 'Tiredness'],
    serious: [ALLERGY, 'Chest pain that is new or worse', 'Sudden severe stomach pain that does not go away', 'Blistering or peeling skin'],
    mixing: ['Simvastatin', 'Other blood pressure medicines', 'Some antibiotics, antifungals and HIV medicines', 'Ciclosporin or tacrolimus', 'St John’s wort'],
    food: 'Ask your pharmacist about grapefruit.',
    pregnancy: 'Not usually first choice in pregnancy or breastfeeding. Talk to your doctor.',
  },
  {
    name: 'Atorvastatin', kind: 'Cholesterol', slug: 'atorvastatin',
    uses: ['Lowering high cholesterol', 'Lowering the chance of heart attack and stroke'],
    symptoms: ['High cholesterol usually has no symptoms'],
    precautions: ['Liver or kidney disease', 'Underactive thyroid', 'Muscle disease in you or your family', 'A past bleed in the brain', 'Regular heavy drinking'],
    common: ['Headache or dizziness', 'Nausea, indigestion, constipation or diarrhoea', 'Muscle aches, swollen joints', 'Blocked nose or nosebleeds', 'Sleep problems'],
    serious: [ALLERGY, 'Unexplained muscle pain or weakness, fever or red-brown urine', 'Yellow eyes or skin (liver)', 'Severe stomach pain'],
    mixing: ['Other cholesterol medicines, such as fibrates', 'Some antibiotics and antifungals', 'Ask your pharmacist to check everything else you take'],
    food: 'Ask your pharmacist about grapefruit juice and alcohol.',
    pregnancy: 'Not recommended in pregnancy. Tell your doctor before trying for a baby.',
  },
  {
    name: 'Pantoprazole', kind: 'Stomach acid', slug: 'pantoprazole',
    uses: ['Acid reflux (GORD)', 'Preventing and treating stomach ulcers'],
    symptoms: ['Heartburn', 'Acid coming up into the throat'],
    precautions: ['Liver disease', 'Low vitamin B12', 'Pregnancy or breastfeeding', 'An endoscopy coming up', 'Weight loss, trouble swallowing, vomiting blood or black stools: see a doctor first'],
    common: ['Most people have none', 'Sometimes headache, diarrhoea, nausea, constipation or dry mouth', 'Long use can affect magnesium, B12 and bones'],
    serious: [ALLERGY, 'Joint pain with a rash in sun-exposed skin', 'Yellow eyes or dark urine (liver)', 'Peeing less, back pain or swollen ankles (kidney)', 'Severe or lasting diarrhoea'],
    mixing: ['Warfarin', 'Methotrexate', 'Some antifungals and HIV medicines', 'Rifampicin', 'St John’s wort'],
    food: 'Usually taken in the morning. Do not take a shop-bought course beyond 4 weeks without a doctor.',
    pregnancy: 'Not usually recommended in pregnancy. Can be used while breastfeeding after advice.',
  },
  {
    name: 'Amoxicillin', kind: 'Antibiotic', slug: 'amoxicillin',
    uses: ['Some bacterial infections', 'It does not work on colds or flu, which are viruses'],
    symptoms: ['Infections of the ear, throat, sinus or chest', 'Some urine, stomach and dental infections'],
    precautions: ['Ever reacted to penicillin or another antibiotic: say so before taking it', 'Kidney or liver disease', 'Glandular fever', 'Not peeing regularly'],
    common: ['Diarrhoea', 'Nausea', 'Rash'],
    serious: [ALLERGY, 'Blisters, peeling skin or mouth sores', 'Severe or bloody diarrhoea with fever', 'Dark urine, pale stools or yellow eyes'],
    mixing: ['Methotrexate', 'Warfarin', 'Allopurinol or probenecid (gout)', 'Some other antibiotics'],
    food: 'Eat and drink as usual.',
    pregnancy: 'Can be used when a doctor recommends it, including while breastfeeding.',
  },
  {
    name: 'Cetirizine', kind: 'Allergy', slug: 'cetirizine',
    uses: ['Relieving allergies, including hay fever and hives'],
    symptoms: ['Sneezing and runny nose', 'Itchy, watery eyes', 'Itchy rash', 'Insect bite reactions'],
    precautions: ['Kidney failure', 'Epilepsy or a risk of fits', 'Difficulty peeing', 'An allergy test coming up', 'Do not drive if it makes you sleepy'],
    common: ['Sleepiness', 'Headache', 'Dry mouth', 'Nausea', 'Dizziness', 'Diarrhoea'],
    serious: [ALLERGY],
    mixing: ['Medicines that make you drowsy', 'Medicines that dry the mouth or make peeing hard', 'Another antihistamine, unless a doctor says so'],
    food: 'Go easy on alcohol, which can add to sleepiness.',
    pregnancy: 'Generally can be used. Check with your doctor first.',
  },
]
