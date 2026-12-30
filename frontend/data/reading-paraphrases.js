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
  ["a range of ideas for rice dishes", "A selection of recipes"],
  ["a secure handle to carry the cooker", "a handle at the top for carrying the cooker safely"],
  ["exterior stays cool", "outside of the cooker doesn’t get too hot"],
  ["dishwasher safe", "put the pot in the dishwasher"],
  ["more than 50 percent", "over half"],
  ["More injuries happen", "the majority of falls occur", "定位线索，受伤人数与坠落次数并非同一统计口径"],
  ["before the work starts", "before the work begins"],
  ["existing scaffolding as edge protection", "edge protection, e.g. scaffolding"],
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
  ["difficulty in trapping the smallest particles of gold", "a design fault"],
  ["seeking to make their own Gold Rush fortune", "ways of making money"],
  ["the average daily pay for an independent miner had by then dropped sharply", "did not often compensate for the hard work undertaken"],
  ["set off a frenzy", "convinced many", "题目概括展示黄金后人们的反应"],
  ["the population of the territory", "pre-Gold Rush population"],
  ["the total take declined gradually", "shrinking revenue"],
  ["swirl the mixture around", "The pan was spun round"],
  ["heavier", "weighed more"],
  ["big rocks were caught", "Larger stones stuck"],
  ["trap fine gold", "ensure no gold was washed out"],
];

export function reviewPairs(testKey, passage) {
  if (testKey !== "cambridge-15-gt/test-1") return [];
  const start = [0, 6, 14, 22, 27, 40];
  return pairs.slice(start[passage], start[passage + 1])
    .map(([source, prompt, note], i) => [start[passage] + i + 1, source, prompt, note]);
}
