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
    const stage = $("#feature-stage"),
      w = stage.clientWidth;
    const width = w < 500 ? 188 : 224;
    const spread = Math.min(170, Math.max(40, (w - width * 0.64) / 4 - 6));
    [...$("#feature-cards").children].forEach((card, i) => {
      const d = relativeIndex(i, featureIndex, features.length),
        a = Math.abs(d),
        scale = [1, 0.83, 0.64][Math.min(a, 2)];
      card.style.visibility = a <= 2 ? "visible" : "hidden";
      card.querySelector("h3").textContent =
        d === 0
          ? features[i].title
          : features[i].shortTitle || features[i].title;
      card.style.transform = `translateX(${d * spread}px) scale(${scale}) rotateY(${-Math.sign(d) * (a === 1 ? 14 : 23)}deg)`;
      card.style.zIndex = String(5 - a);
      card.style.setProperty(
        "--label-offset",
        d < 0 ? "-20px" : d > 0 ? "20px" : "0px",
      );
      card.style.opacity = a === 2 ? ".85" : "1";
      card.classList.toggle("is-active", d === 0);
      card.setAttribute("aria-pressed", String(d === 0));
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
    card.innerHTML = `<img class="feature-image" src="assets/${f.image}" alt="" draggable="false"><h3>${f.title}</h3><small>${f.sub}</small><span class="card-badge ${f.ready ? "available" : ""}">${f.ready ? "Available now" : "Coming soon"}</span>`;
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
