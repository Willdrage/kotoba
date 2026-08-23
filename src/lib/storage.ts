// navigator.storage.persist() au premier lancement : réduit le risque
// d'éviction des données par Chrome (contrainte de conception du brief).
export async function ensurePersistence(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
