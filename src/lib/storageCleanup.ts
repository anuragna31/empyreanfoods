/**
 * Utility functions to clear all application data, cache, and storage
 */

/**
 * Clears all localStorage items
 */
export const clearLocalStorage = (): void => {
    try {
        localStorage.clear();
    } catch (error) {
        console.error('Error clearing localStorage:', error);
    }
};

/**
 * Clears all sessionStorage items
 */
export const clearSessionStorage = (): void => {
    try {
        sessionStorage.clear();
    } catch (error) {
        console.error('Error clearing sessionStorage:', error);
    }
};

/**
 * Clears all cache storage (Cache API)
 */
export const clearCacheStorage = async (): Promise<void> => {
    try {
        if ('caches' in window) {
            const cacheNames = await caches.keys();
            await Promise.all(
                cacheNames.map(cacheName => caches.delete(cacheName))
            );
        }
    } catch (error) {
        console.error('Error clearing cache storage:', error);
    }
};

/**
 * Clears all IndexedDB databases
 */
export const clearIndexedDB = async (): Promise<void> => {
    try {
        if ('indexedDB' in window) {
            // Get all database names
            const databases = await indexedDB.databases();
            await Promise.all(
                databases.map(db => {
                    if (db.name) {
                        return new Promise<void>((resolve, reject) => {
                            const deleteReq = indexedDB.deleteDatabase(db.name!);
                            deleteReq.onsuccess = () => resolve();
                            deleteReq.onerror = () => reject(deleteReq.error);
                            deleteReq.onblocked = () => {
                                // If blocked, wait a bit and try again
                                setTimeout(() => {
                                    const retryReq = indexedDB.deleteDatabase(db.name!);
                                    retryReq.onsuccess = () => resolve();
                                    retryReq.onerror = () => reject(retryReq.error);
                                }, 100);
                            };
                        });
                    }
                })
            );
        }
    } catch (error) {
        console.error('Error clearing IndexedDB:', error);
    }
};

/**
 * Clears all application data including:
 * - localStorage
 * - sessionStorage
 * - Cache Storage
 * - IndexedDB
 */
export const clearAllApplicationData = async (): Promise<void> => {
    try {
        // Clear synchronous storage
        clearLocalStorage();
        clearSessionStorage();

        // Clear asynchronous storage
        await Promise.all([
            clearCacheStorage(),
            clearIndexedDB()
        ]);
    } catch (error) {
        console.error('Error clearing all application data:', error);
    }
};

