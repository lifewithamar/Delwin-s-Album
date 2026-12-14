/* ==========================================================================
   IndexedDB Storage Layer for Delwin's Year One Album
   Stores milestones (including photos & audio clips), wishes, and settings.
   ========================================================================== */

(function attachAlbumDB(global) {
  const DB_NAME = "delwin-year-one-album";
  const DB_VERSION = 1;
  const STORE_STATE = "albumState";
  const STATE_KEY = "primary";

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in global)) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = global.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_STATE)) {
          db.createObjectStore(STORE_STATE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadState() {
    try {
      const db = await openDatabase();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_STATE, "readonly");
        const store = tx.objectStore(STORE_STATE);
        const req = store.get(STATE_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      try {
        const raw = global.localStorage.getItem(DB_NAME);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }
  }

  async function saveState(state) {
    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_STATE, "readwrite");
        const store = tx.objectStore(STORE_STATE);
        const req = store.put(state, STATE_KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      try {
        global.localStorage.setItem(DB_NAME, JSON.stringify(state));
      } catch {
        // Ignore storage quota errors in restricted fallback mode
      }
    }
  }

  global.AlbumDB = {
    loadState,
    saveState
  };
})(window);
