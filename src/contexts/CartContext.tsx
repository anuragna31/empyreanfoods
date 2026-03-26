import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import api from '@/lib/api';
import { useAuth } from './AuthContext';
import { useToast } from '@/hooks/use-toast';

interface CartItem {
    id: string;
    product_id: string;
    variant_id: string | null;
    quantity: number;
    product: {
        id: string;
        name: string;
        price: number;
        image_url: string;
        in_stock: boolean;
        category_name: string;
        // GST fields come from backend product array
        gst?: number;           // 1 means GST applies, 0 or undefined means no GST
        gst_amount?: number | null; // GST percentage for this product, e.g. 10 for 10%
    } | null;
    variant: {
        id: number;
        size_label: string;
        retail_price: number;
        wholesale_price: number | null;
        in_stock: boolean;
    } | null;
}

interface CartContextType {
    cartItems: CartItem[];
    addToCart: (productId: string, variantId?: string, quantity?: number) => Promise<void>;
    updateQuantity: (variantId: string, quantity: number) => Promise<void>;
    removeFromCart: (variantId: string) => Promise<void>;
    clearCart: () => Promise<void>;
    totalItems: number;
    totalPrice: number;
    loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const { user, userRole } = useAuth();
    const { toast } = useToast();
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(false);

    const resolveItemKey = (variantId?: string | null, productId?: string) =>
        String(variantId || productId || '');

    const findProductIdByKey = (itemKey: string) => {
        const target = cartItems.find(
            (item) => resolveItemKey(item.variant_id, item.product_id) === itemKey
        );
        return target?.product_id || itemKey;
    };

    const getItemPrice = (item: CartItem): number => {
        if (!item.variant) {
            return Number(item.product?.price ?? 0);
        }

        const isWholesaler = userRole === 'wholesaler';

        // For wholesalers, use wholesale_price if it's valid (not null/undefined and > 0)
        if (isWholesaler && item.variant.wholesale_price && item.variant.wholesale_price > 0) {
            return Number(item.variant.wholesale_price);
        }

        // For non-wholesalers or when no valid wholesale price, use retail_price
        return Number(item.variant.retail_price ?? 0);
    };

    // Load cart from localStorage for guest users
    const loadGuestCart = async (): Promise<CartItem[]> => {
        const guestCartJson = localStorage.getItem('guestCart');
        if (!guestCartJson) {
            setCartItems([]);
            return [];
        }

        try {
            const guestCart = JSON.parse(guestCartJson);
            // Enrich guest cart items by fetching product details from API
            const enriched: any[] = [];
            for (const item of guestCart) {
                try {
                    const pRes = await api.getProduct(String(item.product_id));
                    const p = pRes?.product;
                    if (!p) continue;

                    // find matching variant if available
                    const variant = (p.variants || []).find((v: any) => String(v.id) === String(item.variant_id)) || null;

                    enriched.push({
                        id: `guest-${resolveItemKey(item.variant_id, item.product_id)}`,
                        product_id: item.product_id,
                        variant_id: item.variant_id || null,
                        quantity: item.quantity,
                        product: {
                            id: p.id,
                            name: p.name,
                            price: p.price,
                            image_url: p.image,
                            in_stock: p.in_stock,
                            category_name: p.category_name,
                            gst: p.gst,
                            gst_amount: p.gst_amount,
                        },
                        variant: variant ? {
                            id: variant.id,
                            size_label: variant.size_label,
                            retail_price: variant.retail_price ?? 0,
                            wholesale_price: variant.wholesale_price ?? null,
                            in_stock: variant.in_stock ?? true,
                        } : null
                    });
                } catch (e) {
                    console.warn('Failed to load product for guest cart', e);
                }
            }

            const filtered = enriched.filter(i => i.product);
            setCartItems(filtered);
            return filtered;
        } catch (error) {
            console.error('Error loading guest cart:', error);
            setCartItems([]);
            return [];
        }
    };

    const fetchCartItems = async (): Promise<CartItem[]> => {
        if (!user) {
            return await loadGuestCart();
        }
        setLoading(true);
        try {
            const res = await api.getCart();
            const cart = res?.cart || [];
            const formatted = (cart || []).map((item: any) => {
                // Use variant_id from item, fallback to variant.id if available
                const variantId = item.variant_id || (item.variant?.id ? String(item.variant.id) : null);
                const variant = (item.variant || []).find((v: any) => String(v.id)) || null;

                return {
                    id: item.id || `cart-${item.product_id}-${variantId || 'default'}`,
                    product_id: item.product_id,
                    variant_id: variantId,
                    quantity: item.quantity,
                    product: item.product ? {
                        id: item.product.id,
                        name: item.product.name,
                        price: Number(item.product.price ?? 0),
                        image_url: item.product.image,
                        in_stock: item.product.in_stock,
                        category_name: item.product.category_name,
                        gst: item.product.gst,
                        gst_amount: item.product.gst_amount,
                    } : null,
                    variant: variant
                }
            });
            console.log('formatted cart items:', formatted);
            
            const filtered = formatted.filter((it: any) => it.product);
            setCartItems(filtered);
            return filtered;
        } catch (error) {
            console.error('Error fetching cart items:', error);
            return cartItems;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCartItems();
    }, [user, userRole]);

    // Add to cart function
    const addToCart = async (productId: string, variantId?: string, quantity = 1) => {
        const itemKey = resolveItemKey(variantId, productId);

        // If logged in, use backend API
        if (user) {
            try {
                // Check if same product with different variant already exists
                const existingItem = cartItems.find(item => item.product_id === productId);
                
                // If product exists with a different variant, remove the old variant first
                if (existingItem && existingItem.variant_id && variantId && existingItem.variant_id !== variantId) {
                    // Remove the old variant
                    await api.removeFromCart({ product_id: productId, profile_id: user?.id });
                }

                // Add the new variant/product
                await api.addToCart({ product_id: productId, quantity, profile_id: user?.id, variant_id: variantId });

                // Wait for cart to refresh and get updated items
                const updatedCart = await fetchCartItems();

                // Verify the item was actually added to the cart
                const wasAdded = updatedCart.some(item =>
                    resolveItemKey(item.variant_id, item.product_id) === itemKey
                );

                // If not found, wait a bit and retry once (in case of eventual consistency)
                if (!wasAdded) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                    const retryCart = await fetchCartItems();
                    const wasAddedAfterRetry = retryCart.some(item =>
                        resolveItemKey(item.variant_id, item.product_id) === itemKey
                    );

                    if (wasAddedAfterRetry) {
                        toast({ title: "Added to cart", description: "Item has been added to your cart" });
                    } else {
                        // Still show success as the API call succeeded
                        toast({ title: "Added to cart", description: "Item has been added to your cart" });
                    }
                } else {
                    toast({ title: "Added to cart", description: "Item has been added to your cart" });
                }
            } catch (error) {
                console.error('Error adding to cart:', error);
                toast({ title: "Error", description: "Failed to add item to cart", variant: "destructive" });
            }
            return;
        }

        // Guest flow — prefer server sync if we have any guest identity
        try {
            const guestToken = localStorage.getItem('guestToken');
            const guestId = localStorage.getItem('guestId');
            const guestEmail = localStorage.getItem('guestEmail');

            if (guestToken || guestId || guestEmail) {
                // Check if same product with different variant already exists
                const existingItem = cartItems.find(item => item.product_id === productId);
                
                // If product exists with a different variant, remove the old variant first
                if (existingItem && existingItem.variant_id && variantId && existingItem.variant_id !== variantId) {
                    const payload: any = { product_id: productId };
                    if (guestToken) payload.guest_token = guestToken;
                    else if (guestId) payload.guest_id = Number(guestId);
                    if (guestEmail) payload.guest_email = guestEmail;
                    
                    try {
                        await api.removeFromCart(payload);
                    } catch (e) {
                        console.warn('Failed to remove old variant', e);
                    }
                }

                const payload: any = { product_id: productId, quantity, variant_id: variantId };
                if (guestToken) payload.guest_token = guestToken;
                else if (guestId) payload.guest_id = Number(guestId);
                if (guestEmail) payload.guest_email = guestEmail;

                const res = await api.addToCart(payload);

                // Expect CartController to return guest_token and guest_id when creating/using guest
                if (res?.guest_token) localStorage.setItem('guestToken', res.guest_token);
                if (res?.guest_id) localStorage.setItem('guestId', String(res.guest_id));

                // Refresh cart (for authenticated/guest server-backed cart)
                const updatedCart = await fetchCartItems();

                // Verify item was added
                const wasAdded = updatedCart.some(item =>
                    resolveItemKey(item.variant_id, item.product_id) === itemKey
                );

                if (!wasAdded) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                    await fetchCartItems();
                }

                toast({ title: "Added to cart", description: "Item added to your cart" });
                return;
            }

            // No guest identity: fallback to client-side localStorage (existing behavior)
            const guestCartJson = localStorage.getItem('guestCart') || '[]';
            const guestCart = JSON.parse(guestCartJson);
            const existingIndex = guestCart.findIndex((item: any) => item.product_id === productId);

            // If same product with different variant exists, replace it
            if (existingIndex >= 0 && variantId && guestCart[existingIndex].variant_id !== variantId) {
                // Replace the old variant with the new one
                guestCart[existingIndex] = { product_id: productId, variant_id: variantId || null, quantity };
            } else if (existingIndex >= 0) {
                // Same product and variant, just add quantity
                guestCart[existingIndex].quantity += quantity;
            } else {
                // New product
                guestCart.push({ product_id: productId, variant_id: variantId || null, quantity });
            }

            localStorage.setItem('guestCart', JSON.stringify(guestCart));
            await loadGuestCart();

            // For localStorage, we can trust it was added since we just set it
            toast({ title: "Added to cart", description: "Item has been added to your cart" });
        } catch (error) {
            console.error('Error adding to guest cart (server flow):', error);
            toast({ title: "Error", description: "Failed to add item to cart", variant: "destructive" });
        }
    };

    const updateQuantity = async (itemKey: string, quantity: number) => {
        if (quantity <= 0) return;

        if (!user) {
            // Guest user - update localStorage
            try {
                const guestCartJson = localStorage.getItem('guestCart') || '[]';
                const guestCart = JSON.parse(guestCartJson);
                const itemIndex = guestCart.findIndex((item: any) => resolveItemKey(item.variant_id, item.product_id) === itemKey);
                if (itemIndex >= 0) {
                    guestCart[itemIndex].quantity = quantity;
                    localStorage.setItem('guestCart', JSON.stringify(guestCart));
                    await loadGuestCart();
                }
            } catch (error) {
                console.error('Error updating guest cart:', error);
            }
            return;
        }
        try {
            // For logged-in users, find the item and update via API
            const cartItem = cartItems.find(
                (item) => resolveItemKey(item.variant_id, item.product_id) === itemKey
            );
            console.log(cartItem, 'cartimte');
            
            
            if (!cartItem) {
                console.warn('Item not found in cart:', itemKey);
                return;
            }

            const productId = cartItem.product_id;
            const variantId = cartItem.variant.id;
            
            // Remove the old item first if it exists
            if (quantity > 0) {
                // Re-add with new quantity (backend approach)
                await api.addToCart({ product_id: productId, quantity, profile_id: user?.id, variant_id: variantId});
                await fetchCartItems();
            } else {
                // Remove if quantity is 0
                await api.removeFromCart({ product_id: productId, profile_id: user?.id, variant_id: variantId });
                await fetchCartItems();
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            toast({ title: "Error", description: "Failed to update quantity", variant: "destructive" });
        }
    };

    const removeFromCart = async (itemKey: string) => {
        if (!user) {
            // Guest user - remove from localStorage
            try {
                const guestCartJson = localStorage.getItem('guestCart') || '[]';
                const guestCart = JSON.parse(guestCartJson);

                const filtered = guestCart.filter((item: any) => resolveItemKey(item.variant_id, item.product_id) !== itemKey);
                localStorage.setItem('guestCart', JSON.stringify(filtered));
                await loadGuestCart();

                toast({
                    title: "Removed from cart",
                    description: "Item has been removed from your cart"
                });
            } catch (error) {
                console.error('Error removing from guest cart:', error);
            }
            return;
        }
        try {
            // For logged-in users, find the item first
            const cartItem = cartItems.find(
                (item) => resolveItemKey(item.variant_id, item.product_id) === itemKey
            );
            
            if (!cartItem) {
                console.warn('Item not found in cart:', itemKey);
                return;
            }

            const productId = cartItem.product_id;
            await api.removeFromCart({ product_id: productId, profile_id: user?.id, variant_id: cartItem.variant?.id });
            await fetchCartItems();
            toast({ title: "Removed from cart", description: "Item has been removed from your cart" });
        } catch (error) {
            console.error('Error removing from cart:', error);
            toast({ title: "Error", description: "Failed to remove item from cart", variant: "destructive" });
        }
    };

    const clearCart = async () => {
        if (!user) {
            // Guest user - clear localStorage
            localStorage.removeItem('guestCart');
            localStorage.removeItem('guestEmail');
            localStorage.removeItem('guestId');
            setCartItems([]);
            return;
        }
        try {
            // No direct clear endpoint; remove items individually if available
            const items = cartItems || [];
            for (const it of items) {
                try {
                    await api.removeFromCart({ product_id: it.product_id, profile_id: user?.id });
                } catch (e) {
                    // continue
                }
            }
            setCartItems([]);
        } catch (error) {
            console.error('Error clearing cart:', error);
        }
    };

    // Filter out items without product info before calculations
    const validCartItems = cartItems.filter(item => item.product);

    const totalItems = validCartItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = validCartItems.reduce((sum, item) => {
        const itemPrice = getItemPrice(item);
        return sum + (itemPrice * item.quantity);
    }, 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            updateQuantity,
            removeFromCart,
            clearCart,
            totalItems,
            totalPrice,
            loading
        }}>
            {children}
        </CartContext.Provider>
    );
};