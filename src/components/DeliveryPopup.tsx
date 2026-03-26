import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

// TypeScript interfaces as specified in the design
interface DeliveryPopupProps {
  isOpen: boolean;
  orderTotal: number;
  onClose: () => void;
  freeDeliveryThreshold: number;
}

interface DeliveryMessage {
  type: 'free-delivery' | 'delivery-charges';
  title: string;
  content: string;
  icon: string;
  style: 'success' | 'info';
}

// Constants from design document - exact text per requirements 2.2 and 3.2
const DELIVERY_MESSAGES = {
  freeDelivery: {
    type: 'free-delivery' as const,
    title: 'Free Delivery Applied!',
    content: 'Your order qualifies for FREE delivery because your cart value is over $200.',
    icon: '🎉',
    style: 'success' as const
  },
  deliveryCharges: {
    type: 'delivery-charges' as const,
    title: 'Delivery Charges Notice',
    content: 'Your order total is below $200. Delivery charges will be calculated manually and shared with you via email after checkout.',
    icon: '🚚',
    style: 'info' as const
  }
};

// Fallback message for error scenarios
const FALLBACK_MESSAGE: DeliveryMessage = {
  type: 'delivery-charges' as const,
  title: 'Delivery Notice',
  content: 'Delivery charges will be calculated and shared with you via email after checkout.',
  icon: '📦',
  style: 'info' as const
};

const DeliveryPopup: React.FC<DeliveryPopupProps> = ({
  isOpen,
  orderTotal,
  onClose,
  freeDeliveryThreshold
}) => {
  // Determine which message to display based on order total with error handling
  const getMessage = (): DeliveryMessage => {
    try {
      // Validate inputs
      if (typeof orderTotal !== 'number' || isNaN(orderTotal) || orderTotal < 0) {
        console.error('[DeliveryPopup] Invalid order total:', orderTotal);
        return FALLBACK_MESSAGE;
      }

      if (typeof freeDeliveryThreshold !== 'number' || isNaN(freeDeliveryThreshold) || freeDeliveryThreshold < 0) {
        console.error('[DeliveryPopup] Invalid free delivery threshold:', freeDeliveryThreshold);
        return FALLBACK_MESSAGE;
      }

      // Select appropriate message
      const selectedMessage = orderTotal >= freeDeliveryThreshold 
        ? DELIVERY_MESSAGES.freeDelivery 
        : DELIVERY_MESSAGES.deliveryCharges;

      // Validate message content
      if (!selectedMessage || !selectedMessage.title || !selectedMessage.content) {
        console.error('[DeliveryPopup] Missing or malformed message content:', selectedMessage);
        return FALLBACK_MESSAGE;
      }

      return selectedMessage;
    } catch (error) {
      console.error('[DeliveryPopup] Error determining message:', error);
      return FALLBACK_MESSAGE;
    }
  };

  const message = getMessage();

  // Handle outside click by using the Dialog's built-in onOpenChange
  const handleOpenChange = (open: boolean) => {
    try {
      if (!open) {
        onClose();
      }
    } catch (error) {
      console.error('[DeliveryPopup] Error handling popup close:', error);
      // Ensure onClose is called even if there's an error
      try {
        onClose();
      } catch (fallbackError) {
        console.error('[DeliveryPopup] Critical error in onClose callback:', fallbackError);
      }
    }
  };

  // Safe close handler with error handling
  const handleCloseClick = () => {
    try {
      onClose();
    } catch (error) {
      console.error('[DeliveryPopup] Error in close button handler:', error);
    }
  };

  // Wrap render in error boundary logic
  try {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent 
          className="sm:max-w-md w-[95vw] max-w-[450px]"
          aria-describedby="delivery-popup-description"
        >
          <DialogHeader>
            <DialogTitle 
              className={`flex items-center gap-2 text-lg sm:text-xl ${
                message.style === 'success' 
                  ? 'text-green-700 dark:text-green-400' 
                  : 'text-blue-700 dark:text-blue-400'
              }`}
              aria-label={`${message.icon} ${message.title}`}
            >
              <span className="text-2xl" role="img" aria-label={message.style === 'success' ? 'celebration' : 'delivery truck'}>
                {message.icon}
              </span>
              {message.title}
            </DialogTitle>
            <DialogDescription 
              id="delivery-popup-description"
              className="text-left mt-3 text-sm sm:text-base"
            >
              {message.content}
            </DialogDescription>
          </DialogHeader>
          
          {/* Custom close button for better UX with accessibility */}
          <div className="flex justify-end mt-4">
            <Button 
              onClick={handleCloseClick}
              className={`w-full sm:w-auto ${
                message.style === 'success'
                  ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                  : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
              } text-white focus:ring-2 focus:ring-offset-2`}
              aria-label="Continue to payment"
              autoFocus
            >
              Continue to Payment
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  } catch (error) {
    console.error('[DeliveryPopup] Critical rendering error:', error);
    // Return null to prevent crash, parent component will handle fallback
    return null;
  }
};

export default DeliveryPopup;