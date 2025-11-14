# from flask import Flask, request, jsonify
# from PIL import Image
# import pytesseract
# from flask_cors import CORS
# import cv2
# import numpy as np
# import easyocr
# from rapidfuzz import process, fuzz
# import re
# from datetime import datetime
# import os

# # ------------------------ TESSERACT CONFIG ------------------------
# pytesseract.pytesseract.tesseract_cmd = r'D:\SAT-Hack\Tesseract-OCR\tesseract.exe'
# os.environ['TESSDATA_PREFIX'] = r'D:\SAT-Hack\Tesseract-OCR\tessdata'

# # EasyOCR Reader
# # EasyOCR Reader (Lite Mode – No CRAFT, prevents 400MB memory load)
# easy_reader = easyocr.Reader(
#     ["en"],
#     gpu=False,
#     verbose=False
# )
# easy_reader.detector = None  #


# # ------------------------ MEDICINE AUTHENTICITY DATABASE ------------------------
# # ------------------------ ENHANCED MEDICINE AUTHENTICITY DATABASE ------------------------
# AUTHENTICITY_DATABASE = {
#     "approved_manufacturers": [
#         "ARISTO PHARMACEUTICALS", "ARISTO", "CIPLA", "SUN PHARMA", "DR. REDDY'S", 
#         "GLENMARK", "LUPIN", "CADILA", "TORRENT", "MACLEODS", "MANKIND",
#         "PFIZER", "NOVARTIS", "GLAXOSMITHKLINE", "SANOFI", "ABBOTT",
#         "BAYER", "RANBAXY", "AUROBINDO", "BIOCON", "JOHNSON & JOHNSON"
#     ],
#     "recalled_batches": {
#         "DD133": {"medicine": "paracetamol", "manufacturer": "ARISTO", "reason": "Quality concern", "date": "2024-01-15"},
#         "BX789": {"medicine": "ibuprofen", "manufacturer": "CIPLA", "reason": "Contamination", "date": "2024-02-20"},
#         "CR456": {"medicine": "amoxicillin", "manufacturer": "SUN PHARMA", "reason": "Packaging defect", "date": "2024-03-10"},
#         "XL234": {"medicine": "atorvastatin", "manufacturer": "DR. REDDY'S", "reason": "Impurity detected", "date": "2024-01-30"}
#     },
#     "banned_medicines": [
#         "NIMESULIDE", "ANALGIN", "FURAZOLIDONE", "PHENYLBUTAZONE", "ROFECOXIB",
#         "VALDECOXIB", "TERFENADINE", "ASTEMIZOLE", "CISAPRIDE"
#     ]
# }
# # ------------------------ MEDICINE DATABASE ------------------------
# # [YOUR EXISTING MEDICINE DATABASE REMAINS EXACTLY THE SAME]

# MEDICINE_DATABASE = {
#     "paracetamol": {
#         "scientific_name": "Paracetamol",
#         "common_brand_names": "Acetaminophen, Tylenol, Panadol, Calpol",
#         "ingredients": "Paracetamol (Acetaminophen)",
#         "usage": "Relieves mild to moderate pain like headaches, toothaches, period pain, and reduces fever. Doesn't reduce swelling or inflammation.",
#         "how_it_works": "Works on the brain to reduce pain and lower fever. Doesn't reduce inflammation like ibuprofen does.",
#         "monitoring": "No regular blood tests needed. Watch for signs of liver problems if taking high doses regularly.",
#         "dosage": "Adults: 500-1000mg every 4-6 hours, maximum 4000mg per day. Children: based on weight - follow package instructions carefully.",
#         "safety": "DON'T exceed maximum dose - can cause serious liver damage. Avoid alcohol. Don't take with other medicines containing paracetamol.",
#         "food_and_drug_interactions": "Alcohol increases liver damage risk. Some epilepsy medicines may increase liver risk. Safe with most other medicines.",
#         "side_effects": "Rare at normal doses. Overdose: nausea, vomiting, stomach pain, yellow skin/eyes - go to hospital immediately.",
#         "reversal_and_emergency": "Overdose needs hospital treatment within 8 hours for best results. Don't wait for symptoms to appear.",
#         "recommended_for": "People with mild pain, fever, headaches. Safe for pregnant women and children over 3 months old.",
#         "patient_advice": "Check other medicine labels for hidden paracetamol. Don't use for more than 3 days for fever without seeing doctor."
#     },
#     "ibuprofen": {
#         "scientific_name": "Ibuprofen",
#         "common_brand_names": "Advil, Motrin, Nurofen",
#         "ingredients": "Ibuprofen",
#         "usage": "Reduces pain, fever, and swelling. Good for period cramps, muscle aches, arthritis, toothaches, and headaches.",
#         "how_it_works": "Reduces substances in the body that cause pain, fever, and inflammation.",
#         "monitoring": "No regular tests needed for short-term use. Long-term users need blood pressure and kidney function checks.",
#         "dosage": "Adults: 200-400mg every 4-6 hours, maximum 1200mg per day without prescription. Always take with food.",
#         "safety": "Don't take if you have stomach ulcers, serious heart problems, or kidney disease. Not recommended in last 3 months of pregnancy.",
#         "food_and_drug_interactions": "Take with food to prevent stomach upset. Don't take with other painkillers without doctor's advice. May reduce effect of blood pressure medicines.",
#         "side_effects": "Stomach pain, heartburn, nausea. Serious: black stools, vomiting blood, swelling in feet/hands - stop and see doctor.",
#         "reversal_and_emergency": "Stop taking if serious side effects occur. No specific antidote - treatment is supportive care.",
#         "recommended_for": "People with swelling or inflammation like arthritis, sports injuries, period pain. Not for elderly or people with heart/kidney problems.",
#         "patient_advice": "Always take with food. Don't use for more than 10 days for pain or 3 days for fever without medical advice."
#     },
#     "aspirin": {
#         "scientific_name": "Aspirin (Acetylsalicylic acid)",
#         "common_brand_names": "Bayer, Ecosprin",
#         "ingredients": "Acetylsalicylic acid",
#         "usage": "Relieves pain and fever. Low dose (75-100mg) helps prevent heart attacks and strokes by thinning blood.",
#         "how_it_works": "Reduces pain and fever at high doses. Low doses prevent blood clots by stopping platelets from sticking together.",
#         "monitoring": "No regular monitoring for pain relief. Heart patients should have regular check-ups.",
#         "dosage": "Pain: 300-600mg every 4 hours. Heart protection: 75-100mg once daily. NEVER give to children under 16.",
#         "safety": "NEVER give to children under 16 - risk of serious brain and liver damage. Stop before surgery. Avoid with stomach ulcers.",
#         "food_and_drug_interactions": "Avoid alcohol - increases stomach bleeding risk. Don't take with other blood thinners without doctor's advice.",
#         "side_effects": "Stomach upset, ringing in ears, easy bruising. Serious: black stools, vomiting blood, breathing problems.",
#         "reversal_and_emergency": "For overdose or severe bleeding, go to hospital. May need blood transfusion in severe cases.",
#         "recommended_for": "Adults needing pain relief or heart attack prevention. Not for children, pregnant women, or people with bleeding problems.",
#         "patient_advice": "Stop taking 1 week before surgery or dental work. Watch for stomach problems. Don't use for children's fevers."
#     },
#     "amoxicillin": {
#         "scientific_name": "Amoxicillin",
#         "common_brand_names": "Amoxil, Moxatag",
#         "ingredients": "Amoxicillin (a penicillin antibiotic)",
#         "usage": "Antibiotic for bacterial infections like ear infections, chest infections, throat infections, and urine infections.",
#         "how_it_works": "Kills bacteria by stopping them from building proper cell walls.",
#         "monitoring": "No regular blood tests needed. Finish entire course even if you feel better.",
#         "dosage": "Dose depends on infection type and severity. Usually 250-500mg three times daily. Complete full course as prescribed.",
#         "safety": "DON'T take if allergic to penicillin. Finish all medicine even if you feel better. May reduce birth control pill effectiveness.",
#         "food_and_drug_interactions": "Can be taken with or without food. Some medicines may reduce absorption - take 2 hours apart.",
#         "side_effects": "Diarrhea, nausea, thrush. Serious: rash, swelling, breathing trouble - stop immediately and see doctor.",
#         "reversal_and_emergency": "No specific antidote. Stop taking if severe allergic reaction occurs and seek emergency care.",
#         "recommended_for": "People with bacterial infections. Not for viral infections like cold or flu. Good for children with ear infections.",
#         "patient_advice": "Finish all medicine to prevent antibiotic resistance. Use additional contraception if on birth control pills. Report any rash immediately."
#     },
#     "metformin": {
#         "scientific_name": "Metformin",
#         "common_brand_names": "Glucophage, Fortamet, Glumetza",
#         "ingredients": "Metformin Hydrochloride",
#         "usage": "Diabetes medicine that lowers blood sugar. Helps your body use insulin better. May help with weight loss.",
#         "how_it_works": "Reduces sugar production in liver and helps your body use insulin more effectively.",
#         "monitoring": "Regular blood sugar checks. Kidney function tests yearly. Vitamin B12 levels if taking long-term.",
#         "dosage": "Usually starts with 500mg once or twice daily. Maximum 2000-2500mg per day. Take with meals.",
#         "safety": "Don't take if severe kidney problems. Stop before CT scans with contrast dye. Watch for extreme tiredness or muscle pain.",
#         "food_and_drug_interactions": "Take with food to reduce stomach upset. Some blood pressure and heart medicines may need dose adjustment.",
#         "side_effects": "Stomach upset, diarrhea, metallic taste (usually improves). Serious: extreme tiredness, dizziness, muscle pain.",
#         "reversal_and_emergency": "No specific antidote. For severe side effects, stop taking and contact doctor. Hospital care for lactic acidosis.",
#         "recommended_for": "Type 2 diabetes patients, especially overweight people. Also used for PCOS. Not for type 1 diabetes alone.",
#         "patient_advice": "Take with food. Don't skip meals. Carry glucose tablets for low sugar symptoms. Get yearly kidney tests."
#     },
#     "atorvastatin": {
#         "scientific_name": "Atorvastatin",
#         "common_brand_names": "Lipitor, Torvast",
#         "ingredients": "Atorvastatin",
#         "usage": "Cholesterol medicine that lowers bad cholesterol and reduces risk of heart attacks and strokes.",
#         "how_it_works": "Blocks liver enzyme that makes cholesterol. Helps remove bad cholesterol from blood.",
#         "monitoring": "Liver blood tests before starting and as needed. Cholesterol levels checked regularly.",
#         "dosage": "Usually 10-80mg once daily. Take in evening for best effect. Don't crush or chew tablets.",
#         "safety": "Get liver tests before starting. Don't take if pregnant. Report muscle pains immediately. Avoid large amounts of grapefruit juice.",
#         "food_and_drug_interactions": "Avoid grapefruit juice. Some antibiotics and antifungal medicines may interact. Tell doctor all medicines you're taking.",
#         "side_effects": "Muscle aches, joint pain, headache. Serious: severe muscle pain, weakness, brown urine - stop immediately.",
#         "reversal_and_emergency": "Stop taking if severe muscle symptoms occur. No specific antidote - supportive care in hospital.",
#         "recommended_for": "People with high cholesterol, heart disease, or diabetes with other risk factors. Not for pregnant women.",
#         "patient_advice": "Take in evening. Report any muscle pain or weakness. Continue healthy diet and exercise. Don't stop without doctor's advice."
#     },
#     "omeprazole": {
#         "scientific_name": "Omeprazole",
#         "common_brand_names": "Prilosec, Losec, Omez",
#         "ingredients": "Omeprazole",
#         "usage": "Reduces stomach acid for heartburn, acid reflux, and stomach ulcers. Helps heal damage from stomach acid.",
#         "how_it_works": "Blocks stomach acid production by targeting acid pumps in stomach lining.",
#         "monitoring": "No regular tests for short-term use. Long-term users may need magnesium and vitamin B12 checks.",
#         "dosage": "Usually 20-40mg once daily before breakfast. Don't crush or chew capsules.",
#         "safety": "Don't use long-term without doctor's advice. Can weaken bones over time. May need vitamin supplements with long use.",
#         "food_and_drug_interactions": "Take before meals. May affect absorption of some medicines - take other medicines 2 hours apart.",
#         "side_effects": "Headache, diarrhea, stomach pain. Long-term: increased infection risk, bone fractures, nutrient deficiencies.",
#         "reversal_and_emergency": "No specific antidote. Stop taking if severe side effects occur.",
#         "recommended_for": "People with frequent heartburn, acid reflux, stomach ulcers. Good for those who need stomach protection from other medicines.",
#         "patient_advice": "Take 30-60 minutes before breakfast. Don't use for immediate relief - takes 1-4 days to work fully. See doctor if symptoms continue."
#     },
#     "cetirizine": {
#         "scientific_name": "Cetirizine",
#         "common_brand_names": "Zyrtec, Zyncet, Cetzine",
#         "ingredients": "Cetirizine Hydrochloride",
#         "usage": "Allergy medicine for hay fever, hives, itching, and runny nose. Doesn't make you as sleepy as older allergy medicines.",
#         "how_it_works": "Blocks histamine, the substance that causes allergy symptoms like itching, sneezing, and runny nose.",
#         "monitoring": "No regular monitoring needed. Adjust dose if you have kidney problems.",
#         "dosage": "Adults and children 6+: 10mg once daily. Children 2-5 years: 2.5-5mg daily. Take with or without food.",
#         "safety": "May cause drowsiness in some people - be careful driving. Safe for children over 2 years. Adjust dose if kidney problems.",
#         "food_and_drug_interactions": "Can be taken with or without food. Avoid alcohol. Some sedatives may increase drowsiness.",
#         "side_effects": "Sleepiness, tiredness, dry mouth, headache. Some children may become hyperactive.",
#         "reversal_and_emergency": "No specific antidote. Stop taking if severe side effects occur.",
#         "recommended_for": "People with allergies, hay fever, hives. Good for those who need to stay alert. Safe for children with allergies.",
#         "patient_advice": "Take in evening if it makes you sleepy. Good for seasonal allergies. Works within 1 hour, lasts 24 hours."
#     },
#     "dextromethorphan": {
#         "scientific_name": "Dextromethorphan (Cough Suppressant)",
#         "common_brand_names": "Robitussin, Delsym, NyQuil (as an ingredient)",
#         "ingredients": "Dextromethorphan Hydrobromide",
#         "usage": "Stops dry, tickly coughs. Works on the brain's cough center. Doesn't help with chesty coughs with phlegm.",
#         "how_it_works": "Acts on the brain to reduce the cough reflex. Doesn't numb the throat like some cough medicines.",
#         "monitoring": "No regular monitoring needed. Don't use for more than 7 days.",
#         "dosage": "Adults: 10-20mg every 4 hours, maximum 120mg daily. Children: follow package instructions based on age.",
#         "safety": "Don't take with certain antidepressants. Can be dangerous if taken in large amounts. Not for productive coughs with mucus.",
#         "food_and_drug_interactions": "Avoid with MAOI antidepressants. Some antidepressants may increase side effects.",
#         "side_effects": "Drowsiness, dizziness, stomach upset. High doses can cause confusion and hallucinations.",
#         "reversal_and_emergency": "No specific antidote. For overdose, go to hospital for supportive care.",
#         "recommended_for": "People with dry, annoying coughs from colds or flu. Good for night-time coughs. Not for smokers' cough or chest infections.",
#         "patient_advice": "Don't use for chesty coughs with phlegm. Stop if cough persists beyond 7 days. Avoid driving if drowsy."
#     },
#     "salbutamol": {
#         "scientific_name": "Salbutamol (Albuterol)",
#         "common_brand_names": "Ventolin, ProAir, Asthalin (Inhaler)",
#         "ingredients": "Salbutamol",
#         "usage": "Quick-relief inhaler for asthma attacks. Opens up breathing tubes in minutes. Use when you feel breathless or wheezy.",
#         "how_it_works": "Relaxes muscles around airways, quickly opening them up for easier breathing.",
#         "monitoring": "No regular blood tests. Keep asthma diary. See doctor if using more than 2 times weekly.",
#         "dosage": "1-2 puffs every 4-6 hours as needed. Don't exceed 8 puffs in 24 hours without doctor's advice.",
#         "safety": "Using too often means your asthma isn't controlled - see doctor. Shake well before use. Rinse mouth after to prevent thrush.",
#         "food_and_drug_interactions": "Some heart medicines may increase side effects. Tell doctor about all medicines you're taking.",
#         "side_effects": "Shaky hands, fast heartbeat, headache. These usually go away quickly. Rarely can cause worse breathing problems.",
#         "reversal_and_emergency": "No specific antidote. For severe breathing problems, seek emergency care.",
#         "recommended_for": "Asthma patients for quick relief, people with exercise-induced asthma. Not for daily control - need preventer inhaler for that.",
#         "patient_advice": "Carry inhaler at all times. Rinse mouth after use. See doctor if using more than twice a week. Have a written asthma action plan."
#     },
#     "warfarin": {
#         "scientific_name": "Warfarin",
#         "common_brand_names": "Coumadin, Jantoven, Warf-5",
#         "ingredients": "Warfarin sodium (a vitamin K antagonist)",
#         "usage": "An oral anticoagulant (blood thinner) used to prevent and treat blood clots that can cause strokes, heart attacks, deep vein thrombosis (DVT) and pulmonary embolism (PE).",
#         "how_it_works": "Blocks vitamin K–dependent clotting factors so your blood clots more slowly. Dose is adjusted using a blood test called INR.",
#         "monitoring": "Regular blood tests (INR) are essential. Usual target INR is 2.0–3.0 for many conditions; some conditions (certain mechanical heart valves) need higher targets (about 2.5–3.5). Testing is more frequent when starting or after changes to medicines or diet.",
#         "dosage": "Individualized — your doctor will set the dose based on INR results. Do not change dose without talking to your clinician.",
#         "safety": "CAN CAUSE SERIOUS BLEEDING if not managed correctly. Always: (1) keep INR tests, (2) tell every healthcare professional and dentist you take warfarin, (3) check with your doctor/pharmacist before starting or stopping any medicine, supplement or herbal remedy, and (4) be consistent with foods high in vitamin K (see food notes). Not recommended in pregnancy because it can cause birth defects; discuss alternatives with your specialist. Generally considered compatible with breastfeeding under medical advice.",
#         "food_and_drug_interactions": "Many medicines and some foods/supplements affect INR. Examples: certain antibiotics, some antifungals, many heart medicines, NSAIDs (increase bleeding risk). Foods high in vitamin K (leafy greens like spinach, kale, broccoli) can lower warfarin effect if intake changes suddenly — it's safer to keep vitamin K intake consistent rather than avoid it completely. Avoid large/unplanned use of supplements (e.g., St John's wort, high-dose fish oil, cranberry) without checking.",
#         "side_effects": "Common: easy bruising, small cuts that bleed longer, nosebleeds. Serious (seek emergency care): heavy bleeding, vomiting blood, coughing blood, black or red stools, sudden severe headache, fainting, or weakness.",
#         "reversal_and_emergency": "If major bleeding occurs or emergency surgery is needed, warfarin can be reversed with **vitamin K** (oral or IV) and, for life-threatening bleeding, **prothrombin complex concentrate (PCC)** in hospital. For severe bleeding or suspected overdose go to the nearest emergency department immediately.",
#         "recommended_for": "People with atrial fibrillation (to reduce stroke risk), mechanical heart valves, previous blood clots (DVT/PE), or other conditions where long-term anticoagulation is needed. Not for people who cannot have regular blood tests or who are pregnant (unless under specialist care).",
#         "patient_advice": "Carry an anticoagulation card/ID; keep INR appointments; avoid unnecessary aspirin/NSAIDs; report falls or injuries; contact your doctor if you start/stop any other medicines; in case of heavy bleeding call emergency services."
#     },
#     "colchicine": {
#         "scientific_name": "Colchicine",
#         "common_brand_names": "Colcrys, Mitigare",
#         "ingredients": "Colchicine",
#         "usage": "For sudden gout attacks - reduces pain and swelling in joints. Also used for some rare inherited conditions.",
#         "how_it_works": "Reduces inflammation by stopping white blood cells from moving to the affected joint.",
#         "monitoring": "Regular blood tests if used long-term. Kidney and liver function monitoring.",
#         "dosage": "For gout: 1.2mg initially, then 0.6mg one hour later. Maximum 1.8mg in one day. Don't repeat for 3 days.",
#         "safety": "VERY dangerous in overdose. Don't take with some antibiotics and heart medicines. Reduce dose if you have kidney problems.",
#         "food_and_drug_interactions": "Many serious interactions with antibiotics, cholesterol medicines, and heart medicines. Grapefruit juice may increase side effects.",
#         "side_effects": "Diarrhea, nausea, stomach pain (common). Stop if severe. Muscle weakness with long-term use.",
#         "reversal_and_emergency": "No specific antidote. For overdose, go to hospital immediately. May need stomach pumping and supportive care.",
#         "recommended_for": "People having gout attacks. Not for preventing gout - other medicines for that. Elderly need lower doses.",
#         "patient_advice": "Stop at first sign of diarrhea. Don't use for more than one gout attack at a time. Keep out of reach of children - can be fatal in overdose."
#     },
#     "prednisone": {
#         "scientific_name": "Prednisone",
#         "common_brand_names": "Deltasone, Rayos",
#         "ingredients": "Prednisone (a corticosteroid)",
#         "usage": "Strong medicine for severe allergies, asthma attacks, arthritis, skin problems, and autoimmune diseases.",
#         "how_it_works": "Reduces inflammation and suppresses the immune system by mimicking natural stress hormones.",
#         "monitoring": "Blood sugar, blood pressure, weight regularly. Bone density tests if used long-term.",
#         "dosage": "Varies widely by condition. Always follow doctor's instructions exactly. Never stop suddenly if taken for more than 2 weeks.",
#         "safety": "Don't stop suddenly if taken for more than 2 weeks - must reduce slowly. Increases infection risk. Monitor blood sugar and blood pressure.",
#         "food_and_drug_interactions": "Take with food. Many drug interactions - tell doctor all medicines you take. May reduce effect of some vaccines.",
#         "side_effects": "Increased appetite, weight gain, mood changes, trouble sleeping. Long-term: thin bones, easy bruising, moon face.",
#         "reversal_and_emergency": "No specific antidote. For overdose, contact doctor. Never stop suddenly - can cause adrenal crisis.",
#         "recommended_for": "Serious inflammatory conditions, severe asthma, autoimmune diseases. Use shortest time possible. Not for mild conditions.",
#         "patient_advice": "Take with food. Never stop suddenly. Carry steroid card. Report any signs of infection. Get regular check-ups."
#     },
#     "allopurinol": {
#         "scientific_name": "Allopurinol",
#         "common_brand_names": "Zyloprim, Aloprim",
#         "ingredients": "Allopurinol",
#         "usage": "Prevents gout attacks by lowering uric acid in blood. Doesn't help during an attack - takes months to work.",
#         "how_it_works": "Blocks production of uric acid in the body by inhibiting an enzyme called xanthine oxidase.",
#         "monitoring": "Uric acid levels regularly. Liver and kidney function tests. Complete blood count.",
#         "dosage": "Usually starts with 100mg daily, increasing slowly. Maximum 800mg daily. Take after meals.",
#         "safety": "Start with low dose to avoid gout attacks. Stop immediately if rash appears - can be serious. Get blood tests regularly.",
#         "food_and_drug_interactions": "Take after food. Some antibiotics (amoxicillin, ampicillin) increase rash risk. Blood thinners may need dose adjustment.",
#         "side_effects": "Skin rash (stop medicine), nausea, headache. Serious but rare: severe skin reactions, liver problems.",
#         "reversal_and_emergency": "No specific antidote. Stop immediately if rash develops and see doctor urgently.",
#         "recommended_for": "People with frequent gout attacks, kidney stones from uric acid. Not for people with only slightly high uric acid without symptoms.",
#         "patient_advice": "Drink plenty of water. Don't stop during gout attacks - it's for prevention. Report any rash immediately - can be life-threatening."
#     },
#     "isotretinoin": {
#         "scientific_name": "Isotretinoin",
#         "common_brand_names": "Accutane, Claravis, Amnesteem, Isotroin",
#         "ingredients": "Isotretinoin (a derivative of Vitamin A)",
#         "usage": "Very strong acne medicine for severe acne that doesn't respond to other treatments. Works by drying up oil glands.",
#         "how_it_works": "Shrinks oil glands in skin, reduces oil production, and has anti-inflammatory effects.",
#         "monitoring": "Monthly pregnancy tests for women. Regular blood tests for liver function and cholesterol.",
#         "dosage": "Based on weight, usually 0.5-1mg per kg daily. Course typically 4-6 months. Take with food.",
#         "safety": "CAUSES SEVERE BIRTH DEFECTS. Women must use two birth control methods. Monthly pregnancy tests required. Can cause depression and suicidal thoughts.",
#         "food_and_drug_interactions": "Take with high-fat food for better absorption. Avoid vitamin A supplements. Don't take with tetracycline antibiotics.",
#         "side_effects": "Very dry skin and lips, nosebleeds, joint pains. Blood tests needed for liver and cholesterol. Avoid vitamin A supplements.",
#         "reversal_and_emergency": "No specific antidote. Stop taking if severe side effects occur. Psychological support if mood changes.",
#         "recommended_for": "Severe cystic acne that scars. Not for mild acne. Only for responsible patients who follow safety rules strictly.",
#         "patient_advice": "Use two forms of birth control. Monthly doctor visits required. Use lip balm and moisturizer. Don't donate blood. Report mood changes immediately."
#     },
#     "thalidomide": {
#         "scientific_name": "Thalidomide",
#         "common_brand_names": "Thalomid",
#         "ingredients": "Thalidomide",
#         "usage": "Special medicine for bone marrow cancer and serious skin condition in leprosy. Very tightly controlled.",
#         "how_it_works": "Has multiple effects including anti-inflammatory and anti-angiogenic (stops blood vessel growth) properties.",
#         "monitoring": "Weekly then monthly pregnancy tests. Regular nerve function tests. Blood counts monitoring.",
#         "dosage": "Varies by condition. Always follow specialist's instructions exactly. Never share this medicine.",
#         "safety": "CAUSES SEVERE BIRTH DEFECTS - one dose can harm baby. Strict pregnancy prevention program required. Blood clot risk - may need blood thinners.",
#         "food_and_drug_interactions": "Many interactions. Other sedatives may increase drowsiness. Special precautions with other medicines.",
#         "side_effects": "Sleepiness, dizziness, nerve damage (tingling in hands/feet), rash, constipation. Regular nerve tests needed.",
#         "reversal_and_emergency": "No specific antidote. Stop taking if severe side effects occur. Supportive care for overdose.",
#         "recommended_for": "Multiple myeloma cancer patients, serious leprosy complications. Not for women who could become pregnant. Highly restricted use.",
#         "patient_advice": "Never share this medicine. Use strict birth control. Take at bedtime. Report any tingling or numbness. Don't drive if drowsy."
#     },
#     "digoxin": {
#         "scientific_name": "Digoxin",
#         "common_brand_names": "Lanoxin, Digitek",
#         "ingredients": "Digoxin",
#         "usage": "Heart medicine for weak heart and irregular heartbeat. Makes heart beat stronger and more regularly.",
#         "how_it_works": "Increases heart contraction strength and slows electrical conduction in the heart.",
#         "monitoring": "Regular blood level tests (0.5-2.0 ng/mL). Potassium levels. ECG monitoring.",
#         "dosage": "Very individual - must be precisely measured. Never change dose without doctor's advice.",
#         "safety": "Dose must be exactly right - too much is poisonous. Regular blood tests needed. Many medicines interact. Low potassium increases risk.",
#         "food_and_drug_interactions": "Many serious interactions with diuretics, heart medicines, antibiotics. Herbal medicines like St John's wort reduce effectiveness.",
#         "side_effects": "Nausea, vomiting, dizziness, blurred or yellow vision. Serious: very slow or irregular heartbeat - go to hospital.",
#         "reversal_and_emergency": "Specific antidote available (Digibind) for severe poisoning. Go to hospital immediately for overdose symptoms.",
#         "recommended_for": "People with heart failure and irregular heartbeat when other medicines don't work well. Not first choice treatment.",
#         "patient_advice": "Never miss blood tests. Know symptoms of toxicity. Report any vision changes. Keep potassium levels stable. Don't use herbal remedies."
#     },
#     "methotrexate": {
#         "scientific_name": "Methotrexate",
#         "common_brand_names": "Trexall, Rheumatrex",
#         "ingredients": "Methotrexate",
#         "usage": "Low dose for arthritis and psoriasis. High dose for cancer. Works by slowing down overactive immune system.",
#         "how_it_works": "Interferes with cell growth by blocking folic acid, which slows down rapidly dividing cells.",
#         "monitoring": "Weekly then monthly blood tests. Liver and kidney function regularly. Chest X-rays if respiratory symptoms.",
#         "dosage": "Arthritis: usually once weekly. Cancer: higher doses with rescue therapy. NEVER take daily for arthritis.",
#         "safety": "Must take folic acid to reduce side effects. Regular blood tests essential. No alcohol. Not safe in pregnancy. Stop if fever or sore throat.",
#         "food_and_drug_interactions": "Take folic acid as directed. Many interactions with NSAIDs, antibiotics. Live vaccines dangerous.",
#         "side_effects": "Nausea, mouth ulcers, hair thinning. Serious: low blood counts, liver damage, lung problems. Increased infection risk.",
#         "reversal_and_emergency": "Specific antidote (leucovorin) for overdose. Go to hospital if fever, infection, or unusual bleeding.",
#         "recommended_for": "Severe rheumatoid arthritis, psoriasis, certain cancers. Not for people who can't do regular monitoring or drink alcohol.",
#         "patient_advice": "Take ONCE WEEKLY only. Mark calendar. Take folic acid. No alcohol. Report fever or sore throat immediately. Regular blood tests essential."
#     }
# }


# # ------------------------ MEDICINE KEYWORDS ------------------------
# # [YOUR EXISTING KEYWORDS REMAIN EXACTLY THE SAME]

# # ✅ keywords list for fuzzy matching
# MED_KEYWORDS = [
#     "paracetamol", "acetaminophen", "tylenol", "panadol",
#     "ibuprofen", "advil", "motrin",
#     "aspirin", "ecosprin",
#     "amoxicillin",
#     "metformin",
#     "atorvastatin",
#     "omeprazole", "omez",
#     "cetirizine", "zyrtec",
#     "salbutamol", "ventolin",
#     "dextromethorphan",
#     "warfarin", "warf", "warf-5", "coumadin", "warfarin sodium",
#     "colchicine",
#     "prednisone",
#     "allopurinol",
#     "isotretinoin",
#     "thalidomide",
#     "digoxin",
#     "methotrexate"
# ]


# # ------------------------ AUTHENTICITY VERIFICATION FUNCTIONS ------------------------
# def extract_manufacturer(debug_text):
#     """Extract manufacturer name from OCR text with better pattern matching"""
#     text_upper = debug_text.upper()
    
#     # First, try exact matches with approved manufacturers
#     for manufacturer in AUTHENTICITY_DATABASE["approved_manufacturers"]:
#         if manufacturer.upper() in text_upper:
#             return manufacturer
    
#     # Improved pattern matching for manufacturer
#     patterns = [
#         r'Manufactured\s+by\s+([A-Za-z\s\.,&]+(?:Pharmaceutical|Labs|Limited|Pvt|Ltd))',
#         r'Manufacturer:\s*([A-Za-z\s\.,&]+(?:Pharmaceutical|Labs|Limited|Pvt|Ltd))',
#         r'Mfd\s+by\s+([A-Za-z\s\.,&]+(?:Pharmaceutical|Labs|Limited|Pvt|Ltd))',
#         r'by\s+([A-Z][a-zA-Z\s]+(?:Pharmaceutical|Labs|Limited|Pvt|Ltd))',
#         r'([A-Z][a-zA-Z\s]+(?:Pharmaceutical|Labs|Limited|Pvt|Ltd))\s+Manufactured',
#     ]
    
#     for pattern in patterns:
#         match = re.search(pattern, debug_text, re.IGNORECASE)
#         if match:
#             manufacturer = match.group(1).strip()
#             # Clean up the extracted manufacturer
#             manufacturer = re.sub(r'[^\w\s&.,]', '', manufacturer)
#             return manufacturer
    
#     # Look for any company name patterns
#     company_patterns = [
#         r'([A-Z][a-z]+\s+[A-Z][a-z]+\s+(?:Pvt|Private|Limited|Ltd))',
#         r'([A-Z][a-z]+\s+(?:Pharmaceutical|Pharma|Healthcare|Drugs))',
#     ]
    
#     for pattern in company_patterns:
#         match = re.search(pattern, debug_text)
#         if match:
#             return match.group(1).strip()
    
#     return "Unknown Manufacturer"

# def extract_batch_number(debug_text):
#     """Extract batch number from OCR text with improved patterns"""
#     # More comprehensive batch number patterns
#     patterns = [
#         r'Batch[:\s]*No[\.\s]*([A-Z0-9/-]+)',
#         r'Batch[:\s]*([A-Z0-9/-]{4,})',
#         r'Lot[:\s]*No[\.\s]*([A-Z0-9/-]+)',
#         r'Lot[:\s]*([A-Z0-9/-]{4,})',
#         r'B\.\s*No[\.\s]*([A-Z0-9/-]+)',
#         r'B\.?[:\s]*([A-Z0-9/-]{4,})',
#         r'Batch\s+No[\.\s]*([A-Z0-9/-]+)',
#         r'Batch/No[\.\s]*([A-Z0-9/-]+)',
#     ]
    
#     for pattern in patterns:
#         matches = re.findall(pattern, debug_text, re.IGNORECASE)
#         for match in matches:
#             if len(match) >= 4 and match.upper() != "NO":  # Filter out false positives
#                 return match.strip()
    
#     # Look for common batch number patterns in the text
#     batch_pattern = r'\b[A-Z]{2,3}[/-]?[0-9]{3,5}[A-Z]?\b'
#     matches = re.findall(batch_pattern, debug_text)
#     for match in matches:
#         if len(match) >= 5:  # Reasonable minimum length for batch numbers
#             return match
    
#     return "Not Found"

# def extract_expiry_date(debug_text):
#     """Extract expiry date from OCR text with better validation"""
#     patterns = [
#         r'Exp[.\s]*Date[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'Expiry[:\s]*Date[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'Use\s+Before[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'EXP[.\s]*DATE[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'Exp[.\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'EXP[:\s]*([A-Z]{3}\s*20[0-9]{2})',
#     ]
    
#     for pattern in patterns:
#         match = re.search(pattern, debug_text, re.IGNORECASE)
#         if match:
#             date_str = match.group(1).strip()
#             # Validate it's a reasonable date (not too far in past/future)
#             return date_str
    
#     return "Not Found"

# def check_expired(expiry_date):
#     """Check if medicine is expired"""
#     if expiry_date == "Not Found":
#         return False
    
#     try:
#         # Try to parse different date formats
#         from datetime import datetime
        
#         # Common date formats in medicines
#         date_formats = [
#             '%d/%m/%Y', '%d/%m/%y', '%m/%d/%Y', '%m/%d/%y',
#             '%d-%m-%Y', '%d-%m-%y', '%m-%d-%Y', '%m-%d-%y',
#             '%Y/%m/%d', '%y/%m/%d'
#         ]
        
#         for fmt in date_formats:
#             try:
#                 exp_date = datetime.strptime(expiry_date, fmt)
#                 # If date is before today, it's expired
#                 if exp_date < datetime.now():
#                     return True
#                 break
#             except ValueError:
#                 continue
#     except:
#         pass
    
#     return False

# def detect_spelling_errors(debug_text):
#     """Detect spelling errors in medicine names and common terms for all 18 medicines"""
#     medicine_terms = {
#         # Your 18 medicines with common misspellings
#         "paracetamol": ["paracetomol", "paracitamol", "paracetemol", "paracetmal", "paracetamal"],
#         "ibuprofen": ["ibuprofin", "ibuprufen", "ibupofen", "ibuprofene"],
#         "aspirin": ["asprin", "aspirine", "asprine", "aspirn"],
#         "amoxicillin": ["amoxycillin", "amoxicilin", "amoxcylin", "amoxicilline"],
#         "metformin": ["metformine", "metformn", "metformim", "metfornin"],
#         "atorvastatin": ["atorvastatine", "atorvastin", "atorvostatin", "atorvasttan"],
#         "omeprazole": ["omeprazol", "omeprazle", "omeprazolle", "omeprazoe"],
#         "cetirizine": ["cetrizine", "cetirizne", "cetirizine", "cetirizin"],
#         "dextromethorphan": ["dextromethorpan", "dextromethorphane", "dextromethrphan", "dextromethorphen"],
#         "salbutamol": ["salbutemol", "salbutamole", "salbutmal", "salbutamal"],
#         "warfarin": ["warfrine", "warfrine", "warfaran", "warfarrin"],
#         "colchicine": ["colchicne", "colchisine", "colchicin", "colchicene"],
#         "prednisone": ["prednisolone", "prednisome", "prednison", "prednisome"],
#         "allopurinol": ["allopurinal", "allopurinole", "allopurinol", "allopurynol"],
#         "isotretinoin": ["isotretinon", "isotretinoine", "isotretinoin", "isotretinion"],
#         "thalidomide": ["thalidomid", "thalidomede", "thalidomide", "thalidomyde"],
#         "digoxin": ["digoxine", "digoxn", "digoxine", "digoxen"],
#         "methotrexate": ["methotrexate", "methotrextae", "methotrexte", "methotrexat"],
        
#         # Common pharmaceutical terms
#         "pharmaceutical": ["pharmaceautical", "pharmacewtical", "pharmaceuticals", "pharmacewtical"],
#         "manufactured": ["manufactered", "manufactred", "manufacturd", "manufatured"],
#         "composition": ["compositon", "composistion", "composiion", "compositin"],
#         "tablets": ["tabletes", "tabletts", "tabletas", "tablett"],
#         "limited": ["limeted", "limitted", "limted", "limitd"],
#         "dosage": ["dossage", "dosoge", "dosgae", "dosage"],
#         "ingredients": ["ingredents", "ingrediants", "ingredints", "ingredientes"],
#         "scientific": ["scientfic", "scientifc", "scientfic", "scietific"],
#         "hydrochloride": ["hydrochlorid", "hydrochloraide", "hydrochloriede", "hydrocloride"],
#         "acetaminophen": ["acetaminophen", "acetaminofin", "acetaminophene", "acetaminophen"],
#         "acetylsalicylic": ["acetylsalicilic", "acetylsaliclyic", "acetylsalicilic", "acetylsalicyclic"]
#     }
    
#     errors = []
#     text_lower = debug_text.lower()
    
#     for correct, variations in medicine_terms.items():
#         found_correct = correct in text_lower
        
#         # Check if incorrect spellings appear
#         for variation in variations:
#             if variation != correct and variation in text_lower:
#                 # Only flag if the correct spelling is NOT present
#                 if not found_correct:
#                     errors.append(f"Spelling error: '{variation}' should be '{correct}'")
#                 break
    
#     return errors

# def detect_impossible_dates(debug_text):
#     """Detect impossible manufacturing and expiry dates with better patterns"""
#     date_patterns = [
#         r'MFG[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'Manufacturing[:\s]*Date[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'Mfg[.\s]*Date[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'EXP[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'Expiry[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'Exp[.\s]*Date[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})',
#         r'Use\s+Before[:\s]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4})'
#     ]
    
#     dates_found = []
#     for pattern in date_patterns:
#         matches = re.findall(pattern, debug_text, re.IGNORECASE)
#         dates_found.extend(matches)
    
#     # Check for impossible dates
#     red_flags = []
#     current_year = datetime.now().year
    
#     for date_str in dates_found:
#         try:
#             # Try to parse the date
#             for fmt in ['%d/%m/%Y', '%d/%m/%y', '%m/%d/%Y', '%m/%d/%y', '%d-%m-%Y', '%d-%m-%y']:
#                 try:
#                     parsed_date = datetime.strptime(date_str, fmt)
                    
#                     # Check if year is in distant past (before 2000 for expiry)
#                     if parsed_date.year < 2000 and "exp" in date_str.lower():
#                         red_flags.append(f"Impossibly old expiry date: {date_str}")
                    
#                     # Check if manufacturing date is in future
#                     if parsed_date > datetime.now() and "mfg" in date_str.lower():
#                         red_flags.append(f"Future manufacturing date: {date_str}")
                    
#                     break
#                 except ValueError:
#                     continue
                    
#         except:
#             # If date parsing fails, check for obvious issues
#             if re.search(r'19[7-9][0-9]', date_str) or re.search(r'/[0-9]{2}$', date_str):
#                 year_part = date_str.split('/')[-1] if '/' in date_str else date_str.split('-')[-1]
#                 if len(year_part) == 2:  # 2-digit year
#                     year = int(year_part)
#                     if year < 24:  # Years like 99, 96, etc.
#                         red_flags.append(f"Impossibly old date: {date_str}")
    
#     return red_flags

# def detect_nonsense_batch_numbers(debug_text):
#     """Detect fake-looking batch numbers with enhanced patterns"""
#     batch_patterns = [
#         r'Batch[:\s]*No[\.\s]*([A-Z0-9/-]{3,})',
#         r'Batch[:\s]*([A-Z0-9/-]{3,})',
#         r'Lot[:\s]*No[\.\s]*([A-Z0-9/-]{3,})',
#         r'B\.\s*No[\.\s]*([A-Z0-9/-]{3,})',
#         r'Batch/No[\.\s]*([A-Z0-9/-]{3,})',
#         r'LOT[:\s]*([A-Z0-9/-]{3,})'
#     ]
    
#     suspicious_batches = []
#     for pattern in batch_patterns:
#         matches = re.findall(pattern, debug_text, re.IGNORECASE)
#         for batch in matches:
#             batch = batch.strip()
#             if len(batch) < 4:
#                 continue
                
#             # Common fake batch number patterns
#             fake_patterns = [
#                 r'^[0-9]{5,}$',      # Just digits (12345, 123456)
#                 r'^[A-Z]{5,}$',      # Just letters (ABCDE, ABCDEF)
#                 r'^XYZ',             # Starts with XYZ
#                 r'TEST',             # Contains TEST
#                 r'FAKE',             # Contains FAKE
#                 r'SAMPLE',           # Contains SAMPLE
#                 r'DEMO',             # Contains DEMO
#                 r'DUMMY',            # Contains DUMMY
#                 r'^[0-9]+$',         # Only numbers
#                 r'^[A-Z]+$',         # Only letters
#                 r'12345',            # Sequential numbers
#                 r'ABCDE',            # Sequential letters
#             ]
            
#             for fake_pattern in fake_patterns:
#                 if re.search(fake_pattern, batch, re.IGNORECASE):
#                     suspicious_batches.append(f"Suspicious batch pattern: {batch}")
#                     break
            
#             # Check for repeated patterns (111, AAA, 123123, etc.)
#             if re.search(r'(\w)\1{2,}', batch):  # Repeated characters 3+ times
#                 suspicious_batches.append(f"Repeated pattern in batch: {batch}")
            
#             # Check for too simple patterns
#             if re.search(r'^[A-Z]{1,2}[0-9]{1,2}$', batch):  # Too short/simple
#                 suspicious_batches.append(f"Oversimplified batch: {batch}")
    
#     return suspicious_batches

# def detect_typos_and_format_errors(debug_text):
#     """Detect various typos and formatting errors with more patterns"""
#     red_flags = []
    
#     # Double units (mgmg, mlml, gmg, mgml, etc.)
#     unit_errors = re.findall(r'\b([0-9]+\s*(mgmg|mlml|gmg|mgml|mgg|ll))\b', debug_text, re.IGNORECASE)
#     for match in unit_errors:
#         red_flags.append(f"Double unit error: '{match[0]}'")
    
#     # Missing spaces between number and unit
#     missing_space_errors = re.findall(r'\b([0-9]+(mg|ml|g|mcg|IU))\b', debug_text, re.IGNORECASE)
#     for match in missing_space_errors:
#         red_flags.append(f"Missing space: '{match[0]}' should be '{match[1]}' with space")
    
#     # Multiple MRP prices (common in fakes)
#     mrp_matches = re.findall(r'M\.?R\.?P\.?\s*₹?\s*[0-9.,]+', debug_text, re.IGNORECASE)
#     if len(mrp_matches) > 1:
#         red_flags.append(f"Multiple MRP prices: {', '.join(mrp_matches)}")
    
#     # Inconsistent dosage formatting
#     dosage_errors = re.findall(r'\b([0-9]+\s*-\s*[0-9]+\s*(mg|ml|g))', debug_text, re.IGNORECASE)
#     for match in dosage_errors:
#         if not re.search(r'[0-9]+\s*-\s*[0-9]+\s*[a-zA-Z]', match[0]):
#             red_flags.append(f"Poorly formatted dosage: '{match[0]}'")
    
#     # Suspicious price patterns (too round numbers)
#     price_matches = re.findall(r'₹?\s*([0-9]+)\.?00\b', debug_text)
#     if len(price_matches) > 2:
#         red_flags.append("Suspicious round number pricing")
    
#     return red_flags

# def detect_packaging_issues(debug_text):
#     """Detect packaging and printing quality issues with more checks"""
#     red_flags = []
    
#     # Check for blurry/smudged text indicators
#     lines = debug_text.split('\n')
    
#     # Look for repeated lines (common in poor OCR/scans of fakes)
#     line_counts = {}
#     for line in lines:
#         clean_line = line.strip()
#         if len(clean_line) > 10:  # Only substantial lines
#             line_counts[clean_line] = line_counts.get(clean_line, 0) + 1
    
#     for line, count in line_counts.items():
#         if count > 2:
#             red_flags.append(f"Repeated text (possible poor printing): '{line[:50]}...'")
    
#     # Check for inconsistent trademark symbols
#     trademark_symbols = re.findall(r'[®™©]', debug_text)
#     if len(set(trademark_symbols)) > 2:
#         red_flags.append("Inconsistent trademark symbols")
    
#     # Check for missing critical regulatory information
#     critical_info = [
#         ('composition', 'composition/ingredients'),
#         ('manufactured', 'manufacturer information'),
#         ('batch', 'batch number'),
#         ('expiry', 'expiry date'),
#         ('mfg', 'manufacturing date'),
#         ('registration', 'registration number')
#     ]
    
#     missing_info = []
#     for term, description in critical_info:
#         if not re.search(r'\b' + term + r'\b', debug_text, re.IGNORECASE):
#             missing_info.append(description)
    
#     if missing_info:
#         red_flags.append(f"Missing critical information: {', '.join(missing_info)}")
    
#     # Check for address format issues
#     if re.search(r'[0-9]{6,}', debug_text):  # Potential fake PIN codes
#         if not re.search(r'[0-9]{6}\s*$', debug_text):  # Proper PIN code format
#             red_flags.append("Suspicious address/number formatting")
    
#     return red_flags

# def enhanced_verify_medicine_authenticity(debug_text, medicine_name):
#     """Enhanced medicine authenticity verification with better risk assessment"""
#     manufacturer = extract_manufacturer(debug_text)
#     batch_number = extract_batch_number(debug_text)
#     expiry_date = extract_expiry_date(debug_text)
#     is_expired = check_expired(expiry_date)
    
#     verification_result = {
#         "is_authentic": True,
#         "risk_score": 0,
#         "red_flags": [],
#         "manufacturer": manufacturer,
#         "batch_number": batch_number,
#         "expiry_date": expiry_date,
#         "confidence_level": "high",
#         "verification_timestamp": datetime.now().isoformat()
#     }
    
#     # Risk Assessment Logic
#     risk_factors = []
    
#     # Factor 1: Manufacturer Verification (40 points max)
#     if manufacturer == "Unknown Manufacturer":
#         risk_factors.append(("Unrecognized manufacturer", 30))
#     elif not any(approved_manuf.upper() in manufacturer.upper() for approved_manuf in AUTHENTICITY_DATABASE["approved_manufacturers"]):
#         risk_factors.append(("Unapproved manufacturer", 20))
#     else:
#         risk_factors.append(("Approved manufacturer", -10))  # Positive factor
    
#     # Factor 2: Batch Number (30 points max)
#     if batch_number == "Not Found":
#         risk_factors.append(("Batch number not found", 25))
#     elif len(batch_number) < 4:
#         risk_factors.append(("Invalid batch number format", 15))
#     elif batch_number.upper() in AUTHENTICITY_DATABASE["recalled_batches"]:
#         recall_info = AUTHENTICITY_DATABASE["recalled_batches"][batch_number.upper()]
#         risk_factors.append((f"Recalled batch: {recall_info['reason']}", 50))
    
#     # Factor 3: Expiry Date (20 points max)
#     if expiry_date == "Not Found":
#         risk_factors.append(("Expiry date not found", 15))
#     elif is_expired:
#         risk_factors.append(("Medicine is expired", 40))
    
#     # Factor 4: Banned Medicine Check (100 points - immediate fail)
#     for banned_med in AUTHENTICITY_DATABASE["banned_medicines"]:
#         if banned_med in debug_text.upper():
#             risk_factors.append((f"Contains banned substance: {banned_med}", 100))
#             break
    
#     # Factor 5: Suspicious Patterns (25 points max)
#     suspicious_terms = [
#         ("FAKE", "Fake product indicator", 80),
#         ("COPY", "Copy product indicator", 60),
#         ("DUPLICATE", "Duplicate product", 60),
#         ("NOT FOR SALE", "Not for sale marking", 40),
#         ("SAMPLE", "Sample product", 30),
#         ("TEST", "Test product", 30),
#     ]
    
#     for term, description, points in suspicious_terms:
#         if term in debug_text.upper():
#             risk_factors.append((f"{description}: {term}", points))
    
#     # Factor 6: Poor Print Quality Indicators
#     quality_issues = [
#         ("BLUR", "Blurry text", 20),
#         ("SMUDG", "Smudged printing", 20),
#         ("FADED", "Faded text", 15),
#         ("MISALIGN", "Misaligned printing", 15),
#     ]
    
#     # Calculate total risk score
#     total_risk = 0
#     for description, points in risk_factors:
#         total_risk += points
#         verification_result["red_flags"].append(f"{description} (+{points} risk)")
    
#     verification_result["risk_score"] = min(total_risk, 100)  # Cap at 100
    
#     # Determine final authenticity and confidence
#     if verification_result["risk_score"] >= 70:
#         verification_result["is_authentic"] = False
#         verification_result["confidence_level"] = "very_low"
#     elif verification_result["risk_score"] >= 40:
#         verification_result["is_authentic"] = False
#         verification_result["confidence_level"] = "low"
#     elif verification_result["risk_score"] >= 20:
#         verification_result["confidence_level"] = "medium"
#     elif verification_result["risk_score"] >= 10:
#         verification_result["confidence_level"] = "high"
#     else:
#         verification_result["confidence_level"] = "very_high"
    
#     # Add recommendation based on risk
#     if verification_result["risk_score"] >= 70:
#         verification_result["recommendation"] = "🚫 DO NOT USE - High risk of counterfeit medicine"
#     elif verification_result["risk_score"] >= 40:
#         verification_result["recommendation"] = "⚠️ SUSPECTED COUNTERFEIT - Verify with pharmacist"
#     elif verification_result["risk_score"] >= 20:
#         verification_result["recommendation"] = "🔍 CAUTION - Some concerns detected, use with care"
#     elif verification_result["risk_score"] >= 10:
#         verification_result["recommendation"] = "✅ LIKELY GENUINE - Minor concerns"
#     else:
#         verification_result["recommendation"] = "✅ GENUINE MEDICINE - No significant concerns"
    
#     return verification_result

# # ------------------------ STRONG PREPROCESSING ------------------------
# def preprocess_image(pil_image):
#     # [YOUR EXISTING PREPROCESSING CODE REMAINS EXACTLY THE SAME]
#     img = np.array(pil_image)

#     # Convert to LAB to correct lighting
#     lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
#     L, A, B = cv2.split(lab)

#     clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8))
#     L = clahe.apply(L)

#     lab = cv2.merge((L, A, B))
#     enhanced = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)

#     gray = cv2.cvtColor(enhanced, cv2.COLOR_BGR2GRAY)

#     # Adaptive threshold removes blister reflections
#     thresh = cv2.adaptiveThreshold(
#         gray, 255,
#         cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
#         cv2.THRESH_BINARY_INV,
#         35, 10
#     )

#     # Slight dilation to fix broken letters
#     kernel = np.ones((2,2), np.uint8)
#     dilated = cv2.dilate(thresh, kernel, iterations=1)

#     return dilated

    

# # ------------------------ FUZZY MATCHING ------------------------
# def fuzzy_find_medicine(text):
#     # [YOUR EXISTING FUZZY MATCHING CODE REMAINS EXACTLY THE SAME]
#     pastext = text.lower()

#     best_match, score, _ = process.extractOne(
#         text, MED_KEYWORDS, scorer=fuzz.partial_ratio
#     )

#     if score > 55:  # forgiving because OCR is messy on blister packs
#         # convert matched word to DB key
#         for key in MEDICINE_DATABASE:
#             if key in best_match:
#                 return key
#         # some fuzzy hits like "warf" -> warfarin
#         if "warf" in best_match:
#             return "warfarin"

#     return None

# # ------------------------ OCR PIPELINE ------------------------
# def extract_text(image_processed, original_pil):
#     # [YOUR EXISTING OCR PIPELINE CODE REMAINS EXACTLY THE SAME]
#     # Try Tesseract
#     t1 = pytesseract.image_to_string(
#         image_processed, lang="eng",
#         config="--psm 6"
#     )

#     # Try EasyOCR
#     t2_list = easy_reader.readtext(np.array(original_pil), detail=0)
#     t2 = " ".join(t2_list)

#     return t1 + " " + t2

# # ------------------------ FLASK APP ------------------------
# app = Flask(__name__)
# CORS(app)

# # ------------------------ EXISTING ROUTE (UNCHANGED) ------------------------
# @app.route("/api/read-text", methods=["POST"])
# def read_text():
#     # [YOUR EXISTING ROUTE CODE REMAINS EXACTLY THE SAME]
#     if "image" not in request.files:
#         return jsonify({"error": "No image uploaded"}), 400

#     try:
#         pil_image = Image.open(request.files["image"].stream)
#         processed = preprocess_image(pil_image)
#         extracted = extract_text(processed, pil_image)
#         med_key = fuzzy_find_medicine(extracted)

#         if med_key:
#             return jsonify({
#                 "success": True,
#                 "medicine": med_key,
#                 "data": MEDICINE_DATABASE[med_key],
#                 "debug_text": extracted
#             })

#         return jsonify({
#             "success": False,
#             "error": "Medicine not recognized",
#             "debug_text": extracted
#         }), 404

#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# # ------------------------ NEW ROUTE FOR AUTHENTICITY VERIFICATION ------------------------
# @app.route("/api/verify-authenticity", methods=["POST"])
# def verify_authenticity():
#     """New endpoint specifically for medicine authenticity verification"""
#     if "image" not in request.files:
#         return jsonify({"error": "No image uploaded"}), 400

#     try:
#         pil_image = Image.open(request.files["image"].stream)
#         processed = preprocess_image(pil_image)
#         extracted = extract_text(processed, pil_image)
#         med_key = fuzzy_find_medicine(extracted)

#         # Perform authenticity verification
#         authenticity_result = enhanced_verify_medicine_authenticity(extracted, med_key)
        
#         response_data = {
#             "success": True,
#             "authenticity_verification": authenticity_result,
#             "debug_text": extracted
#         }
        
#         # Include medicine info if recognized
#         if med_key:
#             response_data["medicine"] = med_key
#             response_data["medicine_info"] = MEDICINE_DATABASE[med_key]
#         else:
#             response_data["medicine"] = "unknown"
#             response_data["medicine_info"] = None

#         return jsonify(response_data)

#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# # ------------------------ NEW ROUTE FOR COMBINED VERIFICATION ------------------------
# @app.route("/api/complete-scan", methods=["POST"])
# def complete_scan():
#     """Combined endpoint that returns both medicine info AND authenticity check"""
#     if "image" not in request.files:
#         return jsonify({"error": "No image uploaded"}), 400

#     try:
#         pil_image = Image.open(request.files["image"].stream)
#         processed = preprocess_image(pil_image)
#         extracted = extract_text(processed, pil_image)
#         med_key = fuzzy_find_medicine(extracted)

#         # Get medicine info (original functionality)
#         medicine_data = None
#         if med_key:
#             medicine_data = MEDICINE_DATABASE[med_key]
        
#         # Get authenticity verification (new functionality)
#         # authenticity_result = enhanced_verify_medicine_authenticity(extracted, med_key)
#         authenticity_result = enhanced_verify_medicine_authenticity(extracted, med_key)

        
#         return jsonify({
#             "success": True,
#             "medicine": med_key,
#             "medicine_info": medicine_data,
#             "authenticity_verification": authenticity_result,
#             "debug_text": extracted
#         })

#     except Exception as e:
#         return jsonify({"error": str(e)}), 500
    


# # ------------------------ QR CODE VERIFICATION ------------------------
# def parse_qr_data(qr_data):
#     """Parse QR code data from medicine strips"""
#     # Common QR code formats in Indian medicines
#     parsed_data = {
#         "raw_data": qr_data,
#         "data_type": "unknown",
#         "manufacturer": "Unknown",
#         "batch_number": "Unknown", 
#         "expiry_date": "Unknown",
#         "medicine_name": "Unknown",
#         "verification_source": "Unknown"
#     }
    
#     # Try to parse different QR code formats
    
#     # Format 1: GS1 DataMatrix format (common in pharmaceuticals)
#     if re.search(r'\(01\)([0-9]{14})', qr_data):
#         parsed_data["data_type"] = "GS1_DataMatrix"
#         # Extract GTIN (01)
#         gtin_match = re.search(r'\(01\)([0-9]{14})', qr_data)
#         if gtin_match:
#             parsed_data["gtin"] = gtin_match.group(1)
        
#         # Extract Batch (10)
#         batch_match = re.search(r'\(10\)([^\(]+)', qr_data)
#         if batch_match:
#             parsed_data["batch_number"] = batch_match.group(1).strip()
        
#         # Extract Expiry (17)
#         expiry_match = re.search(r'\(17\)([0-9]{6})', qr_data)
#         if expiry_match:
#             expiry_str = expiry_match.group(1)
#             # Convert YYMMDD to proper date
#             try:
#                 parsed_data["expiry_date"] = f"{expiry_str[2:4]}/{expiry_str[4:6]}/20{expiry_str[0:2]}"
#             except:
#                 parsed_data["expiry_date"] = expiry_str
    
#     # Format 2: CDSCO/Government format
#     elif re.search(r'cdsco|gov|nic\.in', qr_data, re.IGNORECASE):
#         parsed_data["data_type"] = "CDSCO_Format"
#         parsed_data["verification_source"] = "CDSCO"
        
#         # Extract common patterns
#         batch_match = re.search(r'BATCH[:\s]*([A-Z0-9/-]+)', qr_data, re.IGNORECASE)
#         if batch_match:
#             parsed_data["batch_number"] = batch_match.group(1)
            
#         expiry_match = re.search(r'EXP[:\s]*([0-9/-]+)', qr_data, re.IGNORECASE)
#         if expiry_match:
#             parsed_data["expiry_date"] = expiry_match.group(1)
    
#     # Format 3: Manufacturer specific format
#     elif re.search(r'http', qr_data):
#         parsed_data["data_type"] = "URL_Based"
#         parsed_data["verification_source"] = "Manufacturer_Website"
        
#         # Extract manufacturer from URL
#         for manufacturer in AUTHENTICITY_DATABASE["approved_manufacturers"]:
#             if manufacturer.lower() in qr_data.lower():
#                 parsed_data["manufacturer"] = manufacturer
#                 break
    
#     # Format 4: Simple text format
#     else:
#         parsed_data["data_type"] = "Text_Format"
#         # Try to extract basic information
#         parts = qr_data.split('|')
#         if len(parts) >= 3:
#             parsed_data["medicine_name"] = parts[0]
#             parsed_data["batch_number"] = parts[1]
#             parsed_data["expiry_date"] = parts[2]
    
#     return parsed_data

# def verify_qr_authenticity(qr_data, parsed_data):
#     """Verify medicine authenticity from QR code data"""
#     verification_result = {
#         "is_authentic": True,
#         "risk_score": 0,
#         "red_flags": [],
#         "manufacturer": parsed_data["manufacturer"],
#         "batch_number": parsed_data["batch_number"],
#         "expiry_date": parsed_data["expiry_date"],
#         "confidence_level": "high",
#         "verification_timestamp": datetime.now().isoformat()
#     }
    
#     risk_factors = []
    
#     # Check 1: Valid QR format
#     if parsed_data["data_type"] == "unknown":
#         risk_factors.append(("Unknown QR code format", 20))
    
#     # Check 2: Manufacturer verification
#     if parsed_data["manufacturer"] == "Unknown":
#         risk_factors.append(("Manufacturer not identified from QR", 15))
#     elif not any(approved_manuf.upper() in parsed_data["manufacturer"].upper() for approved_manuf in AUTHENTICITY_DATABASE["approved_manufacturers"]):
#         risk_factors.append(("Unapproved manufacturer in QR", 25))
    
#     # Check 3: Batch number verification
#     if parsed_data["batch_number"] == "Unknown":
#         risk_factors.append(("Batch number not found in QR", 15))
#     elif parsed_data["batch_number"].upper() in AUTHENTICITY_DATABASE["recalled_batches"]:
#         recall_info = AUTHENTICITY_DATABASE["recalled_batches"][parsed_data["batch_number"].upper()]
#         risk_factors.append((f"Recalled batch in QR: {recall_info['reason']}", 60))
    
#     # Check 4: Expiry date
#     if parsed_data["expiry_date"] != "Unknown":
#         if check_expired(parsed_data["expiry_date"]):
#             risk_factors.append(("Medicine expired (from QR data)", 40))
    
#     # Check 5: Suspicious QR patterns
#     suspicious_patterns = [
#         ("TEST", "Test QR code", 50),
#         ("FAKE", "Fake QR code", 80),
#         ("SAMPLE", "Sample QR code", 30),
#         ("DUMMY", "Dummy QR code", 40),
#     ]
    
#     for pattern, description, points in suspicious_patterns:
#         if pattern in qr_data.upper():
#             risk_factors.append((f"{description} detected", points))
    
#     # Calculate risk score
#     total_risk = sum(points for _, points in risk_factors)
#     verification_result["risk_score"] = min(total_risk, 100)
    
#     for description, points in risk_factors:
#         verification_result["red_flags"].append(f"{description} (+{points} risk)")
    
#     # Determine authenticity
#     if verification_result["risk_score"] >= 50:
#         verification_result["is_authentic"] = False
#         verification_result["confidence_level"] = "low"
#     elif verification_result["risk_score"] >= 25:
#         verification_result["confidence_level"] = "medium"
    
#     # Recommendation
#     if verification_result["risk_score"] >= 60:
#         verification_result["recommendation"] = "🚫 HIGH RISK - SUSPECTED COUNTERFEIT"
#     elif verification_result["risk_score"] >= 30:
#         verification_result["recommendation"] = "⚠️ CAUTION - Verify with pharmacist"
#     else:
#         verification_result["recommendation"] = "✅ GENUINE MEDICINE - QR verified"
    
#     return verification_result

# @app.route("/api/verify-qr", methods=["POST"])
# def verify_qr():
#     """Verify medicine using QR code data"""
#     try:
#         data = request.get_json()
#         if not data or 'qr_data' not in data:
#             return jsonify({"success": False, "error": "No QR data provided"}), 400
        
#         qr_data = data['qr_data']
        
#         # Parse QR code data
#         parsed_data = parse_qr_data(qr_data)
        
#         # Verify authenticity
#         authenticity_result = verify_qr_authenticity(qr_data, parsed_data)
        
#         # Try to identify medicine
#         medicine_name = parsed_data.get("medicine_name", "unknown")
#         medicine_info = None
#         if medicine_name != "unknown" and medicine_name in MEDICINE_DATABASE:
#             medicine_info = MEDICINE_DATABASE[medicine_name]
        
#         return jsonify({
#             "success": True,
#             "medicine": medicine_name,
#             "medicine_info": medicine_info,
#             "authenticity_verification": authenticity_result,
#             "qr_data": parsed_data
#         })
        
#     except Exception as e:
#         return jsonify({"success": False, "error": str(e)}), 500

# if __name__ == "__main__":
#     app.run(debug=True, host="0.0.0.0", port=5000)

# # ____________________________________________________________above ***** DEEPSEEK *****



# #__________________________Original____________________________________
# # import os
# # from flask import Flask, request, jsonify
# # from PIL import Image
# # import pytesseract
# # from flask_cors import CORS
# # import cv2
# # import numpy as np
# # import easyocr
# # from rapidfuzz import process, fuzz

# # # ------------------------ TESSERACT CONFIG ------------------------
# # pytesseract.pytesseract.tesseract_cmd = r'D:\SAT-Hack\Tesseract-OCR\tesseract.exe'
# # os.environ['TESSDATA_PREFIX'] = r'D:\SAT-Hack\Tesseract-OCR\tessdata'

# # # EasyOCR Reader
# # easy_reader = easyocr.Reader(["en"], gpu=False)

# # # ------------------------ MEDICINE DATABASE ------------------------

# # # ------------------------ PATIENT-FRIENDLY MEDICINE DATABASE ------------------------

# # # ------------------------ COMPLETE MEDICINE DATABASE ------------------------

# # MEDICINE_DATABASE = {
# #     "paracetamol": {
# #         "scientific_name": "Paracetamol",
# #         "common_brand_names": "Acetaminophen, Tylenol, Panadol, Calpol",
# #         "ingredients": "Paracetamol (Acetaminophen)",
# #         "usage": "Relieves mild to moderate pain like headaches, toothaches, period pain, and reduces fever. Doesn't reduce swelling or inflammation.",
# #         "how_it_works": "Works on the brain to reduce pain and lower fever. Doesn't reduce inflammation like ibuprofen does.",
# #         "monitoring": "No regular blood tests needed. Watch for signs of liver problems if taking high doses regularly.",
# #         "dosage": "Adults: 500-1000mg every 4-6 hours, maximum 4000mg per day. Children: based on weight - follow package instructions carefully.",
# #         "safety": "DON'T exceed maximum dose - can cause serious liver damage. Avoid alcohol. Don't take with other medicines containing paracetamol.",
# #         "food_and_drug_interactions": "Alcohol increases liver damage risk. Some epilepsy medicines may increase liver risk. Safe with most other medicines.",
# #         "side_effects": "Rare at normal doses. Overdose: nausea, vomiting, stomach pain, yellow skin/eyes - go to hospital immediately.",
# #         "reversal_and_emergency": "Overdose needs hospital treatment within 8 hours for best results. Don't wait for symptoms to appear.",
# #         "recommended_for": "People with mild pain, fever, headaches. Safe for pregnant women and children over 3 months old.",
# #         "patient_advice": "Check other medicine labels for hidden paracetamol. Don't use for more than 3 days for fever without seeing doctor."
# #     },
# #     "ibuprofen": {
# #         "scientific_name": "Ibuprofen",
# #         "common_brand_names": "Advil, Motrin, Nurofen",
# #         "ingredients": "Ibuprofen",
# #         "usage": "Reduces pain, fever, and swelling. Good for period cramps, muscle aches, arthritis, toothaches, and headaches.",
# #         "how_it_works": "Reduces substances in the body that cause pain, fever, and inflammation.",
# #         "monitoring": "No regular tests needed for short-term use. Long-term users need blood pressure and kidney function checks.",
# #         "dosage": "Adults: 200-400mg every 4-6 hours, maximum 1200mg per day without prescription. Always take with food.",
# #         "safety": "Don't take if you have stomach ulcers, serious heart problems, or kidney disease. Not recommended in last 3 months of pregnancy.",
# #         "food_and_drug_interactions": "Take with food to prevent stomach upset. Don't take with other painkillers without doctor's advice. May reduce effect of blood pressure medicines.",
# #         "side_effects": "Stomach pain, heartburn, nausea. Serious: black stools, vomiting blood, swelling in feet/hands - stop and see doctor.",
# #         "reversal_and_emergency": "Stop taking if serious side effects occur. No specific antidote - treatment is supportive care.",
# #         "recommended_for": "People with swelling or inflammation like arthritis, sports injuries, period pain. Not for elderly or people with heart/kidney problems.",
# #         "patient_advice": "Always take with food. Don't use for more than 10 days for pain or 3 days for fever without medical advice."
# #     },
# #     "aspirin": {
# #         "scientific_name": "Aspirin (Acetylsalicylic acid)",
# #         "common_brand_names": "Bayer, Ecosprin",
# #         "ingredients": "Acetylsalicylic acid",
# #         "usage": "Relieves pain and fever. Low dose (75-100mg) helps prevent heart attacks and strokes by thinning blood.",
# #         "how_it_works": "Reduces pain and fever at high doses. Low doses prevent blood clots by stopping platelets from sticking together.",
# #         "monitoring": "No regular monitoring for pain relief. Heart patients should have regular check-ups.",
# #         "dosage": "Pain: 300-600mg every 4 hours. Heart protection: 75-100mg once daily. NEVER give to children under 16.",
# #         "safety": "NEVER give to children under 16 - risk of serious brain and liver damage. Stop before surgery. Avoid with stomach ulcers.",
# #         "food_and_drug_interactions": "Avoid alcohol - increases stomach bleeding risk. Don't take with other blood thinners without doctor's advice.",
# #         "side_effects": "Stomach upset, ringing in ears, easy bruising. Serious: black stools, vomiting blood, breathing problems.",
# #         "reversal_and_emergency": "For overdose or severe bleeding, go to hospital. May need blood transfusion in severe cases.",
# #         "recommended_for": "Adults needing pain relief or heart attack prevention. Not for children, pregnant women, or people with bleeding problems.",
# #         "patient_advice": "Stop taking 1 week before surgery or dental work. Watch for stomach problems. Don't use for children's fevers."
# #     },
# #     "amoxicillin": {
# #         "scientific_name": "Amoxicillin",
# #         "common_brand_names": "Amoxil, Moxatag",
# #         "ingredients": "Amoxicillin (a penicillin antibiotic)",
# #         "usage": "Antibiotic for bacterial infections like ear infections, chest infections, throat infections, and urine infections.",
# #         "how_it_works": "Kills bacteria by stopping them from building proper cell walls.",
# #         "monitoring": "No regular blood tests needed. Finish entire course even if you feel better.",
# #         "dosage": "Dose depends on infection type and severity. Usually 250-500mg three times daily. Complete full course as prescribed.",
# #         "safety": "DON'T take if allergic to penicillin. Finish all medicine even if you feel better. May reduce birth control pill effectiveness.",
# #         "food_and_drug_interactions": "Can be taken with or without food. Some medicines may reduce absorption - take 2 hours apart.",
# #         "side_effects": "Diarrhea, nausea, thrush. Serious: rash, swelling, breathing trouble - stop immediately and see doctor.",
# #         "reversal_and_emergency": "No specific antidote. Stop taking if severe allergic reaction occurs and seek emergency care.",
# #         "recommended_for": "People with bacterial infections. Not for viral infections like cold or flu. Good for children with ear infections.",
# #         "patient_advice": "Finish all medicine to prevent antibiotic resistance. Use additional contraception if on birth control pills. Report any rash immediately."
# #     },
# #     "metformin": {
# #         "scientific_name": "Metformin",
# #         "common_brand_names": "Glucophage, Fortamet, Glumetza",
# #         "ingredients": "Metformin Hydrochloride",
# #         "usage": "Diabetes medicine that lowers blood sugar. Helps your body use insulin better. May help with weight loss.",
# #         "how_it_works": "Reduces sugar production in liver and helps your body use insulin more effectively.",
# #         "monitoring": "Regular blood sugar checks. Kidney function tests yearly. Vitamin B12 levels if taking long-term.",
# #         "dosage": "Usually starts with 500mg once or twice daily. Maximum 2000-2500mg per day. Take with meals.",
# #         "safety": "Don't take if severe kidney problems. Stop before CT scans with contrast dye. Watch for extreme tiredness or muscle pain.",
# #         "food_and_drug_interactions": "Take with food to reduce stomach upset. Some blood pressure and heart medicines may need dose adjustment.",
# #         "side_effects": "Stomach upset, diarrhea, metallic taste (usually improves). Serious: extreme tiredness, dizziness, muscle pain.",
# #         "reversal_and_emergency": "No specific antidote. For severe side effects, stop taking and contact doctor. Hospital care for lactic acidosis.",
# #         "recommended_for": "Type 2 diabetes patients, especially overweight people. Also used for PCOS. Not for type 1 diabetes alone.",
# #         "patient_advice": "Take with food. Don't skip meals. Carry glucose tablets for low sugar symptoms. Get yearly kidney tests."
# #     },
# #     "atorvastatin": {
# #         "scientific_name": "Atorvastatin",
# #         "common_brand_names": "Lipitor, Torvast",
# #         "ingredients": "Atorvastatin",
# #         "usage": "Cholesterol medicine that lowers bad cholesterol and reduces risk of heart attacks and strokes.",
# #         "how_it_works": "Blocks liver enzyme that makes cholesterol. Helps remove bad cholesterol from blood.",
# #         "monitoring": "Liver blood tests before starting and as needed. Cholesterol levels checked regularly.",
# #         "dosage": "Usually 10-80mg once daily. Take in evening for best effect. Don't crush or chew tablets.",
# #         "safety": "Get liver tests before starting. Don't take if pregnant. Report muscle pains immediately. Avoid large amounts of grapefruit juice.",
# #         "food_and_drug_interactions": "Avoid grapefruit juice. Some antibiotics and antifungal medicines may interact. Tell doctor all medicines you're taking.",
# #         "side_effects": "Muscle aches, joint pain, headache. Serious: severe muscle pain, weakness, brown urine - stop immediately.",
# #         "reversal_and_emergency": "Stop taking if severe muscle symptoms occur. No specific antidote - supportive care in hospital.",
# #         "recommended_for": "People with high cholesterol, heart disease, or diabetes with other risk factors. Not for pregnant women.",
# #         "patient_advice": "Take in evening. Report any muscle pain or weakness. Continue healthy diet and exercise. Don't stop without doctor's advice."
# #     },
# #     "omeprazole": {
# #         "scientific_name": "Omeprazole",
# #         "common_brand_names": "Prilosec, Losec, Omez",
# #         "ingredients": "Omeprazole",
# #         "usage": "Reduces stomach acid for heartburn, acid reflux, and stomach ulcers. Helps heal damage from stomach acid.",
# #         "how_it_works": "Blocks stomach acid production by targeting acid pumps in stomach lining.",
# #         "monitoring": "No regular tests for short-term use. Long-term users may need magnesium and vitamin B12 checks.",
# #         "dosage": "Usually 20-40mg once daily before breakfast. Don't crush or chew capsules.",
# #         "safety": "Don't use long-term without doctor's advice. Can weaken bones over time. May need vitamin supplements with long use.",
# #         "food_and_drug_interactions": "Take before meals. May affect absorption of some medicines - take other medicines 2 hours apart.",
# #         "side_effects": "Headache, diarrhea, stomach pain. Long-term: increased infection risk, bone fractures, nutrient deficiencies.",
# #         "reversal_and_emergency": "No specific antidote. Stop taking if severe side effects occur.",
# #         "recommended_for": "People with frequent heartburn, acid reflux, stomach ulcers. Good for those who need stomach protection from other medicines.",
# #         "patient_advice": "Take 30-60 minutes before breakfast. Don't use for immediate relief - takes 1-4 days to work fully. See doctor if symptoms continue."
# #     },
# #     "cetirizine": {
# #         "scientific_name": "Cetirizine",
# #         "common_brand_names": "Zyrtec, Zyncet, Cetzine",
# #         "ingredients": "Cetirizine Hydrochloride",
# #         "usage": "Allergy medicine for hay fever, hives, itching, and runny nose. Doesn't make you as sleepy as older allergy medicines.",
# #         "how_it_works": "Blocks histamine, the substance that causes allergy symptoms like itching, sneezing, and runny nose.",
# #         "monitoring": "No regular monitoring needed. Adjust dose if you have kidney problems.",
# #         "dosage": "Adults and children 6+: 10mg once daily. Children 2-5 years: 2.5-5mg daily. Take with or without food.",
# #         "safety": "May cause drowsiness in some people - be careful driving. Safe for children over 2 years. Adjust dose if kidney problems.",
# #         "food_and_drug_interactions": "Can be taken with or without food. Avoid alcohol. Some sedatives may increase drowsiness.",
# #         "side_effects": "Sleepiness, tiredness, dry mouth, headache. Some children may become hyperactive.",
# #         "reversal_and_emergency": "No specific antidote. Stop taking if severe side effects occur.",
# #         "recommended_for": "People with allergies, hay fever, hives. Good for those who need to stay alert. Safe for children with allergies.",
# #         "patient_advice": "Take in evening if it makes you sleepy. Good for seasonal allergies. Works within 1 hour, lasts 24 hours."
# #     },
# #     "dextromethorphan": {
# #         "scientific_name": "Dextromethorphan (Cough Suppressant)",
# #         "common_brand_names": "Robitussin, Delsym, NyQuil (as an ingredient)",
# #         "ingredients": "Dextromethorphan Hydrobromide",
# #         "usage": "Stops dry, tickly coughs. Works on the brain's cough center. Doesn't help with chesty coughs with phlegm.",
# #         "how_it_works": "Acts on the brain to reduce the cough reflex. Doesn't numb the throat like some cough medicines.",
# #         "monitoring": "No regular monitoring needed. Don't use for more than 7 days.",
# #         "dosage": "Adults: 10-20mg every 4 hours, maximum 120mg daily. Children: follow package instructions based on age.",
# #         "safety": "Don't take with certain antidepressants. Can be dangerous if taken in large amounts. Not for productive coughs with mucus.",
# #         "food_and_drug_interactions": "Avoid with MAOI antidepressants. Some antidepressants may increase side effects.",
# #         "side_effects": "Drowsiness, dizziness, stomach upset. High doses can cause confusion and hallucinations.",
# #         "reversal_and_emergency": "No specific antidote. For overdose, go to hospital for supportive care.",
# #         "recommended_for": "People with dry, annoying coughs from colds or flu. Good for night-time coughs. Not for smokers' cough or chest infections.",
# #         "patient_advice": "Don't use for chesty coughs with phlegm. Stop if cough persists beyond 7 days. Avoid driving if drowsy."
# #     },
# #     "salbutamol": {
# #         "scientific_name": "Salbutamol (Albuterol)",
# #         "common_brand_names": "Ventolin, ProAir, Asthalin (Inhaler)",
# #         "ingredients": "Salbutamol",
# #         "usage": "Quick-relief inhaler for asthma attacks. Opens up breathing tubes in minutes. Use when you feel breathless or wheezy.",
# #         "how_it_works": "Relaxes muscles around airways, quickly opening them up for easier breathing.",
# #         "monitoring": "No regular blood tests. Keep asthma diary. See doctor if using more than 2 times weekly.",
# #         "dosage": "1-2 puffs every 4-6 hours as needed. Don't exceed 8 puffs in 24 hours without doctor's advice.",
# #         "safety": "Using too often means your asthma isn't controlled - see doctor. Shake well before use. Rinse mouth after to prevent thrush.",
# #         "food_and_drug_interactions": "Some heart medicines may increase side effects. Tell doctor about all medicines you're taking.",
# #         "side_effects": "Shaky hands, fast heartbeat, headache. These usually go away quickly. Rarely can cause worse breathing problems.",
# #         "reversal_and_emergency": "No specific antidote. For severe breathing problems, seek emergency care.",
# #         "recommended_for": "Asthma patients for quick relief, people with exercise-induced asthma. Not for daily control - need preventer inhaler for that.",
# #         "patient_advice": "Carry inhaler at all times. Rinse mouth after use. See doctor if using more than twice a week. Have a written asthma action plan."
# #     },
# #     "warfarin": {
# #         "scientific_name": "Warfarin",
# #         "common_brand_names": "Coumadin, Jantoven, Warf-5",
# #         "ingredients": "Warfarin sodium (a vitamin K antagonist)",
# #         "usage": "An oral anticoagulant (blood thinner) used to prevent and treat blood clots that can cause strokes, heart attacks, deep vein thrombosis (DVT) and pulmonary embolism (PE).",
# #         "how_it_works": "Blocks vitamin K–dependent clotting factors so your blood clots more slowly. Dose is adjusted using a blood test called INR.",
# #         "monitoring": "Regular blood tests (INR) are essential. Usual target INR is 2.0–3.0 for many conditions; some conditions (certain mechanical heart valves) need higher targets (about 2.5–3.5). Testing is more frequent when starting or after changes to medicines or diet.",
# #         "dosage": "Individualized — your doctor will set the dose based on INR results. Do not change dose without talking to your clinician.",
# #         "safety": "CAN CAUSE SERIOUS BLEEDING if not managed correctly. Always: (1) keep INR tests, (2) tell every healthcare professional and dentist you take warfarin, (3) check with your doctor/pharmacist before starting or stopping any medicine, supplement or herbal remedy, and (4) be consistent with foods high in vitamin K (see food notes). Not recommended in pregnancy because it can cause birth defects; discuss alternatives with your specialist. Generally considered compatible with breastfeeding under medical advice.",
# #         "food_and_drug_interactions": "Many medicines and some foods/supplements affect INR. Examples: certain antibiotics, some antifungals, many heart medicines, NSAIDs (increase bleeding risk). Foods high in vitamin K (leafy greens like spinach, kale, broccoli) can lower warfarin effect if intake changes suddenly — it's safer to keep vitamin K intake consistent rather than avoid it completely. Avoid large/unplanned use of supplements (e.g., St John's wort, high-dose fish oil, cranberry) without checking.",
# #         "side_effects": "Common: easy bruising, small cuts that bleed longer, nosebleeds. Serious (seek emergency care): heavy bleeding, vomiting blood, coughing blood, black or red stools, sudden severe headache, fainting, or weakness.",
# #         "reversal_and_emergency": "If major bleeding occurs or emergency surgery is needed, warfarin can be reversed with **vitamin K** (oral or IV) and, for life-threatening bleeding, **prothrombin complex concentrate (PCC)** in hospital. For severe bleeding or suspected overdose go to the nearest emergency department immediately.",
# #         "recommended_for": "People with atrial fibrillation (to reduce stroke risk), mechanical heart valves, previous blood clots (DVT/PE), or other conditions where long-term anticoagulation is needed. Not for people who cannot have regular blood tests or who are pregnant (unless under specialist care).",
# #         "patient_advice": "Carry an anticoagulation card/ID; keep INR appointments; avoid unnecessary aspirin/NSAIDs; report falls or injuries; contact your doctor if you start/stop any other medicines; in case of heavy bleeding call emergency services."
# #     },
# #     "colchicine": {
# #         "scientific_name": "Colchicine",
# #         "common_brand_names": "Colcrys, Mitigare",
# #         "ingredients": "Colchicine",
# #         "usage": "For sudden gout attacks - reduces pain and swelling in joints. Also used for some rare inherited conditions.",
# #         "how_it_works": "Reduces inflammation by stopping white blood cells from moving to the affected joint.",
# #         "monitoring": "Regular blood tests if used long-term. Kidney and liver function monitoring.",
# #         "dosage": "For gout: 1.2mg initially, then 0.6mg one hour later. Maximum 1.8mg in one day. Don't repeat for 3 days.",
# #         "safety": "VERY dangerous in overdose. Don't take with some antibiotics and heart medicines. Reduce dose if you have kidney problems.",
# #         "food_and_drug_interactions": "Many serious interactions with antibiotics, cholesterol medicines, and heart medicines. Grapefruit juice may increase side effects.",
# #         "side_effects": "Diarrhea, nausea, stomach pain (common). Stop if severe. Muscle weakness with long-term use.",
# #         "reversal_and_emergency": "No specific antidote. For overdose, go to hospital immediately. May need stomach pumping and supportive care.",
# #         "recommended_for": "People having gout attacks. Not for preventing gout - other medicines for that. Elderly need lower doses.",
# #         "patient_advice": "Stop at first sign of diarrhea. Don't use for more than one gout attack at a time. Keep out of reach of children - can be fatal in overdose."
# #     },
# #     "prednisone": {
# #         "scientific_name": "Prednisone",
# #         "common_brand_names": "Deltasone, Rayos",
# #         "ingredients": "Prednisone (a corticosteroid)",
# #         "usage": "Strong medicine for severe allergies, asthma attacks, arthritis, skin problems, and autoimmune diseases.",
# #         "how_it_works": "Reduces inflammation and suppresses the immune system by mimicking natural stress hormones.",
# #         "monitoring": "Blood sugar, blood pressure, weight regularly. Bone density tests if used long-term.",
# #         "dosage": "Varies widely by condition. Always follow doctor's instructions exactly. Never stop suddenly if taken for more than 2 weeks.",
# #         "safety": "Don't stop suddenly if taken for more than 2 weeks - must reduce slowly. Increases infection risk. Monitor blood sugar and blood pressure.",
# #         "food_and_drug_interactions": "Take with food. Many drug interactions - tell doctor all medicines you take. May reduce effect of some vaccines.",
# #         "side_effects": "Increased appetite, weight gain, mood changes, trouble sleeping. Long-term: thin bones, easy bruising, moon face.",
# #         "reversal_and_emergency": "No specific antidote. For overdose, contact doctor. Never stop suddenly - can cause adrenal crisis.",
# #         "recommended_for": "Serious inflammatory conditions, severe asthma, autoimmune diseases. Use shortest time possible. Not for mild conditions.",
# #         "patient_advice": "Take with food. Never stop suddenly. Carry steroid card. Report any signs of infection. Get regular check-ups."
# #     },
# #     "allopurinol": {
# #         "scientific_name": "Allopurinol",
# #         "common_brand_names": "Zyloprim, Aloprim",
# #         "ingredients": "Allopurinol",
# #         "usage": "Prevents gout attacks by lowering uric acid in blood. Doesn't help during an attack - takes months to work.",
# #         "how_it_works": "Blocks production of uric acid in the body by inhibiting an enzyme called xanthine oxidase.",
# #         "monitoring": "Uric acid levels regularly. Liver and kidney function tests. Complete blood count.",
# #         "dosage": "Usually starts with 100mg daily, increasing slowly. Maximum 800mg daily. Take after meals.",
# #         "safety": "Start with low dose to avoid gout attacks. Stop immediately if rash appears - can be serious. Get blood tests regularly.",
# #         "food_and_drug_interactions": "Take after food. Some antibiotics (amoxicillin, ampicillin) increase rash risk. Blood thinners may need dose adjustment.",
# #         "side_effects": "Skin rash (stop medicine), nausea, headache. Serious but rare: severe skin reactions, liver problems.",
# #         "reversal_and_emergency": "No specific antidote. Stop immediately if rash develops and see doctor urgently.",
# #         "recommended_for": "People with frequent gout attacks, kidney stones from uric acid. Not for people with only slightly high uric acid without symptoms.",
# #         "patient_advice": "Drink plenty of water. Don't stop during gout attacks - it's for prevention. Report any rash immediately - can be life-threatening."
# #     },
# #     "isotretinoin": {
# #         "scientific_name": "Isotretinoin",
# #         "common_brand_names": "Accutane, Claravis, Amnesteem, Isotroin",
# #         "ingredients": "Isotretinoin (a derivative of Vitamin A)",
# #         "usage": "Very strong acne medicine for severe acne that doesn't respond to other treatments. Works by drying up oil glands.",
# #         "how_it_works": "Shrinks oil glands in skin, reduces oil production, and has anti-inflammatory effects.",
# #         "monitoring": "Monthly pregnancy tests for women. Regular blood tests for liver function and cholesterol.",
# #         "dosage": "Based on weight, usually 0.5-1mg per kg daily. Course typically 4-6 months. Take with food.",
# #         "safety": "CAUSES SEVERE BIRTH DEFECTS. Women must use two birth control methods. Monthly pregnancy tests required. Can cause depression and suicidal thoughts.",
# #         "food_and_drug_interactions": "Take with high-fat food for better absorption. Avoid vitamin A supplements. Don't take with tetracycline antibiotics.",
# #         "side_effects": "Very dry skin and lips, nosebleeds, joint pains. Blood tests needed for liver and cholesterol. Avoid vitamin A supplements.",
# #         "reversal_and_emergency": "No specific antidote. Stop taking if severe side effects occur. Psychological support if mood changes.",
# #         "recommended_for": "Severe cystic acne that scars. Not for mild acne. Only for responsible patients who follow safety rules strictly.",
# #         "patient_advice": "Use two forms of birth control. Monthly doctor visits required. Use lip balm and moisturizer. Don't donate blood. Report mood changes immediately."
# #     },
# #     "thalidomide": {
# #         "scientific_name": "Thalidomide",
# #         "common_brand_names": "Thalomid",
# #         "ingredients": "Thalidomide",
# #         "usage": "Special medicine for bone marrow cancer and serious skin condition in leprosy. Very tightly controlled.",
# #         "how_it_works": "Has multiple effects including anti-inflammatory and anti-angiogenic (stops blood vessel growth) properties.",
# #         "monitoring": "Weekly then monthly pregnancy tests. Regular nerve function tests. Blood counts monitoring.",
# #         "dosage": "Varies by condition. Always follow specialist's instructions exactly. Never share this medicine.",
# #         "safety": "CAUSES SEVERE BIRTH DEFECTS - one dose can harm baby. Strict pregnancy prevention program required. Blood clot risk - may need blood thinners.",
# #         "food_and_drug_interactions": "Many interactions. Other sedatives may increase drowsiness. Special precautions with other medicines.",
# #         "side_effects": "Sleepiness, dizziness, nerve damage (tingling in hands/feet), rash, constipation. Regular nerve tests needed.",
# #         "reversal_and_emergency": "No specific antidote. Stop taking if severe side effects occur. Supportive care for overdose.",
# #         "recommended_for": "Multiple myeloma cancer patients, serious leprosy complications. Not for women who could become pregnant. Highly restricted use.",
# #         "patient_advice": "Never share this medicine. Use strict birth control. Take at bedtime. Report any tingling or numbness. Don't drive if drowsy."
# #     },
# #     "digoxin": {
# #         "scientific_name": "Digoxin",
# #         "common_brand_names": "Lanoxin, Digitek",
# #         "ingredients": "Digoxin",
# #         "usage": "Heart medicine for weak heart and irregular heartbeat. Makes heart beat stronger and more regularly.",
# #         "how_it_works": "Increases heart contraction strength and slows electrical conduction in the heart.",
# #         "monitoring": "Regular blood level tests (0.5-2.0 ng/mL). Potassium levels. ECG monitoring.",
# #         "dosage": "Very individual - must be precisely measured. Never change dose without doctor's advice.",
# #         "safety": "Dose must be exactly right - too much is poisonous. Regular blood tests needed. Many medicines interact. Low potassium increases risk.",
# #         "food_and_drug_interactions": "Many serious interactions with diuretics, heart medicines, antibiotics. Herbal medicines like St John's wort reduce effectiveness.",
# #         "side_effects": "Nausea, vomiting, dizziness, blurred or yellow vision. Serious: very slow or irregular heartbeat - go to hospital.",
# #         "reversal_and_emergency": "Specific antidote available (Digibind) for severe poisoning. Go to hospital immediately for overdose symptoms.",
# #         "recommended_for": "People with heart failure and irregular heartbeat when other medicines don't work well. Not first choice treatment.",
# #         "patient_advice": "Never miss blood tests. Know symptoms of toxicity. Report any vision changes. Keep potassium levels stable. Don't use herbal remedies."
# #     },
# #     "methotrexate": {
# #         "scientific_name": "Methotrexate",
# #         "common_brand_names": "Trexall, Rheumatrex",
# #         "ingredients": "Methotrexate",
# #         "usage": "Low dose for arthritis and psoriasis. High dose for cancer. Works by slowing down overactive immune system.",
# #         "how_it_works": "Interferes with cell growth by blocking folic acid, which slows down rapidly dividing cells.",
# #         "monitoring": "Weekly then monthly blood tests. Liver and kidney function regularly. Chest X-rays if respiratory symptoms.",
# #         "dosage": "Arthritis: usually once weekly. Cancer: higher doses with rescue therapy. NEVER take daily for arthritis.",
# #         "safety": "Must take folic acid to reduce side effects. Regular blood tests essential. No alcohol. Not safe in pregnancy. Stop if fever or sore throat.",
# #         "food_and_drug_interactions": "Take folic acid as directed. Many interactions with NSAIDs, antibiotics. Live vaccines dangerous.",
# #         "side_effects": "Nausea, mouth ulcers, hair thinning. Serious: low blood counts, liver damage, lung problems. Increased infection risk.",
# #         "reversal_and_emergency": "Specific antidote (leucovorin) for overdose. Go to hospital if fever, infection, or unusual bleeding.",
# #         "recommended_for": "Severe rheumatoid arthritis, psoriasis, certain cancers. Not for people who can't do regular monitoring or drink alcohol.",
# #         "patient_advice": "Take ONCE WEEKLY only. Mark calendar. Take folic acid. No alcohol. Report fever or sore throat immediately. Regular blood tests essential."
# #     }
# # }

# # # ✅ keywords list for fuzzy matching
# # MED_KEYWORDS = [
# #     "paracetamol", "acetaminophen", "tylenol", "panadol",
# #     "ibuprofen", "advil", "motrin",
# #     "aspirin", "ecosprin",
# #     "amoxicillin",
# #     "metformin",
# #     "atorvastatin",
# #     "omeprazole", "omez",
# #     "cetirizine", "zyrtec",
# #     "salbutamol", "ventolin",
# #     "dextromethorphan",
# #     "warfarin", "warf", "warf-5", "coumadin", "warfarin sodium",
# #     "colchicine",
# #     "prednisone",
# #     "allopurinol",
# #     "isotretinoin",
# #     "thalidomide",
# #     "digoxin",
# #     "methotrexate"
# # ]

# # # ------------------------ STRONG PREPROCESSING ------------------------
# # def preprocess_image(pil_image):
# #     img = np.array(pil_image)

# #     # Convert to LAB to correct lighting
# #     lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
# #     L, A, B = cv2.split(lab)

# #     clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8))
# #     L = clahe.apply(L)

# #     lab = cv2.merge((L, A, B))
# #     enhanced = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)

# #     gray = cv2.cvtColor(enhanced, cv2.COLOR_BGR2GRAY)

# #     # Adaptive threshold removes blister reflections
# #     thresh = cv2.adaptiveThreshold(
# #         gray, 255,
# #         cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
# #         cv2.THRESH_BINARY_INV,
# #         35, 10
# #     )

# #     # Slight dilation to fix broken letters
# #     kernel = np.ones((2,2), np.uint8)
# #     dilated = cv2.dilate(thresh, kernel, iterations=1)

# #     return dilated


# # # ------------------------ FUZZY MATCHING ------------------------
# # def fuzzy_find_medicine(text):
# #     text = text.lower()

# #     best_match, score, _ = process.extractOne(
# #         text, MED_KEYWORDS, scorer=fuzz.partial_ratio
# #     )

# #     if score > 55:  # forgiving because OCR is messy on blister packs
# #         # convert matched word to DB key
# #         for key in MEDICINE_DATABASE:
# #             if key in best_match:
# #                 return key
# #         # some fuzzy hits like "warf" -> warfarin
# #         if "warf" in best_match:
# #             return "warfarin"

# #     return None


# # # ------------------------ OCR PIPELINE ------------------------
# # def extract_text(image_processed, original_pil):

# #     # Try Tesseract
# #     t1 = pytesseract.image_to_string(
# #         image_processed, lang="eng",
# #         config="--psm 6"
# #     )

# #     # Try EasyOCR
# #     t2_list = easy_reader.readtext(np.array(original_pil), detail=0)
# #     t2 = " ".join(t2_list)

# #     return t1 + " " + t2


# # # ------------------------ FLASK APP ------------------------
# # app = Flask(__name__)
# # CORS(app)


# # @app.route("/api/read-text", methods=["POST"])
# # def read_text():

# #     if "image" not in request.files:
# #         return jsonify({"error": "No image uploaded"}), 400

# #     try:
# #         pil_image = Image.open(request.files["image"].stream)
# #         processed = preprocess_image(pil_image)

# #         # Extract combined OCR text
# #         extracted = extract_text(processed, pil_image)

# #         # Fuzzy match medicine
# #         med_key = fuzzy_find_medicine(extracted)

# #         if med_key:
# #             return jsonify({
# #                 "success": True,
# #                 "medicine": med_key,
# #                 "data": MEDICINE_DATABASE[med_key],
# #                 "debug_text": extracted
# #             })

# #         return jsonify({
# #             "success": False,
# #             "error": "Medicine not recognized",
# #             "debug_text": extracted
# #         }), 404

# #     except Exception as e:
# #         return jsonify({"error": str(e)}), 500


# # if __name__ == "__main__":
# #     app.run(debug=True, host="0.0.0.0", port=5000)




















# #____________________________________+_+_+_+_+___+_+_+_+_+_+_+_+_+_+_+_+_+_+_+_+_+_+_+__+_+_+_+_+_+_+_+_+_+_+_+_+_+_+_+_+
# # _______________________________________________________________________


# # # ------------------------ TESSERACT CONFIG ------------------------
# # pytesseract.pytesseract.tesseract_cmd = r'D:\SAT-Hack\Tesseract-OCR\tesseract.exe'
# # os.environ['TESSDATA_PREFIX'] = r'D:\SAT-Hack\Tesseract-OCR\tessdata'

# # # EasyOCR Reader
# # easy_reader = easyocr.Reader(["en"], gpu=False)

# # # ------------------------ MEDICINE DATABASE ------------------------

# # MEDICINE_DATABASE = {
# #     # ... (Your full database of 18 medicines is unchanged) ...
# #     "paracetamol": {
# #         "scientific_name": "Paracetamol",
# #         "common_brand_names": "Acetaminophen, Tylenol, Panadol, Calpol",
# #         "ingredients": "Paracetamol (Acetaminophen)",
# #         "usage": "Used to treat mild to moderate pain (like headaches, toothaches, or muscle pain) and to reduce fever.",
# #         "safety": "Generally safe when used as directed. Do not take more than 4,000mg in 24 hours (for adults). Overdose can cause severe liver damage.",
# #         "side_effects": "Side effects are rare but can include allergic reactions (like a skin rash) or liver/kidney damage if you take too much."
# #     },
# #     "ibuprofen": {
# #         "scientific_name": "Ibuprofen",
# #         "common_brand_names": "Advil, Motrin, Nurofen",
# #         "ingredients": "Ibuprofen",
# #         "usage": "Used to relieve pain, fever, and inflammation. Good for menstrual pain, arthritis, and migraines.",
# #         "safety": "Take with food or milk to prevent stomach upset. Do not take if you have a history of stomach ulcers or heart disease.",
# #         "side_effects": "Common side effects include indigestion, heartburn, nausea, and dizziness."
# #     },
# #     "aspirin": {
# #         "scientific_name": "Aspirin (Acetylsalicylic acid)",
# #         "common_brand_names": "Bayer, Ecosprin",
# #         "ingredients": "Acetylsalicylic acid",
# #         "usage": "Used to relieve mild to moderate pain (like headaches, arthritis, or menstrual cramps), reduce fever, and lower inflammation.",
# #         "safety": "Do not give to children or teenagers with fever, flu, or chickenpox symptoms due to the risk of Reye's syndrome. Take with food to prevent stomach upset. Avoid if you have stomach ulcers, bleeding disorders, or asthma. Avoid drinking alcohol.",
# #         "side_effects": "Common side effects include upset stomach, heartburn, or indigestion. Can cause bleeding more easily. Serious side effects can include stomach bleeding, ulcers, or severe allergic reactions."
# #     },
# #     "amoxicillin": {
# #         "scientific_name": "Amoxicillin",
# #         "common_brand_names": "Amoxil, Moxatag",
# #         "ingredients": "Amoxicillin (a penicillin antibiotic)",
# #         "usage": "Used to treat a wide variety of bacterial infections, such as chest infections, dental abscesses, and urinary tract infections (UTIs).",
# #         "safety": "Do not take if you are allergic to penicillin. Finish the entire course of medicine, even if you feel better. Can be taken with or without food.",
# #         "side_effects": "Common side effects include nausea, diarrhea, and skin rash. Seek help immediately for signs of a severe allergic reaction (swelling of face/throat, difficulty breathing)."
# #     },
# #     "metformin": {
# #         "scientific_name": "Metformin",
# #         "common_brand_names": "Glucophage, Fortamet, Glumetza",
# #         "ingredients": "Metformin Hydrochloride",
# #         "usage": "Used to treat type 2 diabetes by helping to control blood sugar levels.",
# #         "safety": "Take with a meal to reduce stomach upset. Do not take if you have severe kidney problems or diabetic ketoacidosis. A rare but serious side effect is lactic acidosis; seek help for muscle pain, trouble breathing, or severe drowsiness.",
# #         "side_effects": "Very common side effects include diarrhea, nausea, vomiting, and stomach ache. These often improve after the first few weeks."
# #     },
# #     "atorvastatin": {
# #         "scientific_name": "Atorvastatin",
# #         "common_brand_names": "Lipitor, Torvast",
# #         "ingredients": "Atorvastatin",
# #         "usage": "Used to lower 'bad' cholesterol (LDL) and fats (triglycerides) in the blood, and raise 'good' cholesterol (HDL). Helps prevent heart attacks and strokes.",
# #         "safety": "Do not take if you are pregnant, breastfeeding, or have liver disease. Avoid large amounts of grapefruit juice.",
# #         "side_effects": "Common side effects include joint pain, diarrhea, and cold-like symptoms (stuffy nose, sore throat). A rare but serious side effect is muscle breakdown (rhabdomyolysis); report unexplained muscle pain or weakness immediately."
# #     },
# #     "omeprazole": {
# #         "scientific_name": "Omeprazole",
# #         "common_brand_names": "Prilosec, Losec, Omez",
# #         "ingredients": "Omeprazole",
# #         "usage": "Used to treat acid reflux (GERD), stomach ulcers, and other conditions caused by excess stomach acid.",
# #         "safety": "Long-term use (over a year) may increase the risk of bone fractures and low magnesium levels. Take before a meal, usually in the morning.",
# #         "side_effects": "Common side effects include headache, stomach pain, nausea, diarrhea, and gas."
# #     },
# #     "cetirizine": {
# #         "scientific_name": "Cetirizine",
# #         "common_brand_names": "Zyrtec, Zyncet, Cetzine",
# #         "ingredients": "Cetirizine Hydrochloride",
# #         "usage": "An antihistamine used to relieve allergy symptoms such as watery eyes, runny nose, sneezing, and itching/hives.",
# #         "safety": "It is a 'non-drowsy' antihistamine but can still cause sleepiness in some people. Do not drive until you know how it affects you. Avoid drinking alcohol.",
# #         "side_effects": "The most common side effect is drowsiness or feeling tired. Other effects include dry mouth, headache, and dizziness."
# #     },
# #     "dextromethorphan": {
# #         "scientific_name": "Dextromethorphan (Cough Suppressant)",
# #         "common_brand_names": "Robitussin, Delsym, NyQuil (as an ingredient)",
# #         "ingredients": "Dextromethorphan Hydrobromide",
# #         "usage": "A cough suppressant used to temporarily relieve a dry cough (a cough with no mucus). It works by reducing the cough reflex in the brain.",
# #         "safety": "Use a proper measuring cup, not a kitchen spoon. Do not use if you have a cough with a lot of mucus. Can be addictive if misused in large doses.",
# #         "side_effects": "Common side effects include dizziness, nausea, nervousness, and upset stomach. Can cause sleepiness."
# #     },
# #     "salbutamol": {
# #         "scientific_name": "Salbutamol (Albuterol)",
# #         "common_brand_names": "Ventolin, ProAir, Asthalin (Inhaler)",
# #         "ingredients": "Salbutamol",
# #         "usage": "A bronchodilator used to relieve symptoms of asthma and COPD, such as coughing, wheezing, and shortness of breath. It is often used in 'reliever' inhalers.",
# #         "safety": "This is for relieving symptoms, not curing the condition. Tell your doctor if you have heart problems, high blood pressure, or an overactive thyroid.",
# #         "side_effects": "Common side effects include feeling shaky (tremors), headache, and a pounding heartbeat (palpitations). These effects usually pass after a short time."
# #     },
# #     "warfarin": {
# #         "scientific_name": "Warfarin",
# #         "common_brand_names": "Coumadin, Jantoven, Warf-5",
# #         "ingredients": "Warfarin Sodium",
# #         "usage": "A blood thinner (anticoagulant) used to prevent blood clots, which can cause a heart attack, stroke, or clots in the legs/lungs.",
# #         "safety": "**HIGH RISK OF BLEEDING**. You must get regular blood tests (INR) to ensure your dose is correct. Avoid activities that could cause injury. Tell all doctors/dentists you are taking it. Many other drugs and foods (especially those with Vitamin K, like leafy greens) can interfere with it.",
# #         "side_effects": "The main side effect is bleeding. Seek help immediately for unusual bruising, bleeding that won't stop, red/black stools, or coughing up blood."
# #     },
# #     "colchicine": {
# #         "scientific_name": "Colchicine",
# #         "common_brand_names": "Colcrys, Mitigare",
# #         "ingredients": "Colchicine",
# #         "usage": "Used to prevent or treat attacks of gout (a type of arthritis causing sudden, severe joint pain).",
# #         "safety": "**VERY DANGEROUS IN OVERDOSE**. The difference between a safe dose and a fatal dose is very small. Keep out of reach of children. Do not take with grapefruit juice. Do not take if you have severe kidney or liver problems.",
# #         "side_effects": "The most common side effects are diarrhea, nausea, and stomach pain. If these are severe, it could be a sign of toxicity; stop taking it and call your doctor."
# #     },
# #     "prednisone": {
# #         "scientific_name": "Prednisone",
# #         "common_brand_names": "Deltasone, Rayos",
# #         "ingredients": "Prednisone (a corticosteroid)",
# #         "usage": "A strong anti-inflammatory medicine used for a wide range of conditions, including arthritis, severe allergies, asthma, and autoimmune diseases.",
# #         "safety": "Do not stop taking it suddenly if you've been on it for more than a few weeks, as this can cause withdrawal. Can weaken your immune system, making infections more likely. Take with food to protect your stomach.",
# #         "side_effects": "Short-term use can cause increased appetite, weight gain, mood changes (restlessness, irritability), and trouble sleeping. Long-term use can cause bone thinning (osteoporosis), high blood sugar, and a 'moon face'."
# #     },
# #     "allopurinol": {
# #         "scientific_name": "Allopurinol",
# #         "common_brand_names": "Zyloprim, Aloprim",
# #         "ingredients": "Allopurinol",
# #         "usage": "Used to prevent gout attacks by lowering high levels of uric acid in the blood. It does not treat a gout attack that is already happening.",
# #         "safety": "It may cause a gout attack when you first start taking it; your doctor may prescribe other medicines (like colchicine) to prevent this. Drink plenty of water.",
# #         "side_effects": "The most common side effect is a skin rash. **Stop taking it and call your doctor immediately if you get a rash**, as it's a sign of a rare but life-threatening allergic reaction (SJS/TEN). Other side effects include nausea and diarrhea."
# #     },
# #     "isotretinoin": {
# #         "scientific_name": "Isotretinoin",
# #         "common_brand_names": "Accutane, Claravis, Amnesteem, Isotroin",
# #         "ingredients": "Isotretinoin (a derivative of Vitamin A)",
# #         "usage": "Used to treat severe nodular acne that has not responded to other treatments.",
# #         "safety": "**EXTREME RISK OF SEVERE BIRTH DEFECTS**. Must not be used by anyone who is pregnant or might become pregnant. Requires strict pregnancy prevention programs (like iPLEDGE in the US). Can cause severe mental health side effects, including depression and suicidal thoughts.",
# #         "side_effects": "Very common side effects include extremely dry skin, dry lips (cheilitis), dry eyes, and nosebleeds. Joint and muscle pain are also common."
# #     },
# #     "thalidomide": {
# #         "scientific_name": "Thalidomide",
# #         "common_brand_names": "Thalomid",
# #         "ingredients": "Thalidomide",
# #         "usage": "Used to treat multiple myeloma (a type of cancer) and a skin condition related to leprosy.",
# #         "safety": "**EXTREME RISK OF SEVERE, LIFE-THREATENING BIRTH DEFECTS**. A single dose can cause catastrophic harm to an unborn baby. Requires a very strict control program. Also has a high risk of causing severe blood clots and irreversible nerve damage (peripheral neuropathy).",
# #         "side_effects": "Common side effects include sleepiness, dizziness, rash, constipation, and swelling in the hands and feet."
# #     },
# #     "digoxin": {
# #         "scientific_name": "Digoxin",
# #         "common_brand_names": "Lanoxin, Digitek",
# #         "ingredients": "Digoxin",
# #         "usage": "Used to treat heart failure and irregular heartbeats (atrial fibrillation).",
# #         "safety": "Has a **narrow therapeutic index**, meaning the difference between a safe dose and a toxic (poisonous) dose is very small. Blood levels must be. Low potassium levels in the blood can increase the risk of toxicity.",
# #         "side_effects": "Signs of toxicity (too much digoxin) include nausea, vomiting, diarrhea, blurred or yellow vision, and a slow or irregular heartbeat. **Call your doctor immediately if you have these symptoms**."
# #     },
# #     "methotrexate": {
# #         "scientific_name": "Methotrexate",
# #         "common_brand_names": "Trexall, Rheumatrex",
# #         "ingredients": "Methotrexate",
# #         "usage": "Used in high doses for chemotherapy to treat certain cancers. In low doses, it's used to treat severe psoriasis and rheumatoid arthritis.",
# #         "safety": "Can cause **severe lung, liver, or kidney damage** and **suppress the bone marrow** (leading to low blood cell counts). Must be monitored with regular blood tests. Must not be taken if pregnant as it can cause birth defects.",
# #         "side_effects": "Common side effects at low doses include nausea, upset stomach, mouth sores, and feeling tired. Hair loss and dizziness are also possible."
# #     }
# # }

# # # keywords list for fuzzy matching
# # MED_KEYWORDS = [
# #     "paracetamol", "acetaminophen", "tylenol", "panadol",
# #     "ibuprofen", "advil", "motrin",
# #     "aspirin", "ecosprin",
# #     "amoxicillin",
# #     "metformin",
# #     "atorvastatin",
# #     "omeprazole", "omez",
# #     "cetirizine", "zyrtec",
# #     "salbutamol", "ventolin",
# #     "dextromethorphan",
# #     "warfarin", "warf", "warf-5", "coumadin", "warfarin sodium",
# #     "colchicine",
# #     "prednisone",
# #     "allopurinol",
# #     "isotretinoin",
# #     "thalidomide",
# #     "digoxin",
# #     "methotrexate"
# # ]

# # # ------------------------ STRONG PREPROCESSING ------------------------
# # def preprocess_image(pil_image):
# #     img = np.array(pil_image)

# #     # Convert to LAB to correct lighting
# #     lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
# #     L, A, B = cv2.split(lab)

# #     clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8))
# #     L = clahe.apply(L)

# #     lab = cv2.merge((L, A, B))
# #     enhanced = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)

# #     gray = cv2.cvtColor(enhanced, cv2.COLOR_BGR2GRAY)

# #     # Adaptive threshold removes blister reflections
# #     thresh = cv2.adaptiveThreshold(
# #         gray, 255,
# #         cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
# #         cv2.THRESH_BINARY_INV,
# #         35, 10
# #     )

# #     # Slight dilation to fix broken letters
# #     kernel = np.ones((2,2), np.uint8)
# #     dilated = cv2.dilate(thresh, kernel, iterations=1)

# #     return dilated


# # # ------------------------ FUZZY MATCHING ------------------------
# # def fuzzy_find_medicine(text):
# #     text = text.lower()

# #     best_match, score, _ = process.extractOne(
# #         text, MED_KEYWORDS, scorer=fuzz.partial_ratio
# #     )

# #     if score > 55:  # forgiving because OCR is messy on blister packs
# #         # convert matched word to DB key
# #         for key in MEDICINE_DATABASE:
# #             if key in best_match:
# #                 return key
# #         # some fuzzy hits like "warf" -> warfarin
# #         if "warf" in best_match:
# #             return "warfarin"

# #     return None


# # # ------------------------ OCR PIPELINE ------------------------
# # def extract_text(image_processed, original_pil):

# #     # Try Tesseract
# #     t1 = pytesseract.image_to_string(
# #         image_processed, lang="eng",
# #         config="--psm 6"
# #     )

# #     # Try EasyOCR
# #     t2_list = easy_reader.readtext(np.array(original_pil), detail=0)
# #     t2 = " ".join(t2_list)

# #     return t1 + " " + t2


# # # ------------------------ FLASK APP ------------------------
# # app = Flask(__name__)
# # CORS(app)


# # @app.route("/api/read-text", methods=["POST"])
# # def read_text():

# #     if "image" not in request.files:
# #         return jsonify({"error": "No image uploaded"}), 400

# #     try:
# #         pil_image = Image.open(request.files["image"].stream)
# #         processed = preprocess_image(pil_image)

# #         # Extract combined OCR text
# #         extracted = extract_text(processed, pil_image)

# #         # Fuzzy match medicine
# #         med_key = fuzzy_find_medicine(extracted)

# #         if med_key:
# #             return jsonify({
# #                 "success": True,
# #                 "medicine": med_key,
# #                 "data": MEDICINE_DATABASE[med_key],
# #             })

# #         return jsonify({
# #             "success": False,
# #             "error": "Medicine not recognized",
# #         }), 404

# #     except Exception as e:
# #         return jsonify({"error": str(e)}), 500






# # if __name__ == "__main__":
# #     app.config['DEBUG'] = True
# #     app.config['PROPAGATE_EXCEPTIONS'] = True
# #     app.run(debug=True, host="0.0.0.0", port=5000)








import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import pytesseract
import cv2
import numpy as np
from PIL import Image
import base64
import io
import qrcode
from pyzbar.pyzbar import decode

app = Flask(__name__)
CORS(app)

# ---------------------------
# TESSERACT CONFIG
# ---------------------------
pytesseract.pytesseract.tesseract_cmd = r"D:\SAT-Hack\Tesseract-OCR\tesseract.exe"
os.environ["TESSDATA_PREFIX"] = r"D:\SAT-Hack\Tesseract-OCR\tessdata"


# ---------------------------
# HELPER: PREPROCESS FOR BETTER OCR
# ---------------------------
def preprocess_image(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    thresh1 = cv2.adaptiveThreshold(
        blur, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
        cv2.THRESH_BINARY, 11, 2
    )
    return thresh1


# ---------------------------
# HELPER: DECODE QR CODE (works for your QR scan)
# ---------------------------
def decode_qr_image(image):
    decoded = decode(image)
    if decoded:
        return decoded[0].data.decode("utf-8")
    return None


# ---------------------------
# SAMPLE AUTHENTICITY CHECK (Mock rules)
# ---------------------------
def verify_authenticity(batch):
    """
    You can replace this with real database check
    """
    risk_score = 10 if "2024" in batch else 60

    return {
        "batch_number": batch,
        "manufacturer": "Cipla Ltd.",
        "expiry_date": "12/2026",
        "risk_score": risk_score,
        "recommendation": "Safe to use" if risk_score < 20 else "Not verified",
    }


# ---------------------------
# API 1: COMPLETE SCAN (Image Upload → OCR → Authenticity)
# ---------------------------
@app.route("/api/complete-scan", methods=["POST"])
def scan_medicine():
    if "image" not in request.files:
        return jsonify({"success": False, "error": "No image uploaded"}), 400

    file = request.files["image"]

    # Read image from bytes
    img_bytes = np.frombuffer(file.read(), np.uint8)
    image = cv2.imdecode(img_bytes, cv2.IMREAD_COLOR)

    # Preprocess + original
    processed = preprocess_image(image)
    original_pil = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
    processed_pil = Image.fromarray(processed)

    try:
        # OCR using Tesseract ONLY (FAST + STABLE)
        text_from_original = pytesseract.image_to_string(original_pil)
        text_from_processed = pytesseract.image_to_string(processed_pil)

        extracted_text = (text_from_original + "\n" + text_from_processed).strip()

    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

    # Find batch number (very simple pattern)
    batch = "UNKNOWN"
    for line in extracted_text.split("\n"):
        if "batch" in line.lower() or "lot" in line.lower():
            batch = line.strip()
            break

    authenticity = verify_authenticity(batch)

    return jsonify({
        "success": True,
        "extracted_text": extracted_text,
        "authenticity_verification": authenticity,
    })


# ---------------------------
# API 2: QR VERIFY
# ---------------------------
@app.route("/api/verify-qr", methods=["POST"])
def qr_verify():
    data = request.json.get("qr_data")

    if not data:
        return jsonify({"success": False, "error": "QR data missing"}), 400

    # Here QR contains batch ID or encoded text
    batch = data.strip()
    authenticity = verify_authenticity(batch)

    return jsonify({
        "success": True,
        "qr_raw": data,
        "decoded": batch,
        "authenticity_verification": authenticity,
    })


# ---------------------------
# API 3: MANUAL CODE VERIFY
# ---------------------------
@app.route("/api/verify-code", methods=["POST"])
def code_verify():
    code = request.json.get("code")

    if not code:
        return jsonify({"success": False, "error": "Code missing"}), 400

    authenticity = verify_authenticity(code)

    return jsonify({
        "success": True,
        "code": code,
        "authenticity_verification": authenticity
    })


# ---------------------------
# START FLASK
# ---------------------------
if __name__ == "__main__":
    app.run(debug=True)
