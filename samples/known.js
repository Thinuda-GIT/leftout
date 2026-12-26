'use strict';
// Documents and summaries written for these tests. Each summary leaves out some parts and adds some false things.
// "left" names the parts the summary skips, "thin" the ones it only touches, "odd" the start of each false sentence.
module.exports = [
{
  name: 'lecture slides',
  doc: `# Why accuracy is not enough
- A model that always says "no disease" is 99% accurate when 1 in 100 people is ill
- Class imbalance hides bad models
- Always compare with the majority class baseline
# Confusion matrix
- Four counts: true positives, false positives, false negatives, true negatives
- Rows are the real classes, columns the predictions
- Every other measure is worked out from these four
# Precision and recall
- Precision: of everything flagged, how much was right
- Recall: of everything that should be flagged, how much was found
- Raising the threshold usually raises precision and lowers recall
# F1 score
- Harmonic mean of precision and recall
- Punishes a big gap between the two
- Ignores true negatives completely
# ROC curve and AUC
- Plots true positive rate against false positive rate for every threshold
- AUC 0.5 is guessing, 1.0 is perfect
- Can look too good when positives are rare; use precision-recall curves then
# Cross-validation
- Split the data into k folds, train k times, average the scores
- Use stratified folds when classes are imbalanced
- For time series, never train on the future
# Data leakage
- Information from the test set sneaks into training
- Common cause: scaling or selecting features before splitting
- Sign: results that look too good to be true
# Calibration
- Does a predicted 70% happen 70% of the time?
- Reliability diagrams compare predicted and observed frequencies
- Platt scaling and isotonic regression fix a badly calibrated model
# Exam information
- Two hours, closed book, calculators allowed
- Bring your student card`,
  summary: `Accuracy can be misleading when one class is rare: if only 1% of people are sick, a model that never predicts illness still scores 99%. The confusion matrix breaks results into true and false positives and negatives. Precision tells you how many of the flagged cases were correct, while recall tells you how many of the actual cases were caught, and moving the decision threshold trades one for the other. The F1 score combines both through their harmonic mean. ROC curves show performance over all thresholds, with an AUC of 0.5 meaning random guessing. K-fold cross-validation gives a more reliable estimate by averaging several training runs. Random forests usually achieve the best results on tabular data.`,
  left: ['Data leakage', 'Calibration', 'Exam information'], thin: [], odd: ['Random forests'],
},
{
  name: 'biology chapter',
  doc: `# What photosynthesis does
Plants, algae and some bacteria turn light energy into chemical energy. They take in carbon dioxide and water, and they release oxygen. The energy is stored in sugars, which feed almost every food chain on Earth.
# Where it happens
In plants the process takes place in chloroplasts, mostly in the mesophyll cells of the leaf. Inside each chloroplast are stacks of thylakoid membranes, called grana, surrounded by a fluid called the stroma. The green pigment chlorophyll sits in the thylakoid membranes.
# The light reactions
Chlorophyll absorbs mainly red and blue light. The absorbed energy splits water molecules, which releases oxygen, protons and electrons. The electrons travel along a transport chain, and the flow of protons drives the enzyme ATP synthase. The products are ATP and NADPH.
# The Calvin cycle
In the stroma, the enzyme rubisco attaches carbon dioxide to a five-carbon sugar called RuBP. The ATP and NADPH from the light reactions then turn the product into G3P. Six turns of the cycle are needed to make one molecule of glucose.
# Limiting factors
The rate depends on light intensity, carbon dioxide concentration and temperature. Whichever is in shortest supply sets the pace. Above about 40 degrees Celsius the enzymes lose their shape and the rate falls sharply.
# Photorespiration
On hot, dry days leaves close their stomata to save water. Oxygen builds up and rubisco binds it instead of carbon dioxide. This wastes energy and can lower the yield of crops such as wheat by up to 25 percent.
# C4 and CAM plants
Maize and sugar cane fix carbon dioxide in one kind of cell and run the Calvin cycle in another, which keeps oxygen away from rubisco. Cacti open their stomata at night and store the carbon dioxide as malic acid until the morning.
# Measuring the rate
A simple school experiment counts the bubbles given off by pondweed at different distances from a lamp. More exact methods measure the carbon dioxide taken up by a leaf in a sealed chamber.`,
  summary: `## Key points
- Photosynthesis converts light into chemical energy stored as sugar, using CO2 and water and giving off oxygen.
- It takes place in the chloroplasts of leaf cells, where chlorophyll is embedded in the thylakoid membranes.
- In the light reactions, water is split and the resulting electron flow produces ATP and NADPH.
- The Calvin cycle takes place in the stroma, where rubisco fixes carbon dioxide; 12 turns are needed for each glucose molecule.
- The speed of the process is limited by light, carbon dioxide and temperature, and enzymes stop working well above 40 °C.
- Chlorophyll was first isolated by the French chemists Pelletier and Caventou.`,
  left: ['Photorespiration', 'C4 and CAM plants', 'Measuring the rate'], thin: [], odd: ['The Calvin cycle takes', 'Chlorophyll was first'],
},
{
  name: 'rental agreement',
  doc: `# 1. Parties and property
This agreement is between Harbour Homes Ltd (the landlord) and the tenant named on page one. It covers the flat at 14 Mill Lane, including the storage room in the basement but not the garage.
# 2. Term
The tenancy starts on 1 March 2027 and runs for 12 months. After that it continues month by month until one side ends it.
# 3. Rent
The rent is 850 euros per month, due on the first day of each month by bank transfer. If payment is more than seven days late, the landlord may charge a fee of 25 euros.
# 4. Deposit
The tenant pays a deposit of 1,700 euros before moving in. The landlord keeps it in a protected account and returns it within 30 days after the tenant leaves, minus the cost of any damage beyond normal wear.
# 5. Repairs
The landlord looks after the structure, the heating and the water pipes. The tenant must report faults in writing within three days and pays for damage caused by careless use.
# 6. Pets and smoking
Pets are not allowed without written permission. Smoking is not allowed anywhere in the building, including the balcony.
# 7. Visits by the landlord
The landlord may enter the flat to inspect it or carry out repairs, but must give at least 24 hours of notice, except in an emergency.
# 8. Ending the agreement
After the first 12 months, the tenant can leave with two months of written notice. The landlord must give three months of notice and a valid reason.
# 9. Rent increases
The rent can rise once a year, by no more than the official inflation rate. The landlord must announce the increase at least 60 days before it starts.`,
  summary: `The tenancy begins on 1 March 2027 for a period of 12 months and then rolls over monthly. Rent is €850 per month, payable by bank transfer on the first of the month, with a €25 charge if it is more than a week late. A deposit of €1,500 is held in a protected account and returned within 30 days of moving out, less any damage. The landlord is responsible for the building structure, heating and plumbing, while the tenant has to report problems in writing. Pets are allowed without written permission, but smoking is banned throughout the building. The landlord may visit the flat for inspections or repairs with 24 hours' notice.`,
  left: ['Ending the agreement', 'Rent increases', 'Parties and property'], thin: [], odd: ['A deposit of', 'Pets are allowed'],
},
{
  name: 'history essay',
  doc: `# The alliance system
By 1914 the great powers of Europe were split into two camps. Germany, Austria-Hungary and Italy formed the Triple Alliance, while France, Russia and Britain made up the Triple Entente. A quarrel between two countries could now pull in all the others.
# The arms race
Germany built a large navy from 1898 onwards, and Britain answered with the Dreadnought battleship in 1906. Armies grew as well. Between 1870 and 1914, military spending by the great powers rose by about 300 percent.
# Imperial rivalry
Britain and France already ruled vast colonies in Africa and Asia. Germany wanted its own "place in the sun". Two crises over Morocco, in 1905 and 1911, pushed Britain and France closer together.
# Nationalism in the Balkans
The Ottoman Empire was losing its grip on south-eastern Europe. Serbia hoped to unite the South Slavs, which threatened Austria-Hungary with its many Slavic subjects. The Balkan Wars of 1912 and 1913 doubled the size of Serbia.
# The murder at Sarajevo
On 28 June 1914 Gavrilo Princip, a Bosnian Serb, shot Archduke Franz Ferdinand and his wife Sophie. Austria-Hungary blamed Serbia and sent an ultimatum that was designed to be refused.
# The Schlieffen Plan
German generals feared a war on two fronts. Their plan was to defeat France within six weeks by marching through Belgium, and then to turn east against Russia. The attack on neutral Belgium brought Britain into the war on 4 August.
# How historians disagree
In the 1960s Fritz Fischer argued that Germany wanted the war in order to become a world power. Christopher Clark later described the leaders of all sides as sleepwalkers who stumbled into disaster.`,
  summary: `Europe before 1914 was divided into two rival blocs, the Triple Alliance and the Triple Entente, so any local conflict risked spreading. Military competition made this worse: Britain launched the Dreadnought in 1906 in reply to the growing German navy, and defence spending rose by roughly 300% between 1870 and 1914. In the Balkans, Serbian ambitions to unite the South Slavs alarmed Austria-Hungary. The trigger came on 28 June 1914, when Gavrilo Princip assassinated Archduke Franz Ferdinand in Sarajevo, after which Austria-Hungary issued an ultimatum to Serbia. Germany's Schlieffen Plan called for a quick victory over France via Belgium, and the invasion of Belgium brought Britain into the war. The United States joined the conflict in 1917 after German submarine attacks.`,
  left: ['Imperial rivalry', 'How historians disagree'], thin: [], odd: ['The United States'],
},
{
  name: 'research paper',
  doc: `# Background
Sleep helps the brain keep new memories. Earlier studies looked mostly at young adults who learned word pairs in a laboratory. Little is known about older people and about skills used in daily life.
# Methods
We recruited 84 healthy adults aged 60 to 75. Half of them learned a new route through a virtual town in the evening and were tested after a night of sleep. The other half learned it in the morning and were tested after a day awake. All of them wore a wristband that recorded movement and heart rate.
# Main result
The sleep group made 31 percent fewer wrong turns than the wake group. The difference remained after we corrected for age, education and time of day.
# Deep sleep
People with more slow-wave sleep improved the most. Each extra 10 minutes of slow-wave sleep went with 4 percent fewer errors. We found no link with dreaming sleep.
# Side finding
Participants who drank coffee after 4 pm slept 22 minutes less on average, but their test scores did not differ from those of the others.
# Limits
The wristband estimates sleep stages and is less exact than electrodes on the head. All participants lived in one city and most had a university degree, so the result may not hold for everybody.
# Funding and conflicts of interest
The study was paid for by the National Health Fund. One author has received fees from the company that makes the wristband.
# Conclusion
A night of sleep helps older adults remember a new route. Simple advice on sleep could support independence in later life.`,
  summary: `This study tested whether sleep supports memory for everyday skills in older adults. The researchers had 84 people between 60 and 75 learn a route in a virtual town, and compared those who slept before the test with those who stayed awake. The sleep group took 31% fewer wrong turns, even after correcting for age and education. Benefits were largest in participants with more slow-wave sleep, whereas dreaming sleep showed no relationship. The authors conclude that a night of sleep helps older people remember new routes and could support independent living. Participants also reported feeling happier after sleeping well.`,
  left: ['Side finding', 'Limits', 'Funding and conflicts of interest'], thin: ['Background'], odd: ['Participants also reported'],
},
{
  name: 'meeting notes',
  doc: `# Website launch
Priya showed the new design. Everyone agreed to launch on 14 May. The shop pages are finished, but the search box still returns old products. Tom will fix the search before 2 May.
# Budget
We have spent 38,000 of the 60,000 budget. The photo shoot cost 2,500 more than planned. Lena asked everybody to send invoices before the end of the month.
# Hiring
Two people applied for the support job. Interviews are on Thursday with Lena and Marco. If neither fits, we will ask an agency.
# Customer complaints
Late deliveries are the top complaint, with 46 emails in April. The courier promised to add a second van. We will offer a voucher to everybody who waited longer than ten days.
# Data protection
The newsletter tool stores addresses outside the European Union. Our lawyer says we need a new contract or a different tool by July. Marco will compare three alternatives.
# Office move
The lease ends in September. Priya visited two places near the station. The cheaper one has no lift, which is a problem for deliveries and for wheelchair users.
# Any other business
The summer party is on 21 June. Please tell Tom about allergies.`,
  summary: `**Launch:** The new website goes live on 14 May. Tom has to repair the search function by 2 May.
**Budget:** 38,000 of 60,000 has been used so far, and the photo shoot went over by 2,500. Invoices are due by the end of the month.
**Hiring:** Lena and Marco will interview two candidates for the support role on Thursday.
**Complaints:** Delivery delays caused 64 emails in April; the courier will add another van and customers who waited over ten days get a voucher.
**Next steps:** Anna will prepare the press release.`,
  left: ['Data protection', 'Office move', 'Any other business'], thin: [], odd: ['Complaints:', 'Next steps:'],
},
{
  name: 'first aid leaflet',
  doc: `# Cool the burn
Hold the burn under cool running water for at least 20 minutes. Start as soon as possible. Do not use ice, because it can damage the skin further.
# Remove what is tight
Take off rings, watches and clothing near the burn before the area swells. Leave anything that sticks to the skin where it is.
# Cover it
Lay cling film or a clean plastic bag loosely over the burn. Do not wrap it tightly. Never use cotton wool, because the fibres stick to the wound.
# Pain relief
Paracetamol or ibuprofen can ease the pain. Follow the dose on the packet. Do not give aspirin to children under 16.
# What not to put on a burn
Butter, toothpaste and oil keep the heat in and can cause an infection. Do not burst blisters.
# When to go to hospital
Get help for burns bigger than the hand of the injured person, for white or charred skin, and for burns on the face, hands, feet or joints. Chemical and electrical burns always need a doctor.
# Children and older people
Their skin is thinner, so burns go deeper. Have every burn of a child under five checked.
# Preventing burns
Test bath water with your elbow. Keep hot drinks away from the edge of the table. Turn pan handles to the back of the stove.`,
  summary: `If someone gets burned, cool the area under running water for at least 20 minutes and avoid ice. Take off jewellery such as rings and watches before swelling starts, but leave material that is stuck to the skin. Cover the burn loosely with cling film rather than cotton wool. Painkillers such as paracetamol or ibuprofen can help. Seek hospital care for large burns, for white or charred skin, for burns to the face, hands, feet or joints, and for all chemical or electrical burns. Drinking plenty of milk speeds up healing.`,
  left: ['What not to put on a burn', 'Children and older people', 'Preventing burns'], thin: [], odd: ['Drinking plenty of milk'],
},
{
  name: 'Spanish handout',
  doc: `# El ciclo del agua
El sol calienta los mares y el agua se evapora. El vapor sube, se enfría y forma nubes. Cuando las gotas pesan demasiado, caen en forma de lluvia, nieve o granizo.
# Agua dulce y agua salada
Solo el 3 por ciento del agua del planeta es dulce. La mayor parte está congelada en los glaciares y en los polos, de modo que ríos y lagos guardan una parte muy pequeña.
# Aguas subterráneas
Una parte de la lluvia se filtra por el suelo y llena los acuíferos. Muchos pueblos sacan de allí el agua para beber. Si se extrae más de lo que entra, el nivel baja y los pozos se secan.
# Contaminación
Los fertilizantes, los plásticos y los vertidos de las fábricas ensucian los ríos. El exceso de nitratos hace crecer las algas, que dejan sin oxígeno a los peces.
# Plantas depuradoras
En una depuradora se retiran primero los sólidos con rejas y tanques. Después, unas bacterias consumen la materia orgánica. El lodo que queda puede servir para producir biogás.
# Consejos para ahorrar
Una ducha de cinco minutos gasta unos 60 litros y un baño casi 200. Conviene cerrar el grifo al cepillarse los dientes y reparar las fugas.`,
  summary: `El agua se evapora de los mares por el calor del sol, forma nubes y vuelve a caer como lluvia, nieve o granizo. Solo un 3 % del agua de la Tierra es dulce y la mayoría está congelada en glaciares y polos. La lluvia que se filtra en el suelo alimenta los acuíferos, de los que beben muchos pueblos, y los pozos se secan si se saca demasiada. Una ducha de cinco minutos usa unos 60 litros, frente a casi 200 de un baño. El desierto de Atacama es el lugar más seco del mundo.`,
  left: ['Contaminación', 'Plantas depuradoras'], thin: [], odd: ['El desierto de Atacama'],
},
];
