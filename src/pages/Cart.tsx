import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Minus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { log } from 'console';

const Cart = () => {
    const navigate = useNavigate();
    const { cartItems, updateQuantity, removeFromCart, totalPrice, totalItems } = useCart();
    const { user, userRole } = useAuth();
    const [updating, setUpdating] = useState<string | null>(null);

    // Ensure we start at the top of the cart page on mount (fixes mobile showing footer/previous scroll)
    useEffect(() => {
        try {
            window.scrollTo({ top: 0, behavior: 'auto' });
        } catch (e) {
            // no-op in non-browser environments
        }
    }, []);

    const handleQuantityChange = async (itemKey: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            await removeFromCart(itemKey);
            return;
        }

        setUpdating(itemKey);
        await updateQuantity(itemKey, newQuantity);
        setUpdating(null);
    };

    const handleCheckout = () => {
        navigate('/checkout');
    };

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen py-8 sm:py-12 md:py-16">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <Button
                        variant="ghost"
                        onClick={() => navigate('/')}
                        className="mb-6 sm:mb-8 flex items-center gap-2 mx-auto text-sm sm:text-base"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Continue Shopping
                    </Button>

                    <Card className="border-2">
                        <CardContent className="py-12 sm:py-16 md:py-20">
                            <ShoppingBag className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 mx-auto text-muted-foreground mb-4 sm:mb-6" />
                            <h3 className="text-xl sm:text-2xl md:text-3xl font-semibold mb-2 sm:mb-3">Your cart is empty</h3>
                            <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-6 sm:mb-8 max-w-md mx-auto">
                                Add some items to get started with your shopping.
                            </p>
                            <Button onClick={() => navigate('/shop')} size="lg" className="px-6 sm:px-8">
                                Start Shopping
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-4 sm:py-6 md:py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(-1)}
                    className="mb-4 sm:mb-6 flex items-center gap-2 text-sm sm:text-base"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Continue Shopping
                </Button>

                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-6 md:mb-8">Shopping Cart ({totalItems} items)</h1>

                {/* Mobile Order Summary - Show first on mobile */}
                <div className="block lg:hidden mb-6">
                    <Card className="bg-accent/5 border-accent/20">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg">Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between text-sm sm:text-base">
                                <span>Subtotal ({totalItems} items):</span>
                                <span className="font-medium">${Number(totalPrice).toFixed(2)}</span>
                            </div>

                            <Separator />

                            <div className="flex justify-between font-bold text-base sm:text-lg">
                                <span>Total:</span>
                                <span>${Number(totalPrice).toFixed(2)}</span>
                            </div>

                            <Button
                                className="w-full mt-4"
                                onClick={handleCheckout}
                                size="lg"
                            >
                                Proceed to Checkout
                            </Button>

                            <p className="text-xs text-muted-foreground text-center">
                                Secure checkout powered by Stripe
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-3 sm:space-y-4">
                        {cartItems.map((item) => {
                            if (!item.product) return null;
                            const isWholesaler = userRole === 'wholesaler';
                            // Get the correct price: for wholesalers, use wholesale_price if available and valid, otherwise use retail_price
                            const price = item.variant
                                ? (isWholesaler && item.variant.wholesale_price && item.variant.wholesale_price > 0
                                    ? item.variant.wholesale_price
                                    : item.variant.retail_price)
                                : item.product.price;
                            const label = item.variant?.size_label || 'Standard pack';
                            const itemKey = String(item.variant_id || item.product_id);

                            return (
                                <Card key={item.id} className="overflow-hidden">
                                    <CardContent className="p-3 sm:p-4 md:p-6">
                                        <div className="flex flex-col gap-3 sm:gap-4">
                                            {/* Product Image and Basic Info */}
                                            <div className="flex items-start gap-3 sm:gap-4">
                                                <img
                                                    src={item.product.image_url}
                                                    alt={item.product.name}
                                                    className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 object-cover rounded-lg flex-shrink-0"
                                                />

                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-semibold text-sm sm:text-base md:text-lg line-clamp-2">{item.product.name}</h3>
                                                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">{label}</p>
                                                    <p className="text-lg sm:text-xl md:text-2xl font-bold text-accent mt-1 sm:mt-2">
                                                        ${Number(price).toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Quantity Controls and Actions */}
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex items-center space-x-2 sm:space-x-3">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleQuantityChange(itemKey, item.quantity - 1)}
                                                        disabled={updating === itemKey || item.quantity <= 1}
                                                        className="h-8 w-8 sm:h-9 sm:w-9 p-0"
                                                    >
                                                        <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                                                    </Button>

                                                    <span className="w-8 sm:w-10 text-center font-medium text-sm sm:text-base">
                                                        {updating === itemKey ? '...' : item.quantity}
                                                    </span>

                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleQuantityChange(itemKey, item.quantity + 1)}
                                                        disabled={updating === itemKey}
                                                        className="h-8 w-8 sm:h-9 sm:w-9 p-0"
                                                    >
                                                        <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                                                    </Button>
                                                </div>

                                                <div className="flex items-center gap-2 sm:gap-3">
                                                    <div className="text-right">
                                                        <p className="text-sm sm:text-base md:text-lg font-bold">
                                                            ${(Number(price) * item.quantity).toFixed(2)}
                                                        </p>
                                                    </div>

                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeFromCart(itemKey)}
                                                        className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8 sm:h-9 sm:w-9 p-0"
                                                    >
                                                        <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>

                    {/* Desktop Order Summary */}
                    <div className="hidden lg:block lg:sticky lg:top-8 h-fit">
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between">
                                    <span>Subtotal ({totalItems} items):</span>
                                    <span>${Number(totalPrice).toFixed(2)}</span>
                                </div>

                                <Separator />

                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total:</span>
                                    <span>${Number(totalPrice).toFixed(2)}</span>
                                </div>

                                <Button
                                    className="w-full mt-6"
                                    onClick={handleCheckout}
                                >
                                    Proceed to Checkout
                                </Button>

                                <p className="text-xs text-muted-foreground text-center">
                                    Secure checkout powered by Stripe
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;