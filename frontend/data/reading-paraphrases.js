// Literal excerpts, aligned by question. Shared wording is an anchor only:
// e.g. Q6 makes an extra claim that the passage never makes.
const pairs = [
  ["left with your neighbour", "left with a neighbour"],
  ["doesn’t turn up", "non-delivered item"],
  ["don’t receive the item", "the item fails to arrive"],
  ["within 120 days", "a time limit"],
  ["paid by credit card", "a credit card payment"],
  ["PayPal’s online resolution centre", "PayPal’s online resolution centre", "原词定位，文中未评价效率或口碑"],
  ["tricky to grip", "hard to use"],
  ["not spitting or boiling over", "without making a mess"],
  ["programmed to adjust the temperature", "automatically switches setting"],
  ["separate glass lid", "removable top"],
  ["range of ideas", "selection of recipes"],
  ["secure handle", "handle at the top"],
  ["exterior stays cool", "outside of the cooker doesn’t get too hot"],
  ["dishwasher safe", "put the pot in the dishwasher"],
  ["more than 50 percent", "over half"],
  ["More injuries happen", "the majority of falls occur", "定位线索，受伤人数与坠落次数并非同一统计口径"],
  ["before the work starts", "before the work begins"],
  ["existing scaffolding", "edge protection"],
  ["minimise the likelihood", "reduce the likelihood"],
  ["short-duration", "does not take a long time"],
  ["trained and instructed", "training should be provided"],
  ["on a regular basis", "regular"],
  ["a week", "each week"],
  ["qualify", "be eligible"],
  ["proof of your income", "evidence of her income"],
  ["proof of the baby’s due date", "evidence of the due date"],
  ["go back to work", "a return to work"],
  ["into the ownership of the United States", "under the control of the US"],
  ["displaying a small bottle containing gold", "physical evidence"],
  ["shoulder different responsibilities", "take on unexpected roles"],
  ["trapping the smallest particles", "design fault"],
  ["fortunes being made", "ways of making money"],
  ["average daily pay", "did not often compensate"],
  ["set off a frenzy", "convinced many", "题目概括展示黄金后人们的反应"],
  ["the population of the territory", "pre-Gold Rush population"],
  ["the total take declined gradually", "shrinking revenue"],
  ["swirl the mixture around", "The pan was spun round"],
  ["heavier", "weighed more"],
  ["big rocks were caught", "Larger stones stuck"],
  ["trap fine gold", "ensure no gold was washed out"],
];

const test2Pairs = [
  [1, 0, "heavy-duty locks and keys", "extra charge"],
  [2, 0, "storage capacity", "share a storage unit"],
  [3, 0, "24-hour access", "night-time"],
  [4, 0, "immediately outside", "right next to"],
  [5, 0, "flexible hire periods", "vacation periods"],
  [6, 0, "organising transport", "collect and deliver"],
  [7, 1, "traditional aspects", "history of agriculture in the region"],
  [8, 1, "horse-drawn fire engines", "putting out fires"],
  [9, 1, "railway boom", "rise of one type of transport"],
  [10, 1, "explore the gardens", "inside and outside"],
  [11, 1, "reproductions", "copies"],
  [12, 1, "the manuscript", "original work"],
  [13, 1, "conservation issues", "environmental matters"],
  [14, 1, "bravery", "heroic achievement"],
  [15, 2, "Biohazard waste", "mould"],
  [16, 2, "carbon-monoxide poisoning", "carbon-monoxide"],
  [17, 2, "drowning", "drowning"],
  [18, 2, "gloves", "insulated gloves"],
  [19, 2, "tags", "safety labels"],
  [20, 2, "disconnected", "switched off"],
  [21, 3, "well-defined objectives", "clear objectives"],
  [22, 3, "end-of-the-day review", "review of progress"],
  [23, 3, "shared calendar access", "calendar"],
  [24, 3, "forms of collaboration", "different types of collaboration"],
  [25, 3, "distraction", "distraction"],
  [26, 3, "foster creativity", "creativity"],
  [27, 3, "staff retention", "employee retention"],
  [28, 4, "eating sea turtle eggs", "sea turtle eggs"],
  [29, 4, "millions of sea turtle eggs", "poaching"],
  [30, 4, "armed guards", "catching the poachers"],
  [31, 4, "high-tech sea turtle eggs", "true to life"],
  [32, 4, "collection of eggs", "collection of eggs"],
  [33, 4, "short but intensive investigation", "longer-term follow-up"],
  [34, 4, "data deficient", "flatback turtle"],
  [35, 4, "poaching of sea turtle nests", "sea turtle eggs in Nicaragua"],
  [36, 4, "drop an egg in the dark", "fake-egg drop"],
  [37, 4, "massive deployment", "large number of fake eggs"],
  [38, 4, "quite flexible", "flexible"],
  [39, 4, "land turtle eggs", "California land turtles"],
  [40, 4, "a plastic ball", "GPS ball"],
];

const expandedPairs = {
  "cambridge-15-gt/test-3": [
    [
      15,
      "familiar",
      "known",
      "Paragraph C · Q15 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      16,
      "abilities",
      "skills",
      "Paragraph C · Q16 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 16,
        "location": "passages[2]"
      }
    ],
    [
      18,
      "potential",
      "possible",
      "Paragraph C · Q18 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 18,
        "location": "passages[2]"
      }
    ],
    [
      19,
      "promotion",
      "advancement",
      "Paragraph C · Q19 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 19,
        "location": "passages[2]"
      }
    ],
    [
      20,
      "flexible",
      "adaptable",
      "Paragraph C · Q20 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 20,
        "location": "passages[2]"
      }
    ],
    [
      31,
      "efficient",
      "effective",
      "Paragraph E · Q31 · bank answer anchor",
      {
        "paragraph": 4,
        "question": 31,
        "location": "passages[4]"
      }
    ],
    [
      1,
      "display",
      "show",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "copies",
      "duplicates",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "original",
      "first",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "clear",
      "well-defined",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "panel",
      "committee",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "courses",
      "classes",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "creativity",
      "imagination",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "work",
      "employment",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "end",
      "finish",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "make",
      "create",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      8,
      "extra",
      "additional",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "charge",
      "fee",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "familiar",
      "known",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "rise",
      "growth",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "push",
      "urge",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "suitable",
      "appropriate",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "choice",
      "option",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "work",
      "employment",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "make",
      "create",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "use",
      "employ",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      15,
      "staff",
      "employees",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "load",
      "weight",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "work",
      "employment",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "learn",
      "study",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "help",
      "assist",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      21,
      "strongly",
      "firmly",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "familiar",
      "known",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "selection",
      "choice",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "work",
      "employment",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "start",
      "begin",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "learn",
      "study",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "find",
      "discover",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "make",
      "create",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "use",
      "employ",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "get",
      "obtain",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      28,
      "environmental",
      "ecological",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "history",
      "past",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "efficiency",
      "effectiveness",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "selection",
      "choice",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "average",
      "typical",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "end",
      "finish",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "find",
      "discover",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "help",
      "assist",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "make",
      "create",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ]
  ],
  "cambridge-15-gt/test-4": [
    [
      22,
      "commitment",
      "dedication",
      "Paragraph D · Q22 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "value",
      "worth",
      "Paragraph D · Q23 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      24,
      "panel",
      "committee",
      "Paragraph D · Q24 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 24,
        "location": "passages[3]"
      }
    ],
    [
      25,
      "potential",
      "possible",
      "Paragraph D · Q25 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 25,
        "location": "passages[3]"
      }
    ],
    [
      27,
      "courses",
      "classes",
      "Paragraph D · Q27 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 27,
        "location": "passages[3]"
      }
    ],
    [
      29,
      "fairness",
      "justice",
      "Paragraph E · Q29 · bank answer anchor",
      {
        "paragraph": 4,
        "question": 29,
        "location": "passages[4]"
      }
    ],
    [
      30,
      "submissive",
      "obedient",
      "Paragraph E · Q30 · bank answer anchor",
      {
        "paragraph": 4,
        "question": 30,
        "location": "passages[4]"
      }
    ],
    [
      31,
      "biting",
      "nipping",
      "Paragraph E · Q31 · bank answer anchor",
      {
        "paragraph": 4,
        "question": 31,
        "location": "passages[4]"
      }
    ],
    [
      32,
      "forgiveness",
      "mercy",
      "Paragraph E · Q32 · bank answer anchor",
      {
        "paragraph": 4,
        "question": 32,
        "location": "passages[4]"
      }
    ],
    [
      1,
      "environmental",
      "ecological",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "load",
      "weight",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "suitable",
      "appropriate",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "work",
      "employment",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "end",
      "finish",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "make",
      "create",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "use",
      "employ",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "get",
      "obtain",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "hard",
      "difficult",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "safe",
      "secure",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      8,
      "professional",
      "expert",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "entertainment",
      "fun",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "premises",
      "buildings",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "courses",
      "classes",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "staff",
      "employees",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "workshop",
      "session",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "cost",
      "price",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "work",
      "employment",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "start",
      "begin",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "make",
      "create",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      15,
      "original",
      "first",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "suitable",
      "appropriate",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "tasks",
      "duties",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "work",
      "employment",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "start",
      "begin",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "make",
      "create",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "use",
      "employ",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "get",
      "obtain",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "show",
      "demonstrate",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "many",
      "numerous",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      21,
      "regular",
      "every year",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "latest",
      "most recent",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "professional",
      "expert",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "charge",
      "fee",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "deliver",
      "bring",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      28,
      "held",
      "took place",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "display",
      "show",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "obtain",
      "get",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "extra",
      "additional",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "clear",
      "well-defined",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "gate",
      "entrance",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ]
  ],
  "cambridge-16-gt/test-1": [
    [
      7,
      "regular",
      "every year",
      "Paragraph B · Q7 · wording pair",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      13,
      "bench",
      "seat",
      "Paragraph B · Q13 · wording pair",
      {
        "paragraph": 1,
        "question": 13,
        "location": "passages[1]"
      }
    ],
    [
      17,
      "obstacle",
      "barrier",
      "Paragraph C · Q17 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 17,
        "location": "passages[2]"
      }
    ],
    [
      18,
      "aids",
      "helps",
      "Paragraph C · Q18 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 18,
        "location": "passages[2]"
      }
    ],
    [
      19,
      "bending",
      "leaning",
      "Paragraph C · Q19 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 19,
        "location": "passages[2]"
      }
    ],
    [
      20,
      "gate",
      "entrance",
      "Paragraph C · Q20 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 20,
        "location": "passages[2]"
      }
    ],
    [
      21,
      "proactive",
      "forward-looking",
      "Paragraph D · Q21 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "special offers",
      "deals",
      "Paragraph D · Q22 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "brand names",
      "brands",
      "Paragraph D · Q23 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      24,
      "negativity",
      "pessimism",
      "Paragraph D · Q24 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 24,
        "location": "passages[3]"
      }
    ],
    [
      25,
      "presentation",
      "display",
      "Paragraph D · Q25 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 25,
        "location": "passages[3]"
      }
    ],
    [
      27,
      "rudeness",
      "bad manners",
      "Paragraph D · Q27 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 27,
        "location": "passages[3]"
      }
    ],
    [
      1,
      "extra",
      "additional",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "history",
      "past",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "quite",
      "fairly",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "diplomatic",
      "foreign",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "high spot",
      "highlight",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "optional",
      "elective",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "push",
      "urge",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "work",
      "employment",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "start",
      "begin",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "end",
      "finish",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      7,
      "held",
      "took place",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "latest",
      "most recent",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "up-to-date",
      "current",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "professional",
      "expert",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "display",
      "show",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "amateur",
      "non-professional",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "barbecue",
      "cookout",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "craft fair",
      "market",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      15,
      "held",
      "took place",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "injury",
      "harm",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "potential",
      "possible",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "safety",
      "protection",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "bench",
      "seat",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "awkward",
      "uncomfortable",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      21,
      "staff",
      "employees",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "discreet",
      "tactful",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "declined",
      "fell",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "end",
      "finish",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      28,
      "environmental",
      "ecological",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "extra",
      "additional",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "potential",
      "possible",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "plastic",
      "synthetic",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "push",
      "urge",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "conspicuous",
      "showy",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "debt",
      "money owed",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "refillable",
      "reusable",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "seed money",
      "start-up funds",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "stake",
      "interest",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ]
  ],
  "cambridge-16-gt/test-2": [
    [
      15,
      "festivals",
      "event",
      "Paragraph C · Q15 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      23,
      "responsibilities",
      "duties",
      "Paragraph D · Q23 · bank answer anchor",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      1,
      "display",
      "show",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "deliver",
      "bring",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "clear",
      "well-defined",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "value",
      "worth",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "licence",
      "permit",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "withdraw",
      "leave",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "work",
      "employment",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "start",
      "begin",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "find",
      "discover",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "use",
      "employ",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      8,
      "land",
      "ground",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "rocks",
      "stones",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "end",
      "finish",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "learn",
      "study",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "help",
      "assist",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "use",
      "employ",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "show",
      "demonstrate",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "before",
      "prior to",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "after",
      "following",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "hard",
      "difficult",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      15,
      "professional",
      "expert",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "collect",
      "pick up",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "deliver",
      "bring",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "required",
      "needed",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "festival",
      "event",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "workshop",
      "session",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "work",
      "employment",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "use",
      "employ",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "get",
      "obtain",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      21,
      "clear",
      "well-defined",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "review",
      "check",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "safety",
      "protection",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "average",
      "typical",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "work",
      "employment",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "start",
      "begin",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "end",
      "finish",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "help",
      "assist",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "make",
      "create",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      28,
      "land",
      "ground",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "required",
      "needed",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "presentation",
      "display",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "value",
      "worth",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "history",
      "past",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "push",
      "urge",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "festival",
      "event",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "injuries",
      "harm",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "work",
      "employment",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "end",
      "finish",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ]
  ],
  "cambridge-16-gt/test-3": [
    [
      1,
      "original",
      "first",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "land",
      "ground",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "choice",
      "option",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "work",
      "employment",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "start",
      "begin",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "use",
      "employ",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "look",
      "appear",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "many",
      "numerous",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "after",
      "following",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "near",
      "close to",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      6,
      "held",
      "took place",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "traditional",
      "old-fashioned",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "festival",
      "event",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "work",
      "employment",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "make",
      "create",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "look",
      "appear",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "many",
      "numerous",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "after",
      "following",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "old",
      "former",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      15,
      "extra",
      "additional",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "deliver",
      "bring",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "additional",
      "extra",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "rise",
      "growth",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "work",
      "employment",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "start",
      "begin",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "end",
      "finish",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "help",
      "assist",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "make",
      "create",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "use",
      "employ",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      23,
      "regular",
      "every year",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "share",
      "divide",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "clear",
      "well-defined",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "rise",
      "growth",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "suitable",
      "appropriate",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "tasks",
      "duties",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "work",
      "employment",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "start",
      "begin",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "end",
      "finish",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      23,
      "find",
      "discover",
      "Paragraph D · Q23 · verified passage wording",
      {
        "paragraph": 3,
        "question": 23,
        "location": "passages[3]"
      }
    ],
    [
      28,
      "held",
      "took place",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "display",
      "show",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "clear",
      "well-defined",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "land",
      "ground",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "history",
      "past",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "bravery",
      "courage",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "quite",
      "fairly",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "mess",
      "dirt",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "cost",
      "price",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "work",
      "employment",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ]
  ],
  "cambridge-16-gt/test-4": [
    [
      1,
      "review",
      "check",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "suitable",
      "appropriate",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "proof",
      "evidence",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "heavier",
      "weightier",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "choice",
      "option",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "use",
      "employ",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "buy",
      "purchase",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "get",
      "obtain",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "give",
      "provide",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "many",
      "numerous",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      9,
      "history",
      "past",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      9,
      "workshop",
      "session",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      9,
      "refund",
      "repayment",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      9,
      "work",
      "employment",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      9,
      "start",
      "begin",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      9,
      "end",
      "finish",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      9,
      "learn",
      "study",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      9,
      "find",
      "discover",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      9,
      "help",
      "assist",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      9,
      "make",
      "create",
      "Paragraph B · Q9 · verified passage wording",
      {
        "paragraph": 1,
        "question": 9,
        "location": "passages[1]"
      }
    ],
    [
      15,
      "professional",
      "expert",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "value",
      "worth",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "history",
      "past",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "choice",
      "option",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "work",
      "employment",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "start",
      "begin",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "end",
      "finish",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "find",
      "discover",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "help",
      "assist",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "make",
      "create",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      21,
      "potential",
      "possible",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "load",
      "weight",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "work",
      "employment",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "start",
      "begin",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "learn",
      "study",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "help",
      "assist",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "make",
      "create",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "get",
      "obtain",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "look",
      "appear",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "important",
      "significant",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      28,
      "regular",
      "every year",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "extra",
      "additional",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "land",
      "ground",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "ball",
      "sphere",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "gate",
      "entrance",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "potential",
      "possible",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "quite",
      "fairly",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "suitable",
      "appropriate",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "proof",
      "evidence",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "work",
      "employment",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ]
  ],
  "cambridge-17-gt/test-1": [
    [
      8,
      "obtain",
      "get",
      "Paragraph B · Q8 · wording pair",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      11,
      "eye-catching landmark",
      "ground",
      "Paragraph C · Q11 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 11,
        "location": "passages[2]"
      }
    ],
    [
      12,
      "land",
      "ground",
      "Paragraph C · Q12 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 12,
        "location": "passages[2]"
      }
    ],
    [
      13,
      "original",
      "first",
      "Paragraph C · Q13 · bank answer anchor",
      {
        "paragraph": 2,
        "question": 13,
        "location": "passages[2]"
      }
    ],
    [
      1,
      "clear",
      "well-defined",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "end",
      "finish",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "find",
      "discover",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "make",
      "create",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "use",
      "employ",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "near",
      "close to",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      6,
      "collect",
      "pick up",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "additional",
      "extra",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "value",
      "worth",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "handling",
      "lifting",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "refund",
      "repayment",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "choice",
      "option",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "end",
      "finish",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      11,
      "fixed",
      "set",
      "Paragraph C · Q11 · verified passage wording",
      {
        "paragraph": 2,
        "question": 11,
        "location": "passages[2]"
      }
    ],
    [
      11,
      "neighbour",
      "next-door resident",
      "Paragraph C · Q11 · verified passage wording",
      {
        "paragraph": 2,
        "question": 11,
        "location": "passages[2]"
      }
    ],
    [
      11,
      "work",
      "employment",
      "Paragraph C · Q11 · verified passage wording",
      {
        "paragraph": 2,
        "question": 11,
        "location": "passages[2]"
      }
    ],
    [
      11,
      "use",
      "employ",
      "Paragraph C · Q11 · verified passage wording",
      {
        "paragraph": 2,
        "question": 11,
        "location": "passages[2]"
      }
    ],
    [
      11,
      "give",
      "provide",
      "Paragraph C · Q11 · verified passage wording",
      {
        "paragraph": 2,
        "question": 11,
        "location": "passages[2]"
      }
    ],
    [
      11,
      "show",
      "demonstrate",
      "Paragraph C · Q11 · verified passage wording",
      {
        "paragraph": 2,
        "question": 11,
        "location": "passages[2]"
      }
    ],
    [
      11,
      "hard",
      "difficult",
      "Paragraph C · Q11 · verified passage wording",
      {
        "paragraph": 2,
        "question": 11,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "professional",
      "expert",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      15,
      "original",
      "first",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      15,
      "clear",
      "well-defined",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      15,
      "portable",
      "easy to carry",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      15,
      "history",
      "past",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      15,
      "work",
      "employment",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      15,
      "find",
      "discover",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      15,
      "make",
      "create",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      15,
      "use",
      "employ",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      15,
      "get",
      "obtain",
      "Paragraph D · Q15 · verified passage wording",
      {
        "paragraph": 3,
        "question": 15,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "regular",
      "every year",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      21,
      "clear",
      "well-defined",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      21,
      "efficient",
      "effective",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      21,
      "tasks",
      "duties",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      21,
      "work",
      "employment",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      21,
      "start",
      "begin",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      21,
      "end",
      "finish",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      21,
      "make",
      "create",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      21,
      "use",
      "employ",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      21,
      "get",
      "obtain",
      "Paragraph E · Q21 · verified passage wording",
      {
        "paragraph": 4,
        "question": 21,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "regular",
      "every year",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ],
    [
      28,
      "professional",
      "expert",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ],
    [
      28,
      "extra",
      "additional",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ],
    [
      28,
      "land",
      "ground",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ],
    [
      28,
      "required",
      "needed",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ],
    [
      28,
      "presentation",
      "display",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ],
    [
      28,
      "safety",
      "protection",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ],
    [
      28,
      "debt",
      "money owed",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ],
    [
      28,
      "replacement",
      "substitute",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ],
    [
      28,
      "choice",
      "option",
      "Paragraph F · Q28 · verified passage wording",
      {
        "paragraph": 5,
        "question": 28,
        "location": "passages[5]"
      }
    ]
  ],
  "cambridge-17-gt/test-2": [
    [
      4,
      "staff",
      "employees",
      "Paragraph A · Q4 · wording pair",
      {
        "paragraph": 0,
        "question": 4,
        "location": "passages[0]"
      }
    ],
    [
      6,
      "fixed",
      "set",
      "Paragraph B · Q6 · wording pair",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      1,
      "land",
      "ground",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "neighbour",
      "next-door resident",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "work",
      "employment",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "end",
      "finish",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "find",
      "discover",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "make",
      "create",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "use",
      "employ",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "get",
      "obtain",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "look",
      "appear",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      6,
      "additional",
      "extra",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "rise",
      "growth",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "work",
      "employment",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "start",
      "begin",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "end",
      "finish",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "make",
      "create",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "use",
      "employ",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "before",
      "prior to",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      6,
      "after",
      "following",
      "Paragraph B · Q6 · verified passage wording",
      {
        "paragraph": 1,
        "question": 6,
        "location": "passages[1]"
      }
    ],
    [
      15,
      "flexible",
      "adaptable",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "safety",
      "protection",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "staff",
      "employees",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "load",
      "weight",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "proof",
      "evidence",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "tasks",
      "duties",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "choice",
      "option",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "work",
      "employment",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "end",
      "finish",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "use",
      "employ",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      21,
      "regular",
      "every year",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "up-to-date",
      "current",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "portable",
      "easy to carry",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "push",
      "urge",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "suitable",
      "appropriate",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "work",
      "employment",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "start",
      "begin",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "make",
      "create",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "use",
      "employ",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      21,
      "get",
      "obtain",
      "Paragraph D · Q21 · verified passage wording",
      {
        "paragraph": 3,
        "question": 21,
        "location": "passages[3]"
      }
    ],
    [
      28,
      "land",
      "ground",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "potential",
      "possible",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "push",
      "urge",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "awkward",
      "uncomfortable",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "work",
      "employment",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "start",
      "begin",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "end",
      "finish",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "learn",
      "study",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "find",
      "discover",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "use",
      "employ",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ]
  ],
  "cambridge-17-gt/test-3": [
    [
      1,
      "gate",
      "entrance",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "bench",
      "seat",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "end",
      "finish",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "help",
      "assist",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "make",
      "create",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "get",
      "obtain",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "old",
      "former",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      7,
      "professional",
      "expert",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "charge",
      "fee",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "review",
      "check",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "land",
      "ground",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "rise",
      "growth",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "staff",
      "employees",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "choice",
      "option",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "work",
      "employment",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "start",
      "begin",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      7,
      "end",
      "finish",
      "Paragraph B · Q7 · verified passage wording",
      {
        "paragraph": 1,
        "question": 7,
        "location": "passages[1]"
      }
    ],
    [
      15,
      "entitled",
      "eligible",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "work",
      "employment",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "find",
      "discover",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "make",
      "create",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "give",
      "provide",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "after",
      "following",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      22,
      "regular",
      "every year",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "collect",
      "pick up",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "additional",
      "extra",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "value",
      "worth",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "licence",
      "permit",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "load",
      "weight",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "work",
      "employment",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "end",
      "finish",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "find",
      "discover",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "help",
      "assist",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      28,
      "extra",
      "additional",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "land",
      "ground",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "rise",
      "growth",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "push",
      "urge",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "work",
      "employment",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "start",
      "begin",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "end",
      "finish",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "make",
      "create",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "use",
      "employ",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "get",
      "obtain",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ]
  ],
  "cambridge-17-gt/test-4": [
    [
      39,
      "potential",
      "possible",
      "Paragraph E · Q39 · wording pair",
      {
        "paragraph": 4,
        "question": 39,
        "location": "passages[4]"
      }
    ],
    [
      1,
      "land",
      "ground",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "suitable",
      "appropriate",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "cancelled",
      "called off",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "work",
      "employment",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "end",
      "finish",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "learn",
      "study",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "find",
      "discover",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "help",
      "assist",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "show",
      "demonstrate",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      1,
      "many",
      "numerous",
      "Paragraph A · Q1 · verified passage wording",
      {
        "paragraph": 0,
        "question": 1,
        "location": "passages[0]"
      }
    ],
    [
      8,
      "professional",
      "expert",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "fixed",
      "set",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "choice",
      "option",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "work",
      "employment",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "help",
      "assist",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "make",
      "create",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "use",
      "employ",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "get",
      "obtain",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "look",
      "appear",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      8,
      "old",
      "former",
      "Paragraph B · Q8 · verified passage wording",
      {
        "paragraph": 1,
        "question": 8,
        "location": "passages[1]"
      }
    ],
    [
      15,
      "up-to-date",
      "current",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "safety",
      "protection",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "load",
      "weight",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "proof",
      "evidence",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "work",
      "employment",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "start",
      "begin",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "make",
      "create",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "look",
      "appear",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "before",
      "prior to",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      15,
      "after",
      "following",
      "Paragraph C · Q15 · verified passage wording",
      {
        "paragraph": 2,
        "question": 15,
        "location": "passages[2]"
      }
    ],
    [
      22,
      "cost",
      "price",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "work",
      "employment",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "use",
      "employ",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "show",
      "demonstrate",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      22,
      "before",
      "prior to",
      "Paragraph D · Q22 · verified passage wording",
      {
        "paragraph": 3,
        "question": 22,
        "location": "passages[3]"
      }
    ],
    [
      28,
      "regular",
      "every year",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "land",
      "ground",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "familiar",
      "known",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "traditional",
      "old-fashioned",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "conservation",
      "protection",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "disconnected",
      "unplugged",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "suitable",
      "appropriate",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "population",
      "residents",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ],
    [
      28,
      "start",
      "begin",
      "Paragraph E · Q28 · verified passage wording",
      {
        "paragraph": 4,
        "question": 28,
        "location": "passages[4]"
      }
    ]
  ]
};

import { isSynonymPhrase } from "../domain/synonyms.js";
import { generatedPairs } from "./generated-paraphrases-18-20.js";
import { groundedPairs } from "./grounded-paraphrases.js";
export { isSynonymPhrase };

Object.assign(expandedPairs, generatedPairs);
Object.assign(expandedPairs, Object.fromEntries(
  Object.entries(groundedPairs).map(([key, passages]) => [key, passages.flat()]),
));

export function reviewPairs(testKey, passage) {
  if (testKey === "cambridge-15-gt/test-2")
    return test2Pairs.filter(([, owner]) => owner === passage)
      .filter(([, , source, prompt]) => isSynonymPhrase(source) && isSynonymPhrase(prompt))
      .map(([number, , source, prompt]) => [number, source, prompt, `Paragraph ${String.fromCharCode(65 + passage)} · Q${number} · reviewed bank wording`, { paragraph: passage, question: number, location: `passages[${passage}]` }]);
  if (testKey !== "cambridge-15-gt/test-1") {
    return (expandedPairs[testKey] || []).filter((row) => row[4]?.paragraph === passage)
      .filter(([, source, prompt]) => isSynonymPhrase(source) && isSynonymPhrase(prompt));
  }
  const start = [0, 6, 14, 22, 27, 40];
  return pairs.slice(start[passage], start[passage + 1])
    .map(([source, prompt, note], i) => {
      const question = start[passage] + i + 1;
      return [question, source, prompt, note || `Paragraph ${String.fromCharCode(65 + passage)} · Q${question} · reviewed bank wording`, { paragraph: passage, question, location: `passages[${passage}]` }];
    });
}


export const paraphraseCoverage = (() => {
  const coverage = {
    "cambridge-15-gt/test-1": { rows: 40, byPassage: { 0: 6, 1: 8, 2: 8, 3: 5, 4: 13 }, gaps: [] },
    "cambridge-15-gt/test-2": { rows: 40, byPassage: { 0: 6, 1: 8, 2: 6, 3: 7, 4: 13 }, gaps: [] },
  };
  for (const [testKey, rows] of Object.entries(expandedPairs)) {
    const byPassage = {};
    for (const row of rows) {
      const passage = row[4]?.paragraph ?? 0;
      byPassage[passage] = (byPassage[passage] || 0) + 1;
    }
    const gaps = [];
    const count = testKey === "cambridge-17-gt/test-1" ? 6 : 5;
    for (let passage = 0; passage < count; passage++) {
      if (!byPassage[passage]) gaps.push({ passage, reason: "no verified source-to-question pair" });
    }
    coverage[testKey] = { rows: rows.length, byPassage, gaps };
  }
  return coverage;
})();
