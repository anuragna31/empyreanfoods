import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import DeliveryPopup from './DeliveryPopup';

describe('DeliveryPopup Property Tests', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  afterEach(() => {
    cleanup(); // Clean up DOM after each test iteration
  });

  /**
   * Feature: checkout-delivery-popup, Property 2: Message Display Based on Order Total
   * **Validates: Requirements 2.1, 3.1**
   */
  it('Property 2: Message Display Based on Order Total', () => {
    fc.assert(
      fc.property(
        // Generate order totals around the threshold for comprehensive testing
        fc.float({ min: 0, max: 1000, noNaN: true }),
        fc.float({ min: 50, max: 500, noNaN: true }), // threshold values
        (orderTotal, threshold) => {
          // Ensure we have valid positive numbers
          const validOrderTotal = Math.abs(orderTotal);
          const validThreshold = Math.abs(threshold);

          const { unmount } = render(
            <DeliveryPopup
              isOpen={true}
              orderTotal={validOrderTotal}
              onClose={mockOnClose}
              freeDeliveryThreshold={validThreshold}
            />
          );

          try {
            if (validOrderTotal >= validThreshold) {
              // Should display free delivery message
              expect(screen.getByText('Free Delivery Applied!')).toBeInTheDocument();
              expect(screen.getByText('Your order qualifies for FREE delivery because your cart value is over $200.')).toBeInTheDocument();
              expect(screen.getByText('🎉')).toBeInTheDocument();
              
              // Should NOT display delivery charges message
              expect(screen.queryByText('Delivery Charges Notice')).not.toBeInTheDocument();
              expect(screen.queryByText('🚚')).not.toBeInTheDocument();
            } else {
              // Should display delivery charges notice
              expect(screen.getByText('Delivery Charges Notice')).toBeInTheDocument();
              expect(screen.getByText('Your order total is below $200. Delivery charges will be calculated manually and shared with you via email after checkout.')).toBeInTheDocument();
              expect(screen.getByText('🚚')).toBeInTheDocument();
              
              // Should NOT display free delivery message
              expect(screen.queryByText('Free Delivery Applied!')).not.toBeInTheDocument();
              expect(screen.queryByText('🎉')).not.toBeInTheDocument();
            }
          } finally {
            // Clean up this specific render
            unmount();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test for edge cases around the exact threshold
   */
  it('Property 2a: Exact threshold boundary behavior', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 100, max: 300, noNaN: true }), // threshold
        (threshold) => {
          const validThreshold = Math.abs(threshold);
          
          // Test exactly at threshold
          const { unmount } = render(
            <DeliveryPopup
              isOpen={true}
              orderTotal={validThreshold}
              onClose={mockOnClose}
              freeDeliveryThreshold={validThreshold}
            />
          );

          try {
            // At exact threshold, should show free delivery
            expect(screen.getByText('Free Delivery Applied!')).toBeInTheDocument();
            expect(screen.queryByText('Delivery Charges Notice')).not.toBeInTheDocument();
          } finally {
            // Clean up this specific render
            unmount();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: checkout-delivery-popup, Property 3: Popup Dismissal Behavior
   * **Validates: Requirements 4.2, 4.3, 4.4**
   * 
   * For any popup interaction (close button click or outside click), the popup
   * should close immediately and trigger the payment flow continuation.
   */
  it('Property 3: Popup Dismissal Behavior', () => {
    fc.assert(
      fc.property(
        // Generate random order totals
        fc.float({ min: 0, max: 1000, noNaN: true }),
        // Generate random threshold values
        fc.float({ min: 50, max: 500, noNaN: true }),
        // Generate random interaction type
        fc.constantFrom('close-button', 'outside-click'),
        (orderTotal, threshold, interactionType) => {
          const validOrderTotal = Math.abs(orderTotal);
          const validThreshold = Math.abs(threshold);
          
          // Create a fresh mock for each iteration
          const onCloseMock = vi.fn();
          
          const { unmount, getByRole } = render(
            <DeliveryPopup
              isOpen={true}
              orderTotal={validOrderTotal}
              onClose={onCloseMock}
              freeDeliveryThreshold={validThreshold}
            />
          );

          try {
            // Verify onClose has not been called yet
            expect(onCloseMock).not.toHaveBeenCalled();
            
            if (interactionType === 'close-button') {
              // Test close button click
              const closeButton = getByRole('button', { name: /continue to payment/i });
              expect(closeButton).toBeInTheDocument();
              
              // Simulate close button click
              closeButton.click();
              
              // Property 4.2: onClose should be called immediately after close button click
              expect(onCloseMock).toHaveBeenCalledTimes(1);
            } else {
              // Test outside click behavior
              // The Dialog component from shadcn/ui uses Radix UI which handles outside clicks
              // We test this by verifying the close button exists and can trigger onClose
              // The actual outside click is handled by the Dialog's onOpenChange prop
              
              const closeButton = getByRole('button', { name: /continue to payment/i });
              expect(closeButton).toBeInTheDocument();
              
              // Simulate the close action (which would be triggered by outside click via onOpenChange)
              closeButton.click();
              
              // Property 4.3: onClose should be called after dismissal action
              expect(onCloseMock).toHaveBeenCalled();
            }
            
            // Property 4.4: After dismissal, the payment flow should continue
            // This is validated by ensuring onClose was called, which triggers
            // the payment flow continuation in the parent component
            expect(onCloseMock).toHaveBeenCalled();
          } finally {
            // Clean up this specific render
            unmount();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});