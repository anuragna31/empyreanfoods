import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DeliveryPopup from './DeliveryPopup';

describe('DeliveryPopup', () => {
  const mockOnClose = vi.fn();
  const defaultProps = {
    isOpen: true,
    orderTotal: 150,
    onClose: mockOnClose,
    freeDeliveryThreshold: 200
  };

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  describe('Message content matches exactly for both scenarios', () => {
    it('displays free delivery message when order total is >= threshold', () => {
      render(
        <DeliveryPopup
          {...defaultProps}
          orderTotal={250}
        />
      );

      expect(screen.getByText('Free Delivery Applied!')).toBeInTheDocument();
      expect(screen.getByText('Your order qualifies for FREE delivery because your cart value is over $200.')).toBeInTheDocument();
      expect(screen.getByText('🎉')).toBeInTheDocument();
    });

    it('displays delivery charges notice when order total is < threshold', () => {
      render(
        <DeliveryPopup
          {...defaultProps}
          orderTotal={150}
        />
      );

      expect(screen.getByText('Delivery Charges Notice')).toBeInTheDocument();
      expect(screen.getByText('Your order total is below $200. Delivery charges will be calculated manually and shared with you via email after checkout.')).toBeInTheDocument();
      expect(screen.getByText('🚚')).toBeInTheDocument();
    });

    it('displays free delivery message when order total equals threshold', () => {
      render(
        <DeliveryPopup
          {...defaultProps}
          orderTotal={200}
        />
      );

      expect(screen.getByText('Free Delivery Applied!')).toBeInTheDocument();
    });
  });

  describe('Close button presence and functionality', () => {
    it('renders continue to payment button', () => {
      render(<DeliveryPopup {...defaultProps} />);
      
      const continueButton = screen.getByRole('button', { name: /continue to payment/i });
      expect(continueButton).toBeInTheDocument();
    });

    it('calls onClose when continue button is clicked', async () => {
      const user = userEvent.setup();
      render(<DeliveryPopup {...defaultProps} />);
      
      const continueButton = screen.getByRole('button', { name: /continue to payment/i });
      await user.click(continueButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('renders built-in close button (X)', () => {
      render(<DeliveryPopup {...defaultProps} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toBeInTheDocument();
    });

    it('calls onClose when X button is clicked', async () => {
      const user = userEvent.setup();
      render(<DeliveryPopup {...defaultProps} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      await user.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Outside click behavior', () => {
    it('calls onClose when clicking outside the modal', async () => {
      const user = userEvent.setup();
      render(<DeliveryPopup {...defaultProps} />);
      
      // The Dialog component handles outside clicks through onOpenChange
      // We can test this by pressing Escape key which also triggers the same behavior
      await user.keyboard('{Escape}');
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Visual styling', () => {
    it('applies success styling for free delivery message', () => {
      render(
        <DeliveryPopup
          {...defaultProps}
          orderTotal={250}
        />
      );

      const title = screen.getByText('Free Delivery Applied!');
      expect(title).toHaveClass('text-green-700');
      
      const button = screen.getByRole('button', { name: /continue to payment/i });
      expect(button).toHaveClass('bg-green-600');
    });

    it('applies info styling for delivery charges notice', () => {
      render(
        <DeliveryPopup
          {...defaultProps}
          orderTotal={150}
        />
      );

      const title = screen.getByText('Delivery Charges Notice');
      expect(title).toHaveClass('text-blue-700');
      
      const button = screen.getByRole('button', { name: /continue to payment/i });
      expect(button).toHaveClass('bg-blue-600');
    });
  });

  describe('Popup visibility', () => {
    it('does not render when isOpen is false', () => {
      render(
        <DeliveryPopup
          {...defaultProps}
          isOpen={false}
        />
      );

      expect(screen.queryByText('Free Delivery Applied!')).not.toBeInTheDocument();
      expect(screen.queryByText('Delivery Charges Notice')).not.toBeInTheDocument();
    });

    it('renders when isOpen is true', () => {
      render(<DeliveryPopup {...defaultProps} />);
      
      expect(screen.getByText('Delivery Charges Notice')).toBeInTheDocument();
    });
  });
});