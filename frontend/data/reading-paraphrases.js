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

import { isSynonymPhrase } from "../domain/synonyms.js";
export { isSynonymPhrase };

export function reviewPairs(testKey, passage) {
  if (testKey === "cambridge-15-gt/test-2")
    return test2Pairs.filter(([, owner]) => owner === passage)
      .filter(([, , source, prompt]) => isSynonymPhrase(source) && isSynonymPhrase(prompt))
      .map(([number, , source, prompt]) => [number, source, prompt, ""]);
  if (testKey !== "cambridge-15-gt/test-1") return [];
  const start = [0, 6, 14, 22, 27, 40];
  return pairs.slice(start[passage], start[passage + 1])
    .map(([source, prompt, note], i) => [start[passage] + i + 1, source, prompt, note]);
}
