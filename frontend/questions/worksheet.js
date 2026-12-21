export const worksheetRenderer = Object.freeze({
  supports: (group) => Boolean(group.worksheet?.length),
  render: ({ group, active, worksheetMarkup }) => {
    const worksheet = worksheetMarkup(group, active);
    if (!group.sourceImage) return worksheet;
    return `<div class="worksheet-with-source"><figure class="worksheet-source">
      <img src="data:image/jpeg;base64,${group.sourceImage}" alt="Original layout for questions ${group.first}–${group.last}">
      </figure>${worksheet}</div>`;
  },
});
