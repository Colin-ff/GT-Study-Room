import { normalize, isCorrect } from "./answers.js";

function reviewPhrase(value) {
  return normalize(value.normalize("NFKC").replace(/[‘’]/g, "'"))
    .replace(/[^a-z0-9'-]+/g, " ")
    .trim()
    .replace(/^'+|'+$/g, "");
}

export function reviewReply(message, number, { data, answers = {} }) {
  const activeGroup = data.groups.find(
    (group) => number >= group.first && number <= group.last,
  );
  const passage = data.passages[activeGroup.passage];
  const passageQuestions = data.groups
    .filter((group) => group.passage === activeGroup.passage)
    .flatMap((group) => group.questions);
  const references = /\b(?:q(?:uestion)?|#)\s*(\d+)\b|第\s*(\d+)\s*题/gi;
  const referenced = [
    ...new Set(
      [...message.normalize("NFKC").matchAll(references)].map((match) =>
        Number(match[1] || match[2]),
      ),
    ),
  ];
  if (
    referenced.some(
      (id) => !passageQuestions.some((question) => question.id === id),
    )
  ) {
    return "这道题在另一篇文章。请切到对应文章再问。";
  }
  if (referenced.length > 1)
    return "可以问同一篇里的其他题，请一次指定一道题。";
  number = referenced[0] ?? number;
  const entry = data.explanations[number];
  const question = passageQuestions.find((item) => item.id === number);
  const group = data.groups.find(
    (item) => number >= item.first && number <= item.last,
  );
  const articleNotes = passageQuestions.map(
    (item) => data.explanations[item.id],
  );
  const knownTerms = Object.assign(
    {},
    ...articleNotes.map((item) => item.terms),
    entry.terms,
  );
  const example =
    Object.keys(entry.terms)[0] || Object.keys(knownTerms)[0] || "原文中的词";
  const unrecognized = `我暂时没找到这句话对应的解析。你可以贴出想问的英文，或点「原文怎么理解」。例如「${example} 啥意思」。`;
  const prompt = message
    .normalize("NFKC")
    .toLowerCase()
    .replace(references, "")
    .trim()
    .replace(/^[：:,，\s]+|[？?。.!！\s]+$/g, "")
    .replace(/\s+/g, " ");
  const sourceQuestion = prompt.replace(
    /^(?:这(?:一)?道题|这题|本题|当前题)\s*的?\s*(?=原文|这句|证据)/,
    "",
  );
  const evidence = entry.evidence.map(([, excerpt]) => excerpt);
  const cue = [...entry.reason.matchAll(/“([^”]+)”/g)]
    .map((match) => match[1])
    .find((quote) =>
      evidence.some((excerpt) =>
        ` ${reviewPhrase(excerpt)} `.includes(` ${reviewPhrase(quote)} `),
      ),
    );
  const answer = `答案是 ${question.answer}。 ${entry.reason}`;
  const articleSummary = articleNotes.find(
    (item) => item.passageSummary,
  )?.passageSummary;
  if (
    /^(?:这篇(?:文章)?|整篇(?:文章)?|文章|全文)(?:的)?(?:大意(?:是什么)?|主旨(?:是什么)?|讲(?:的是|了)?什么|(?:是)?什么意思|怎么理解)$/.test(
      prompt,
    ) &&
    articleSummary
  )
    return articleSummary;
  if (!prompt && referenced.length) return answer;
  const contrast =
    entry.contrast +
    (cue && !entry.contrast.includes(cue) ? `\n原文定位 · “${cue}”` : "");

  if (
    /^(?:(?:请|能不能|可以|能)?(?:帮我)?)?(?:为什么(?:选这个(?:答案)?|是这个答案|选它|这个答案对|这题(?:对|选这个))?|正确答案|解释(?:一下)?(?:这道题|这题|本题)?(?:吗)?|why|why is this correct|explain(?: this question)?)$/.test(
      prompt,
    )
  )
    return answer;
  if (
    /^(?:为什么(?:我错了|我的答案不对|不选其他(?:选项)?)|易错点|选项对比|why not the others|compare|why is my answer wrong)$/.test(
      prompt,
    )
  )
    return contrast;
  if (
    /^(?:原文在哪(?:里)?|原文证据|定位|答案在哪(?:里)?|where is the evidence|evidence)$/.test(
      prompt,
    )
  )
    return evidence.join("\n\n");
  if (/^(?:关键词|词汇|vocabulary)$/.test(prompt)) {
    const context = reviewPhrase(evidence.join(" ") + " " + question.text);
    const relevant = Object.entries(knownTerms).filter(
      ([word]) =>
        Object.hasOwn(entry.terms, word) ||
        context.includes(reviewPhrase(word)),
    );
    return (relevant.length ? relevant : Object.entries(knownTerms).slice(0, 8))
      .map(([word, meaning]) => `${word} · ${meaning}`)
      .join("\n");
  }
  if (
    /^(?:原文|题干|这题|这道题)?(?:哪里|哪部分|怎么)?(?:对应|同义替换)(?:的|是什么|在哪里)?$/.test(
      prompt,
    )
  )
    return entry.reason;

  const candidate = prompt.match(
    /^(?:为什么(?:不(?:是|选|填)|(?:没|不能)(?:选|填)|是|选|填)?|why (?:not|is it))\s*(.+)$/,
  )?.[1];
  if (candidate && /^[a-z0-9\s’'()£.‘“”"-]+$/.test(candidate)) {
    const option = candidate.replace(/^[“”‘’"'\s]+|[“”‘’"'\s]+$/g, "");
    if (isCorrect(question, { [number]: option })) return answer;
    const validChoice = group.choices?.some(
      (choice) => normalize(choice) === option,
    );
    const userAnswer = normalize(answers[number]);
    const known =
      Object.hasOwn(entry.terms, option) ||
      (" " + reviewPhrase(entry.contrast) + " ").includes(
        " " + reviewPhrase(option) + " ",
      );
    if (option && (validChoice || known || userAnswer === option))
      return contrast;
  }

  if (
    /^(?:请|帮我|能不能|可以)?\s*(?:翻译(?:一下)?(?:这句(?:话)?|原文|证据句)|(?:这句(?:话)?|原文|证据句)(?:怎么理解|(?:是)?什么意思|啥意思|什么含义|怎么翻译|讲的是什么|说的什么)|translate (?:this sentence|the passage|the evidence))$/.test(
      sourceQuestion,
    )
  ) {
    return `原文 · ${evidence.join("\n\n")}\n\n${entry.translation ? "译文 · " + entry.translation : "本题相关句意 · " + entry.reason}`;
  }

  // Read the English phrase within a Chinese question or a common English vocabulary question.
  const english =
    prompt.match(
      /\bwhat (?:does|do) (.+?) (?:mean|refer to|stand for)\b/,
    )?.[1] ||
    prompt.match(/^(?:what (?:is|are)|define|meaning of)\s+(.+)$/)?.[1];
  const meaningQuestion =
    /意思|含义|指代|指什么|指的是|怎么理解|怎么翻译|是什么|什么是|什么来[的着]|区别|差别|对应|是.{0,25}吗$/.test(
      prompt,
    );
  const barePhrase = /^[“”‘’"'a-z][a-z\s'’“-]*[a-z’”"']$/.test(prompt);
  const targets = english
    ? [english]
    : prompt.match(/[a-z][a-z0-9'-]*(?: +[a-z0-9][a-z0-9'-]*)*/g) || [];
  const explanations = [];
  for (const phrase of new Set(targets.map(reviewPhrase))) {
    const short = phrase.replace(/^(?:the|a|an) /, "");
    const target = Object.hasOwn(knownTerms, short) ? short : phrase;
    if (Object.hasOwn(knownTerms, target)) {
      explanations.push(`${target} · ${knownTerms[target]}`);
      continue;
    }
    if ((!english && !meaningQuestion && !barePhrase) || target.length < 3)
      continue;
    const inText = (text) =>
      (" " + reviewPhrase(text) + " ").includes(" " + target + " ");
    const current = [
      ...evidence,
      question.text,
      ...Object.values(question.options || {}),
    ].find(inText);
    const paragraph = current || passage.blocks.find(inText);
    if (paragraph) {
      const sentence =
        paragraph.split(/(?<=[.!?])\s+(?=[A-Z“‘])/).find(inText) || paragraph;
      const context = current ? `\n结合本题 · ${entry.reason}` : "";
      explanations.push(
        `“${target}” 出现在这句里 · ${sentence}${context}\n这个用法暂无单独释义。`,
      );
    }
  }
  return explanations.length ? explanations.join("\n\n") : unrecognized;
}

export const bundledReviewProvider = Object.freeze({ reply: reviewReply });
