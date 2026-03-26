import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, ShoppingCart, Heart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { isValidPrice } from "@/lib/utils";

interface ProductVariant {
    id: number;
    size_label: string;
    size_value: number;
    retail_price: number;
    wholesale_price: number | null;
    in_stock: boolean;
}

interface ProductCardProps {
    product: {
        id: number;
        name: string;
        price: number;
        originalPrice?: number | null;
        image: string;
        rating: number;
        reviews: number;
        reviews_count: number;
        category: string;
        inStock: boolean;
        description: string;
        variants?: ProductVariant[];
    };
    onAddToWishlist: (productId: number) => void;
    addingToWishlist: boolean;
}

const ProductCard = ({ product, onAddToWishlist, addingToWishlist }: ProductCardProps) => {
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { userRole } = useAuth();
    const isWholesaler = userRole === 'wholesaler';
    const [selectedVariant, setSelectedVariant] = useState<string>("");

    // Filter variants based on user role and valid prices
    const variants = useMemo(() => {
        const allVariants = product.variants || [];
        return allVariants.filter((variant) => {
            if (isWholesaler) {
                // For wholesaler: only show variants with valid wholesale price
                return isValidPrice(variant.wholesale_price);
            } else {
                // For normal/guest users: only show variants with valid retail price
                return isValidPrice(variant.retail_price);
            }
        });
    }, [product.variants, isWholesaler]);

    useEffect(() => {
        if (variants.length > 0) {
            setSelectedVariant(String(variants[0].id));
        } else {
            setSelectedVariant("");
        }
    }, [variants, product.id]);

    const getVariantPrice = (variant: ProductVariant) => {
        if (isWholesaler && isValidPrice(variant.wholesale_price)) {
            return Number(variant.wholesale_price);
        }
        return Number(variant.retail_price);
    };

    const selectedVariantData = variants.find(v => String(v.id) === selectedVariant);

    return (
        <Card className="group hover:shadow-premium transition-all duration-300 overflow-hidden border-2 hover:border-accent/20 hover:-translate-y-1">
            <div
                className="relative cursor-pointer"
                onClick={() => navigate(`/product/${product.id}`)}
            >
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 sm:h-56 md:h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground capitalize shadow-md">
                    {product.category}
                </Badge>
                {isWholesaler && (
                    <Badge variant="secondary" className="absolute top-3 right-3 shadow-md">
                        Wholesale
                    </Badge>
                )}
                {!product.inStock && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                        <Badge variant="secondary" className="text-sm shadow-lg">Out of Stock</Badge>
                    </div>
                )}
            </div>

            <CardContent className="p-5">
                <div className="flex items-center mb-2">
                    {[...Array(5)].map((_, i) => (
                        <Star
                            key={i}
                            className={`h-4 w-4 ${i < product.reviews_count
                                ? "fill-accent text-accent"
                                : "text-muted-foreground"
                                }`}
                        />
                    ))}
                    <span className="text-sm text-muted-foreground ml-2">
                        ({product.reviews})
                    </span>
                </div>

                <h3
                    className="font-semibold text-lg mb-3 group-hover:text-primary transition-colors cursor-pointer line-clamp-2 min-h-[3.5rem]"
                    onClick={() => navigate(`/product/${product.id}`)}
                >
                    {product.name}
                </h3>

                <div
                    className="text-sm text-muted-foreground mb-4 line-clamp-2 min-h-[2.5rem]"
                    dangerouslySetInnerHTML={{ __html: product.description }}
                />

                {/* Variant Selector */}
                {variants.length > 0 && (
                    <div className="mb-4">
                        <Select value={selectedVariant} onValueChange={setSelectedVariant}>
                            <SelectTrigger className="w-full h-10 border-2">
                                <SelectValue placeholder="Select size" />
                            </SelectTrigger>
                            <SelectContent className="z-[100]">
                                {variants.map((variant) => {
                                    const price = getVariantPrice(variant);
                                    if (!isValidPrice(price)) return null;

                                    return (
                                        <SelectItem key={variant.id} value={String(variant.id)} className="cursor-pointer">
                                            {variant.size_label} - ${price.toFixed(2)}
                                            {!variant.in_stock && " (Out of stock)"}
                                            {isWholesaler && " (Wholesale)"}
                                        </SelectItem>
                                    );
                                })}
                            </SelectContent>
                        </Select>
                    </div>
                )}

                {variants.length === 0 && (
                    <div className="mb-4">
                        <span className="text-2xl font-bold text-accent">
                            ${product.price.toFixed(2)}
                        </span>
                    </div>
                )}

                {selectedVariantData && (() => {
                    const price = getVariantPrice(selectedVariantData);
                    if (!isValidPrice(price)) return null;

                    return (
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex flex-col space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl font-bold text-accent">
                                        ${price.toFixed(2)}
                                    </span>
                                    <Badge variant="outline" className="text-xs border-accent/30">
                                        {selectedVariantData.size_label}
                                    </Badge>
                                </div>
                                {isWholesaler && isValidPrice(selectedVariantData.wholesale_price) && (
                                    <span className="text-xs text-accent/70 font-medium">
                                        Wholesale price
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })()}

                <div className="flex gap-2">
                    <Button
                        size="sm"
                        className="flex-1 bg-primary hover:bg-primary/90 shadow-sm"
                        disabled={variants.length > 0 && !selectedVariantData?.in_stock}
                        onClick={(e) => {
                            e.stopPropagation();
                            if (variants.length === 0) {
                                addToCart(String(product.id));
                            } else if (selectedVariant) {
                                addToCart(String(product.id), selectedVariant);
                            }
                        }}
                    >
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        {variants.length === 0
                            ? "Add to Cart"
                            : selectedVariantData?.in_stock
                                ? "Add to Cart"
                                : "Sold Out"}
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        className="px-3 hover:bg-accent/10 hover:border-accent/50"
                        onClick={(e) => {
                            e.stopPropagation();
                            onAddToWishlist(product.id);
                        }}
                        disabled={addingToWishlist}
                    >
                        <Heart className="h-4 w-4" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

export default ProductCard;
