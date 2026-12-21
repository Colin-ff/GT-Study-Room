import { escapeHtml } from "../shared/html.js";
import { sourceImageDetails, sourceImageIsIllustration } from "./source-image.js";

export const worksheetRenderer = Object.freeze({
  supports: (group) => Boolean(group.worksheet?.length),
  render: ({ group, active, worksheetMarkup }) => {
    const worksheet = worksheetMarkup(group, active);
    const image = sourceImageDetails(group);
    if (!image || !sourceImageIsIllustration(group)) return worksheet;
    const anchor = image.anchor
      ? ` data-source-image-anchor="${escapeHtml(image.anchor)}"`
      : "";
    return `<div class="worksheet-with-source"><figure class="worksheet-source">
      <img data-source-image-role="illustration"${anchor} src="data:image/jpeg;base64,${image.data}" alt="Illustration for questions ${group.first}–${group.last}">
      </figure>${worksheet}</div>`;
  },
});
