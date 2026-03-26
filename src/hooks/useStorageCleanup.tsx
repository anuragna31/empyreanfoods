import { useEffect } from 'react';
import { clearLocalStorage, clearSessionStorage, clearCacheStorage, clearIndexedDB } from '@/lib/storageCleanup';

/**
 * Hook that clears all application data when the browser tab or browser is closed
 * Uses pagehide event with event.persisted === false to detect actual tab/browser closure
 * 
 * IMPORTANT: We do NOT use beforeunload, unload, or visibilitychange because:
 * - beforeunload/unload fire on ANY page navigation (including payment redirects)
 * - visibilitychange fires too frequently (payment popup open/close)
 * 
 * We only use pagehide with event.persisted === false, which indicates the page
 * is being unloaded (user closing tab/browser), not just navigating away.
 */
export const useStorageCleanup = () => {
    useEffect(() => {
        let isCleaningUp = false;

        const handleCleanup = () => {
            // Prevent multiple cleanup calls
            if (isCleaningUp) return;
            isCleaningUp = true;

            try {
                // Clear synchronous storage immediately (most reliable)
                clearLocalStorage();
                clearSessionStorage();

                // Attempt async cleanup (may not complete if page is closing)
                // Use sendBeacon or setTimeout to ensure it runs
                if (navigator.sendBeacon) {
                    // For browsers that support sendBeacon, we can't use it for storage
                    // but we can ensure sync operations complete
                }

                // Try to clear async storage (best effort)
                clearCacheStorage().catch(() => {
                    // Ignore errors during cleanup
                });
                clearIndexedDB().catch(() => {
                    // Ignore errors during cleanup
                });
            } catch (error) {
                // Silently fail during cleanup
                console.error('Error during storage cleanup:', error);
            }
        };

        // Handle page hide - most reliable for detecting actual tab/browser closure
        // event.persisted === false means the page is being unloaded, not just hidden
        const handlePageHide = (event: PageTransitionEvent) => {
            // If page is being unloaded (not just hidden by tab switching)
            if (event.persisted === false) {
                handleCleanup();
            }
        };

        // Add event listener with capture phase for better reliability
        document.addEventListener('pagehide', handlePageHide, { capture: true });

        // Cleanup function to remove event listeners
        return () => {
            document.removeEventListener('pagehide', handlePageHide, { capture: true });
        };
    }, []);
};
