/** Read-only storage port for catalog and bookshelf progress. Never repairs or writes records. */
export function createProgressRepository(storage) {
  return {
    read(key) {
      try {
        return JSON.parse(storage.getItem(key));
      } catch {
        return null;
      }
    },
  };
}
