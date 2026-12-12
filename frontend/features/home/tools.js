/** Homepage tool carousel; registration data comes from config/study-tools.js. */
export function createStudyToolsFeature(window, tools, books) {
  const { document, location } = window;
  const $ = (selector) => document.querySelector(selector);
  if (!tools.length) throw new TypeError("Register at least one study tool");
  const features = tools.map((tool) => ({ ...tool }));
  const paperTool = features.find((tool) => tool.id === "papers");
  if (paperTool) paperTool.sub = `Cambridge ${books[0]}–${books.at(-1)}`;
  let featureIndex = Math.max(
    0,
    features.findIndex((tool) => tool.id === "papers"),
  );
  function relativeIndex(index, active, count) {
    let d = (index - active + count) % count;
    if (d > count / 2) d -= count;
    return d;
  }
  function featureRender() {
    [...$("#feature-cards").children].forEach((card, i) => {
      const distance = Math.abs(relativeIndex(i, featureIndex, features.length));
      card.hidden = distance > 2;
      card.style.visibility = card.hidden ? "hidden" : "visible";
      card.classList.toggle("is-active", i === featureIndex);
      card.setAttribute("aria-pressed", String(i === featureIndex));
    });
    [...$("#feature-dots").children].forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === featureIndex)),
    );
    const f = features[featureIndex];
    $("#feature-title").textContent = f.title;
    $("#feature-description").textContent = f.description;
    $("#feature-open").hidden = !f.ready;
    $("#feature-planned").hidden = f.ready;
    $("#feature-open").href = f.href || "#library";
    $("#feature-open").firstChild.textContent =
      (f.actionLabel || "Open tool") + " ";
  }
  features.forEach((f, i) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "feature-card";
    card.dataset.feature = f.id;
    card.setAttribute(
      "aria-label",
      f.title + (f.ready ? " — available" : " — coming soon"),
    );
    card.innerHTML = `<img class="feature-image" src="assets/${f.image}" alt="" draggable="false"><span class="feature-label"><span class="feature-name">${f.shortTitle || f.title}</span><span class="feature-meta">${f.ready ? f.sub : "Coming soon"}</span></span>`;
    card.onclick = () => {
      if (featureIndex === i && f.ready) location.href = f.href || "#library";
      else {
        featureIndex = i;
        featureRender();
      }
    };
    $("#feature-cards").append(card);
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", "Select " + f.title);
    dot.onclick = () => {
      featureIndex = i;
      featureRender();
    };
    $("#feature-dots").append(dot);
  });
  $("#feature-prev").onclick = () => {
    featureIndex = (featureIndex + features.length - 1) % features.length;
    featureRender();
  };
  $("#feature-next").onclick = () => {
    featureIndex = (featureIndex + 1) % features.length;
    featureRender();
  };
  return { render: featureRender };
}
