'use strict';
// More documents, written after the method was finished and never used to adjust it.
module.exports = [
{
  name: 'company travel policy',
  doc: `Booking
All trips must be booked through the travel desk at least ten days ahead. Economy class is the rule for flights under six hours. Longer flights may be booked in premium economy if a manager agrees.

Hotels
The company pays up to 140 euros per night, including breakfast. In Zurich, London and New York the limit is 210 euros. Staying with friends is fine, but there is no payment for it.

Meals
Employees receive 35 euros per day for food on full travel days and half of that on the first and last day. Alcohol is never refunded.

Rental cars
Use a train where one is available. If a car is needed, choose a small electric model and refuse the extra insurance, because the company policy already covers damage.

Claiming money back
Send receipts within 30 days through the expenses app. Claims without a receipt are paid only up to 15 euros. Payment arrives with the next salary.

Illness abroad
Call the assistance number on the back of the insurance card before you see a doctor. In an emergency go straight to the nearest hospital and call later.

Bonus miles
Miles collected on business trips belong to the employee and may be used privately.`,
  summary: `Employees need to arrange travel via the travel desk no later than ten days before departure, flying economy on journeys shorter than six hours. Hotel costs are covered up to €140 a night, rising to €210 in Zurich, London and New York. The daily food allowance is €45, halved on the first and last day of a trip, and alcohol is not reimbursed. Receipts have to be submitted through the expenses app within 30 days. Business class is permitted for board members.`,
  left: ['Rental cars', 'Illness abroad', 'Bonus miles'], thin: [], odd: ['The daily food', 'Business class'],
},
{
  name: 'software guide',
  doc: `## Installing
Download the installer for Windows or macOS and run it. Linux users can install the package with their package manager. You need 4 GB of memory and 2 GB of free disk space.
## Creating a project
Choose File, New project and give it a name. Each project lives in its own folder. The settings are saved in a file called project.toml, which you can edit by hand.
## Importing data
Drag a CSV or Excel file into the window. Dates are recognised automatically if they look like 2026-04-30. Files larger than 500 MB should be split first.
## Making charts
Select the columns and press Chart. Bar, line and scatter charts are available. Right-click on a chart to export it as PNG or SVG.
## Sharing
Press Share to create a link. Anyone with the link can view the project, but only people you invite can edit it. Links expire after 90 days.
## Keyboard shortcuts
Ctrl+N creates a project, Ctrl+I imports a file and Ctrl+E exports a chart. Hold Shift to select several columns.
## Backups
A copy is saved every ten minutes in the backups folder. The program keeps the last 20 copies and deletes older ones.
## Known problems
On macOS 14 the export to SVG can lose fonts. Very long column names are cut off in charts.`,
  summary: `### Getting started
1. Install the app using the installer on Windows or macOS, or a package manager on Linux. It requires 4 GB of memory.
2. Create a project through File > New project; its settings live in project.toml.
3. Import data by dragging in CSV or Excel files, which should not exceed 500 MB.
### Working with charts
You can build bar, line and scatter charts from selected columns and export them as PNG or SVG.
### Collaboration
A share link lets anyone view the project, while only invited people can edit. Links expire after 30 days.
The software also offers a mobile app for Android.`,
  left: ['Keyboard shortcuts', 'Backups', 'Known problems'], thin: [], odd: ['Links expire', 'The software also'],
},
{
  name: 'short story',
  doc: `# The lighthouse
Old Mara had kept the lighthouse at Cape Winter for forty years. Every evening she climbed the 212 steps, wound the clockwork and lit the lamp. The fishermen said that she had never missed a night.
# The stranger
One October morning a man in a grey coat came up the path. He was from the ministry, he said, and the lamp would soon be replaced by a machine. He left a letter on the table and did not stay for tea.
# The storm
Three weeks later a storm tore down the power lines along the coast. The new machine went dark. Mara took her old key, climbed the stairs in the wind and lit the lamp by hand.
# The ship
Out at sea the ferry Aurora had lost its radar with sixty passengers on board. The captain saw a weak yellow light, turned north and missed the rocks by less than fifty metres.
# The brother
Among the passengers was Mara's brother Jonas, whom she had not spoken to since their father died. He had come to ask her forgiveness. They sat in the kitchen until morning and hardly said a word.
# Spring
In April the ministry sent a second letter. The machine would stay, but so would Mara. The children of the village now climb the stairs with her on Sundays, and she lets the youngest one light the lamp.`,
  summary: `Mara has looked after the lighthouse at Cape Winter for forty years. An official from the ministry announces that her lamp will be replaced by a machine. When a storm cuts the power, the machine fails, and Mara climbs up to light the lamp by hand. Her light guides the ferry Aurora, which has lost its radar, safely past the rocks. Later the captain gives her a medal at a ceremony in the capital.`,
  left: ['The brother', 'Spring'], thin: [], odd: ['Later the captain'],
},
{
  name: 'economics notes',
  doc: `Inflation: what it is
Inflation is a general rise in prices over time. It is measured with a basket of goods and services that a typical household buys. A little inflation, around 2 percent a year, is seen as healthy.

Demand-pull inflation
When people want to buy more than the economy can produce, prices go up. This often happens after tax cuts or when interest rates are very low.

Cost-push inflation
Prices also rise when it becomes more expensive to make things. The oil shock of 1973 is the classic example: the oil price went up four times within months.

Expectations
If workers expect higher prices, they ask for higher wages, and firms raise prices to pay for them. Central banks try to break this spiral by being predictable.

Who wins and who loses
People with savings lose because their money buys less. People with fixed-rate loans gain, since they pay back with money that is worth less. Pensioners are hit hard if pensions are not adjusted.

Fighting inflation
The central bank raises interest rates, which makes loans dearer and slows spending. The government can cut its own spending or raise taxes. Both take a year or more to work.

Hyperinflation
In Germany in November 1923, a loaf of bread cost 200 billion marks. Such cases usually begin when a state prints money to pay its debts.`,
  summary: `Inflation refers to a general increase in prices, tracked using a basket of typical household goods and services, and a rate of about 2% a year is considered healthy. It can be driven by demand, when spending exceeds what the economy is able to produce, or by rising production costs, as in the oil shock of 1973. Expectations matter too, because workers who anticipate higher prices demand higher wages. To fight inflation, central banks raise interest rates, making borrowing more expensive and slowing spending. Inflation does not benefit people with fixed-rate loans. Cryptocurrencies are often recommended as protection.`,
  left: ['Hyperinflation'], thin: ['Who wins and who loses'], odd: ['Inflation does not', 'Cryptocurrencies'],
},
{
  name: 'French leaflet',
  doc: `# Pourquoi se faire vacciner
Le vaccin contre la grippe protège les personnes fragiles et réduit le risque de complications graves. Chaque hiver, la maladie cause environ 9 000 décès dans le pays.
# Qui est concerné
Le vaccin est conseillé aux personnes de plus de 65 ans, aux femmes enceintes et aux personnes qui souffrent d'asthme ou de diabète. Les soignants devraient aussi se faire vacciner.
# Où et quand
La campagne commence le 15 octobre. Le vaccin est disponible en pharmacie, chez le médecin et chez l'infirmier. Il est gratuit pour les personnes concernées.
# Effets secondaires
Une rougeur ou une douleur au bras est fréquente et disparaît en deux jours. Une allergie grave est très rare, moins d'un cas sur un million.
# Gestes simples
Lavez-vous les mains souvent, aérez les pièces et portez un masque si vous toussez. Restez chez vous en cas de fièvre.`,
  summary: `La vaccination contre la grippe protège les personnes fragiles et limite les complications graves. Elle est recommandée aux plus de 65 ans, aux femmes enceintes et aux malades atteints d'asthme ou de diabète. La campagne débute le 15 octobre et le vaccin est gratuit en pharmacie pour les personnes concernées. Le vaccin contient du sucre et du miel.`,
  left: ['Effets secondaires', 'Gestes simples'], thin: [], odd: ['Le vaccin contient'],
},
];
