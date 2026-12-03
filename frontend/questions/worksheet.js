export const worksheetRenderer = Object.freeze({
  supports: (group) => Boolean(group.worksheet?.length),
  render: ({ group, active, worksheetMarkup }) =>
    worksheetMarkup(group, active),
});
