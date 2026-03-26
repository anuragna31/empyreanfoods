import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, CreditCard, Truck, Store } from 'lucide-react';
import { PayPalButtons, usePayPalScriptReducer } from "@paypal/react-paypal-js";
import api from '@/lib/api';
import { getApiErrorMessage } from '@/lib/utils';
import DeliveryPopup from '@/components/DeliveryPopup';

interface Profile {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address_line_1: string;
    address_line_2: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
}

const PayPalButtonGuard = (props: any) => {
    const [{ isResolved }] = usePayPalScriptReducer();

    if (!isResolved) {
        return (
            <div className="mt-4 text-center text-sm text-muted-foreground">
                Loading PayPal…
            </div>
        );
    }

    return <PayPalButtons {...props} />;
};



const Checkout = () => {
    const navigate = useNavigate();
    const { cartItems, totalPrice, clearCart } = useCart();
    const { user, userRole } = useAuth();
    const { toast } = useToast();

    const [profile, setProfile] = useState<Profile | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
    const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
    const [shippingInfo, setShippingInfo] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'Australia'
    });
    const [processing, setProcessing] = useState(false);
    const [showDeliveryPopup, setShowDeliveryPopup] = useState(false);
    const [pendingPayment, setPendingPayment] = useState(false);
    const [loadPayPal, setLoadPayPal] = useState(false);

    const FREE_DELIVERY_THRESHOLD = 200;

    /** ✅ SINGLE SOURCE OF TRUTH FOR PRICE (ADDED) */
    const getItemUnitPrice = (item: any) => {
        const isWholesaler = userRole === 'wholesaler';
        if (item.variant) {
            if (isWholesaler && item.variant.wholesale_price) {
                return Number(item.variant.wholesale_price);
            }
            return Number(item.variant.retail_price ?? item.product?.price ?? 0);
        }
        return Number(item.product?.price ?? 0);
    };

    // Calculate GST based on per-product GST settings from product array
    const calculateGST = () => {
        let totalGST = 0;
        cartItems.forEach(item => {
            if (!item.product || item.product.gst !== 1) return;
            const gstPercentage = Number(item.product.gst_amount ?? 0);
            if (!gstPercentage) return;
            const lineTotal = getItemUnitPrice(item) * item.quantity;
            totalGST += lineTotal * (gstPercentage / 100);
        });
        return totalGST;
    };

    const gstAmount = calculateGST();
    // const shippingCost = 10;
    const finalTotal = totalPrice + gstAmount;

    useEffect(() => {
        if (cartItems.length === 0) {
            navigate('/');
            return;
        }

        if (user) {
            fetchProfile();
        }
    }, [user, cartItems.length, navigate]);

    useEffect(() => {
        setPendingPayment(false);
    }, [paymentMethod, cartItems.length, deliveryMethod]);



    const fetchProfile = async () => {
        if (!user) return;

        try {
            const data = await api.getProfile();
            if (data) {
                setProfile(data);
                setShippingInfo({
                    firstName: data.first_name || '',
                    lastName: data.last_name || '',
                    email: data.email || user.email || '',
                    phone: data.phone || '',
                    addressLine1: data.address_line_1 || '',
                    addressLine2: data.address_line_2 || '',
                    city: data.city || '',
                    state: data.state || '',
                    postalCode: data.postal_code || '',
                    country: data.country || 'Australia'
                });
            } else {
                setShippingInfo(prev => ({ ...prev, email: user.email || '' }));
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setShippingInfo(prev => ({ ...prev, [field]: value }));
        if (!user && field === 'email') {
            try {
                localStorage.setItem('guestEmail', value);
            } catch (e) {
                // ignore storage errors
                console.error('Error saving guest email to localStorage:', e);
            }
        }
    };

    // inside Checkout.tsx (replace existing handlePayment)
    const handlePayment = async () => {
        try {
            // Show popup only for delivery method before proceeding with payment
            if (deliveryMethod === 'delivery' && !pendingPayment) {
                setShowDeliveryPopup(true);
                setPendingPayment(true);
                return;
            }

            // If pickup is selected or popup has been closed, proceed with payment
            await proceedWithPayment();
        } catch (error) {
            console.error('[Checkout] Error in handlePayment:', error);
            // Fallback: proceed with payment even if popup logic fails
            try {
                await proceedWithPayment();
            } catch (fallbackError) {
                console.error('[Checkout] Critical error in payment fallback:', fallbackError);
                toast({
                    title: "Error",
                    description: getApiErrorMessage(fallbackError, "Failed to initiate payment. Please try again."),
                    variant: "destructive"
                });
                setProcessing(false);
            }
        }
    };

    const proceedWithPayment = async () => {
        setProcessing(true);

        try {
            let profileId: number | null = null; // profile_id for logged in user
            let guestId: number | null = null;   // guest_id for guest users
            if (user) {
                profileId = user.id;
                if (!profile) {
                    await api.updateProfile({
                        first_name: shippingInfo.firstName,
                        last_name: shippingInfo.lastName,
                        email: shippingInfo.email,
                        phone: shippingInfo.phone,
                        address_line_1: shippingInfo.addressLine1,
                        address_line_2: shippingInfo.addressLine2,
                        city: shippingInfo.city,
                        state: shippingInfo.state,
                        postal_code: shippingInfo.postalCode,
                        country: shippingInfo.country
                    });
                }
            } else {
                // Guest checkout: create guest details on backend and get guest id.
                const guestRes = await api.createGuestDetails({
                    first_name: shippingInfo.firstName,
                    last_name: shippingInfo.lastName,
                    email: shippingInfo.email,
                    phone: shippingInfo.phone,
                    address_line_1: shippingInfo.addressLine1,
                    address_line_2: shippingInfo.addressLine2,
                    city: shippingInfo.city,
                    state: shippingInfo.state,
                    postal_code: shippingInfo.postalCode,
                    country: shippingInfo.country
                });

                if (!guestRes || !guestRes.guest_details.id) {
                    throw new Error('Failed to create guest details');
                }
                guestId = guestRes.guest_details.id;
                localStorage.setItem('guestId', guestId.toString());
            }

            // Prepare cart items for Stripe (same logic as before)
            const cartItemsForStripe = cartItems.map(item => ({
                product_id: item.product_id,
                variant_id: item.variant_id,
                quantity: item.quantity,
                price: getItemUnitPrice(item), // ✅ FIX
                product: {
                    name: item.product?.name ?? 'Product',
                    image_url: item.product?.image_url ?? ''
                }
            }));

            // Create Stripe payment session — pass profile_id or guest_id
            const payload: any = {
                cart_items: cartItemsForStripe,
                shippingAddress: {
                    first_name: shippingInfo.firstName,
                    last_name: shippingInfo.lastName,
                    email: shippingInfo.email,
                    phone: shippingInfo.phone,
                    address_line_1: shippingInfo.addressLine1,
                    address_line_2: shippingInfo.addressLine2,
                    city: shippingInfo.city,
                    state: shippingInfo.state,
                    postal_code: shippingInfo.postalCode,
                    country: shippingInfo.country
                },
                delivery_method: deliveryMethod
            };
            if (profileId) payload.profile_id = profileId;
            if (guestId) payload.guest_id = guestId;
            if (!user) {
                const guestId = localStorage.getItem('guestId');
                const guestToken = localStorage.getItem('guestToken');
                if (guestId) payload.guest_id = Number(guestId);
                else if (guestToken) payload.guest_token = guestToken;
            }

            //const data = await api.createPaymentSession(payload);

            if (paymentMethod === 'stripe') {
                const data = await api.createPaymentSession({
                    cartItems: payload.cart_items,
                    shippingAddress: payload.shippingAddress,
                    guest_id: payload.guest_id,
                    totalAmount: finalTotal,
                    deliveryMethod: deliveryMethod
                });
                if (data?.url) {
                    // clearCart();
                    // Optionally clear guestCart only after redirect if you want
                    // localStorage.removeItem('guestCart');
                    window.location.href = data.url;
                } else {
                    toast({
                        title: "Stripe selected",
                        description: "Please use the Credit/Debit Card button to complete payment.",
                    });
                }
            } else {
                const res = await api.createPaypalPayment({
                    cartItems: payload.cart_items,
                    shippingAddress: payload.shippingAddress,
                    guest_id: payload.guest_id,
                    totalAmount: finalTotal,
                    deliveryMethod: deliveryMethod
                });
                if (res?.paypal_order_id && res?.link) {
                    const approveLink = res.link.find((l: any) => l.rel === 'approve');
                    window.location.href = approveLink.href;
                } else {
                    toast({
                        title: "Paypal selected",
                        description: "Please use the Paypal button to complete payment.",
                    });
                }
            }
        } catch (error) {
            console.error('Error creating payment:', error);
            toast({
                title: "Error",
                description: getApiErrorMessage(error, "Failed to initiate payment. Please try again."),
                variant: "destructive"
            });
            setProcessing(false);
        }
    };

    const handlePopupClose = () => {
        try {
            setShowDeliveryPopup(false);
            // Proceed with payment after popup is closed
            proceedWithPayment();
        } catch (error) {
            console.error('[Checkout] Error in handlePopupClose:', error);
            // Ensure popup is closed and payment proceeds even on error
            setShowDeliveryPopup(false);
            try {
                proceedWithPayment();
            } catch (fallbackError) {
                console.error('[Checkout] Critical error in popup close fallback:', fallbackError);
                toast({
                    title: "Error",
                    description: getApiErrorMessage(fallbackError, "Failed to proceed with payment. Please try again."),
                    variant: "destructive"
                });
                setProcessing(false);
                setPendingPayment(false);
            }
        }
    };

    // Check if any cart items have GST enabled on the product
    const hasGSTItems = cartItems.some(item => item.product?.gst === 1);

    // ================= ONLY PAYPAL ADDITIONS =================

    // helper – no UI impact
    const buildPaypalPayload = (
        cartItems: any[],
        shippingInfo: any,
        finalTotal: number,
        user: any,
        deliveryMethod: string,
        guestId: number | null
    ) => ({
        cartItems: cartItems.map(item => ({
            product_id: item.product_id,
            variant_id: item.variant_id,
            quantity: item.quantity,
            price: getItemUnitPrice(item), // ✅ FIX
            product: {
                name: item.product?.name ?? 'Product',
                image_url: item.product?.image_url ?? ''
            }
        })),
        shippingAddress: {
            first_name: shippingInfo.firstName,
            last_name: shippingInfo.lastName,
            email: shippingInfo.email,
            phone: shippingInfo.phone,
            address_line_1: shippingInfo.addressLine1,
            address_line_2: shippingInfo.addressLine2,
            city: shippingInfo.city,
            state: shippingInfo.state,
            postal_code: shippingInfo.postalCode,
            country: shippingInfo.country
        },
        guest_id: user ? null : Number(localStorage.getItem('guestId')) || null,
        totalAmount: finalTotal,
        deliveryMethod
    });


    const isFormValid =
        !!shippingInfo.firstName &&
        !!shippingInfo.lastName &&
        !!shippingInfo.email &&
        !!shippingInfo.addressLine1 &&
        !!shippingInfo.city &&
        !!shippingInfo.state &&
        !!shippingInfo.postalCode &&
        !processing;

    const ensureGuestId = async (): Promise<number | null> => {
        if (user) return null;

        const existingGuestId = localStorage.getItem('guestId');
        if (existingGuestId) {
            return Number(existingGuestId);
        }

        const guestRes = await api.createGuestDetails({
            first_name: shippingInfo.firstName,
            last_name: shippingInfo.lastName,
            email: shippingInfo.email,
            phone: shippingInfo.phone,
            address_line_1: shippingInfo.addressLine1,
            address_line_2: shippingInfo.addressLine2,
            city: shippingInfo.city,
            state: shippingInfo.state,
            postal_code: shippingInfo.postalCode,
            country: shippingInfo.country
        });

        if (!guestRes?.guest_details?.id) {
            throw new Error('Failed to create guest');
        }

        localStorage.setItem('guestId', guestRes.guest_details.id.toString());
        return guestRes.guest_details.id;
    };



    return (
        <div className="min-h-screen py-4 sm:py-8">
            {/* Wrap DeliveryPopup in error boundary logic */}
            {(() => {
                try {
                    return (
                        <DeliveryPopup
                            isOpen={showDeliveryPopup}
                            orderTotal={totalPrice}
                            onClose={handlePopupClose}
                            freeDeliveryThreshold={FREE_DELIVERY_THRESHOLD}
                        />
                    );
                } catch (error) {
                    console.error('[Checkout] Error rendering DeliveryPopup:', error);
                    // If popup fails to render, close it and allow payment to proceed
                    if (showDeliveryPopup) {
                        setShowDeliveryPopup(false);
                        if (pendingPayment) {
                            proceedWithPayment().catch(err => {
                                console.error('[Checkout] Error in fallback payment:', err);
                            });
                        }
                    }
                    return null;
                }
            })()}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(-1)}
                    className="mb-6 flex items-center gap-2"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </Button>

                <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Checkout</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                    {/* Shipping Information */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Shipping Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="firstName" > First Name </Label>
                                        < Input
                                            id="firstName"
                                            value={shippingInfo.firstName}
                                            onChange={(e) => handleInputChange('firstName', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="lastName" > Last Name </Label>
                                        < Input
                                            id="lastName"
                                            value={shippingInfo.lastName}
                                            onChange={(e) => handleInputChange('lastName', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={shippingInfo.email}
                                        onChange={(e) => handleInputChange('email', e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        value={shippingInfo.phone}
                                        onChange={(e) => handleInputChange('phone', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="address1">Address Line 1</Label>
                                    <Input
                                        id="address1"
                                        value={shippingInfo.addressLine1}
                                        onChange={(e) => handleInputChange('addressLine1', e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="address2">Address Line 2 (Optional)</Label>
                                    <Input
                                        id="address2"
                                        value={shippingInfo.addressLine2}
                                        onChange={(e) => handleInputChange('addressLine2', e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <Label htmlFor="city">City</Label>
                                        <Input
                                            id="city"
                                            value={shippingInfo.city}
                                            onChange={(e) => handleInputChange('city', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="state">State</Label>
                                        <Input
                                            id="state"
                                            value={shippingInfo.state}
                                            onChange={(e) => handleInputChange('state', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="postal">Postal Code</Label>
                                        <Input
                                            id="postal"
                                            value={shippingInfo.postalCode}
                                            onChange={(e) => handleInputChange('postalCode', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Delivery Method Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Delivery Method</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <RadioGroup
                                    value={deliveryMethod}
                                    onValueChange={(value) => setDeliveryMethod(value as 'delivery' | 'pickup')}
                                    className="space-y-3"
                                >
                                    <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                                        <RadioGroupItem value="delivery" id="delivery" />
                                        <Label htmlFor="delivery" className="flex items-center gap-3 cursor-pointer flex-1">
                                            <div className="flex items-center gap-2">
                                                <Truck className="h-5 w-5" />
                                                <span className="font-medium">Delivery</span>
                                            </div>
                                            <span className="text-sm text-muted-foreground ml-auto">
                                                Home delivery with delivery charges
                                            </span>
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                                        <RadioGroupItem value="pickup" id="pickup" />
                                        <Label htmlFor="pickup" className="flex items-center gap-3 cursor-pointer flex-1">
                                            <div className="flex items-center gap-2">
                                                <Store className="h-5 w-5" />
                                                <span className="font-medium">Pickup</span>
                                            </div>
                                            <span className="text-sm text-muted-foreground ml-auto">
                                                Collect from store - no delivery charges
                                            </span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </CardContent>
                        </Card>

                        {/* Payment Method Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Payment Method</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <RadioGroup
                                    value={paymentMethod}
                                    onValueChange={(value) => setPaymentMethod(value as 'stripe' | 'paypal')}
                                    className="space-y-3"
                                >
                                    <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors" >
                                        <RadioGroupItem value="stripe" id="stripe" />
                                        <Label htmlFor="stripe" className="flex items-center gap-3 cursor-pointer flex-1" >
                                            <div className="flex items-center gap-2" >
                                                <CreditCard className="h-5 w-5" />
                                                <span className="font-medium" > Credit / Debit Card </span>
                                            </div>
                                            <span className="text-sm text-muted-foreground ml-auto" > Powered by Stripe </span>
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                                        <RadioGroupItem value="paypal" id="paypal" />
                                        <Label htmlFor="paypal" className="flex items-center gap-3 cursor-pointer flex-1">
                                            <div className="flex items-center gap-2">
                                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.771.771 0 0 1 .76-.654h6.403c2.124 0 3.808.544 4.81 1.552.958.963 1.33 2.326 1.085 3.947-.009.063-.018.126-.028.189a8.07 8.07 0 0 1-.192 1.03c-.776 3.025-3.13 4.216-6.216 4.216H9.572a.95.95 0 0 0-.937.803l-.838 5.318-.298 1.89a.5.5 0 0 1-.421.326z" />
                                                    <path d="M19.429 7.684c-.033.193-.073.39-.119.59-.916 3.573-3.707 4.726-7.373 4.726h-1.865a.905.905 0 0 0-.894.764l-.954 6.05-.27 1.715a.474.474 0 0 0 .468.55h3.284a.795.795 0 0 0 .785-.672l.032-.168.62-3.94.04-.218a.795.795 0 0 1 .784-.672h.494c3.199 0 5.703-1.3 6.434-5.06.305-1.572.147-2.883-.66-3.805a3.154 3.154 0 0 0-.826-.66z" />
                                                </svg>
                                                <span className="font-medium">PayPal</span>
                                            </div>
                                            <span className="text-sm text-muted-foreground ml-auto">Fast & Secure</span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:sticky lg:top-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {cartItems.map((item) => {
                                    if (!item.product) return null;
                                    const isGSTApplicable = item.product.gst === 1;
                                    const isWholesaler = userRole === 'wholesaler';
                                    const unitPrice =
                                        item.variant
                                            ? (isWholesaler && item.variant.wholesale_price
                                                ? item.variant.wholesale_price
                                                : item.variant.retail_price ?? item.product.price)
                                            : item.product.price;

                                    const lineTotal = unitPrice * item.quantity;

                                    return (
                                        <div key={item.id} className="flex justify-between items-center">
                                            <div className="flex-1">
                                                <p className="font-medium text-sm">{item.product.name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {item.variant?.size_label} - Qty: {item.quantity}
                                                    {isGSTApplicable && <span className="text-primary ml-1">(+GST)</span>}
                                                </p>
                                            </div>
                                            <p className="font-medium">${lineTotal.toFixed(2)}</p>
                                        </div>
                                    );
                                })}

                                <Separator />

                                < div className="flex justify-between" >
                                    <span>Subtotal: </span>
                                    < span > ${totalPrice.toFixed(2)} </span>
                                </div>

                                {/* < div className="flex justify-between" >
                                        <span>Shipping: </span>
                                        < span > ${shippingCost.toFixed(2)} </span>
                                    </div> */}

                                {gstAmount > 0 && (
                                    <div className="flex justify-between text-primary">
                                        <span>GST:</span>
                                        <span>${gstAmount.toFixed(2)}</span>
                                    </div>
                                )}

                                {hasGSTItems && (
                                    <p className="text-xs text-muted-foreground">
                                        * GST applies only to items marked with (+GST)
                                    </p>
                                )}

                                <Separator />

                                < div className="flex justify-between font-bold text-lg" >
                                    <span>Total: </span>
                                    < span > ${finalTotal.toFixed(2)} </span>
                                </div>

                                {paymentMethod === 'stripe' && (
                                    <Button
                                        className="w-full mt-6"
                                        onClick={handlePayment}
                                        disabled={processing || !shippingInfo.firstName || !shippingInfo.lastName || !shippingInfo.email || !shippingInfo.addressLine1 || !shippingInfo.city || !shippingInfo.state || !shippingInfo.postalCode}
                                    >
                                        <CreditCard className="h-4 w-4 mr-2" />
                                        {processing ? 'Processing...' : 'Pay with Card'}
                                    </Button>
                                )}

                                {/* ✅ PAYPAL BUTTON ADDED — NO UI REMOVED */}
                                {paymentMethod === 'paypal' && (
                                    <div className="mt-4">
                                        <PayPalButtonGuard
                                            disabled={!isFormValid}
                                            forceReRender={[
                                                isFormValid,
                                                finalTotal,
                                                paymentMethod
                                            ]}
                                            style={{
                                                layout: "vertical",
                                                color: "gold",   // matches your theme
                                                shape: "rect",
                                                label: "paypal",
                                                height: 45
                                            }}
                                            createOrder={async () => {
                                                if (!isFormValid) {
                                                    throw new Error('Form not valid');
                                                }
                                                const guestId = await ensureGuestId();

                                                const res = await api.createPaypalPayment(
                                                    buildPaypalPayload(cartItems, shippingInfo, finalTotal, user, deliveryMethod, guestId)
                                                );
                                                return res.paypal_order_id;
                                            }}
                                            onApprove={async (data: any) => {
                                                try {
                                                    const orderId = data.orderID;
                                                    const res = await api.capturePaypalOrder(orderId);
                                                    if (res?.success === true) {
                                                        clearCart();
                                                        // ✅ SAFE REDIRECT (with fallback delay)
                                                        setTimeout(() => {
                                                            const token = orderId ?? '';
                                                            const payerId = data?.payerID ?? '';

                                                            const redirectUrl = `/payment-success?token=${token}&PayerID=${payerId}`;
                                                            if (redirectUrl.startsWith('/')) {
                                                                navigate(redirectUrl, { replace: true });
                                                            }
                                                        }, 500);

                                                        return;
                                                    }

                                                    throw new Error('Payment not completed');
                                                } catch (err) {
                                                    console.error('PayPal approval error:', err);
                                                    toast({
                                                        title: "PayPal Error",
                                                        description: getApiErrorMessage(err, "Payment failed"),
                                                        variant: "destructive"
                                                    });
                                                }
                                            }}
                                            onError={() => {
                                                toast({
                                                    title: "PayPal Error",
                                                    description: "Payment could not be completed",
                                                    variant: "destructive"
                                                });
                                            }}
                                        />

                                        {!isFormValid && (
                                            <p className="text-xs text-muted-foreground text-center mt-2">
                                                Please fill all required shipping details to continue
                                            </p>
                                        )}
                                    </div>
                                )}

                                < p className="text-xs text-center text-muted-foreground mt-2" >
                                    {user ? `You will be redirected to ${paymentMethod === 'stripe' ? 'Stripe' : 'PayPal'} for secure payment` : 'Guest checkout - No account required'}
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;