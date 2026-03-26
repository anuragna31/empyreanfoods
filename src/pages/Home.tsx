import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import heroImage from "@/assets/hero-image.jpg";
import ProductCard from "@/components/ProductCard";
import { useAuth } from "@/contexts/AuthContext";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Search, Filter, Store } from "lucide-react";
import api from '@/lib/api';

interface Product {
    id: number;
    name: string;
    price: number;
    originalPrice?: number | null;
    image: string;
    rating: number;
    reviews: number;
    reviews_count: number;
    category: string;
    categorySlug: string;
    inStock: boolean;
    description: string;
    variants: {
        id: number;
        size_label: string;
        size_value: number;
        retail_price: number;
        wholesale_price: number | null;
        in_stock: boolean;
    }[];
}

const slugify = (value: string) =>
    value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "all";

interface Category {
    id: string;
    title: string;
    description: string | null;
}

// Map category names to icons and URL slugs
const categoryConfig: Record<string, { icon: string; slug: string }> = {
    'TEAS': { icon: '🍵', slug: 'teas' },
    'Dry fruits & Nuts': { icon: '🥜', slug: 'dry-fruits-nuts' },
    'Seeds': { icon: '🌻', slug: 'seeds' },
    'Staples & Whole foods': { icon: '🌾', slug: 'staples-whole-foods' },
    'Snacks & trail mix': { icon: '🍿', slug: 'snacks-trail-mix' },
    'Herbs, Spices & Seasonings': { icon: '🌿', slug: 'herbs-spices-seasonings' },
    'Health & Super food': { icon: '💪', slug: 'health-super-food' },
    'Salt & Sugar': { icon: '🧂', slug: 'salt-sugar' },
    'Confectionery': { icon: '🍬', slug: 'confectionery' },
    'Baking & Flours': { icon: '🥖', slug: 'baking-flours' },
};

const Home = () => {
    const navigate = useNavigate();
    const { user, userRole } = useAuth();
    const isWholesaler = userRole === 'wholesaler';
    const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [wishlistStatus, setWishlistStatus] = useState<Record<string, boolean>>({});

    const mapApiProduct = (
        p: any,
        isWholesaler: boolean
    ): Product => {
        const categoryName = p.category_name || p.category || "All Products";
        const categorySlug = slugify(categoryName);

        const variants = (p.variants || [])
            .filter((variant: any) => {
                const retailPrice = Number(
                    variant.retail_price ?? variant.price ?? 0
                );

                const wholesalePrice = Number(
                    variant.wholesale_price ?? 0
                );

                // 🔁 Two-way visibility rule
                if (isWholesaler) {
                    return wholesalePrice > 0;
                }

                return retailPrice > 0;
            })
            .map((variant: any) => ({
                id: Number(variant.id),
                size_label: variant.size_label,
                size_value: Number(variant.size_value ?? 0),
                retail_price: Number(
                    variant.retail_price ?? variant.price ?? 0
                ),
                wholesale_price:
                    variant.wholesale_price !== null &&
                        variant.wholesale_price !== undefined
                        ? Number(variant.wholesale_price)
                        : null,
                in_stock: Boolean(variant.in_stock ?? true),
            }));

        return {
            id: Number(p.id),
            name: p.name,
            price: Number(p.price ?? 0),
            originalPrice: p.original_price ?? null,
            image: p.image || '/placeholder.svg',
            rating: Number(p.rating ?? 0),
            reviews: Number(p.reviews_count ?? 0),
            reviews_count: Number(p.reviews_count ?? 0),
            category: categoryName,
            categorySlug,
            inStock: Boolean(p.in_stock ?? true),
            description: p.description || '',
            variants,
        };
    };

    useEffect(() => {
        fetchFeaturedProducts();
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await api.getCategories();
            const allCategory = (res?.categories || []);
            setCategories(allCategory);
        } catch (error) {
            console.error('Error fetching categories:', error);
        } finally {
            setCategoriesLoading(false);
        }
    };

    const fetchFeaturedProducts = async () => {
        try {
            const res = await api.getHomeProducts();
            const allProducts = (res?.products || []).map(mapApiProduct);
            setFeaturedProducts(allProducts);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToWishlist = async (productId: number) => {
        if (!user) {
            toast({
                title: "Please login",
                description: "You need to be logged in to add items to your wishlist",
                variant: "destructive",
            });
            return;
        }

        try {
            const { error } = await api.addToWishlist({ user_id: user.id, product_id: productId });

            if (error) throw error;

            setWishlistStatus(prev => ({ ...prev, [productId]: true }));
            toast({
                title: "Added to wishlist",
                description: "Product has been added to your wishlist",
            });
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to add to wishlist",
                variant: "destructive",
            });
        }
    };

    return (
        <div className="min-h-screen">
            {/* Wholesaler Banner */}
            {isWholesaler && (
                <Alert className="mb-8 bg-accent/10 border-accent">
                    <Store className="h-5 w-5 text-accent" />
                    <AlertDescription className="text-base ml-2">
                        <strong>Wholesale Account Active:</strong> You're viewing wholesale prices per kg. Prices vary based on order quantity (1kg, 2kg, 3kg+).
                    </AlertDescription>
                </Alert>
            )}

            {/* Hero Section */}
            <section className="relative h-[60vh] sm:h-[70vh] flex items-center justify-center overflow-hidden">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${heroImage})` }}
                >
                    <div className="absolute inset-0 bg-hero-gradient opacity-75"></div>
                </div>

                <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4 sm:px-6">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 sm:mb-6 leading-tight">
                        Buy in Any Quantity
                    </h1>
                    <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-3 sm:mb-4 opacity-90 px-2">
                        Retail or Wholesale • Transparent Pricing • Fresh Products
                    </p>
                    <p className="text-sm sm:text-base md:text-lg mb-6 sm:mb-8 opacity-80 max-w-2xl mx-auto px-2">
                        Premium quality foods sourced directly from trusted suppliers.
                        Whether you need a small quantity or bulk orders, we've got you covered.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4">
                        <Button
                            size="lg"
                            variant="accent"
                            className="w-full sm:w-auto min-w-[200px] shadow-lg hover:shadow-xl"
                            onClick={() => navigate('/shop')}
                        >
                            Shop Now
                            <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="w-full sm:w-auto min-w-[200px] bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 hover:border-white/50 backdrop-blur-sm"
                            onClick={() => navigate('/wholesale')}
                        >
                            Apply for Wholesale
                        </Button>
                    </div>
                </div>
            </section>

            {/* Featured Categories */}
            <section className="py-12 sm:py-16 md:py-20 bg-section-bg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-8 sm:mb-12 md:mb-16">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4">Shop by Category</h2>
                        <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto px-4">
                            Discover our premium selection of foods across different categories,
                            all available in retail and wholesale quantities.
                        </p>
                    </div>

                    {categoriesLoading ? (
                        <div className="flex justify-center items-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                            {categories.map((category) => {
                                const config = categoryConfig[category.title] || { icon: '📦', slug: category.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') };
                                return (
                                    <Card
                                        key={category.id}
                                        className="group hover:shadow-premium transition-all duration-300 cursor-pointer border-2 hover:border-accent/30 hover:-translate-y-1"
                                        onClick={() => navigate(`/shop/${config.slug}`)}
                                    >
                                        <CardContent className="p-4 md:p-6 text-center flex flex-col items-center justify-center min-h-[140px]">
                                            <div className="text-3xl md:text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                                                {config.icon}
                                            </div>
                                            <h3 className="font-semibold text-sm mb-1">{category.title}</h3>
                                            <p className="text-xs text-muted-foreground line-clamp-2">{category.description}</p>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-12 sm:py-16 md:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 sm:mb-12 gap-4">
                        <div>
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2 sm:mb-4">Featured Products</h2>
                            <p className="text-sm sm:text-base md:text-lg text-muted-foreground">
                                Hand-picked premium products at unbeatable prices.
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            className="w-full sm:w-auto shadow-sm hover:shadow-md"
                            onClick={() => navigate('/shop')}
                        >
                            View All Products
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>

                    {loading ? (
                        <div className="flex justify-center items-center py-8 sm:py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
                            {featuredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onAddToWishlist={handleAddToWishlist}
                                    addingToWishlist={false}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Wholesale CTA Section */}
            <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-br from-accent/5 to-accent/10">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="bg-card rounded-2xl shadow-premium p-6 sm:p-8 md:p-12 border-2 border-accent/10">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 md:mb-6">
                            Ready to Buy Wholesale?
                        </h2>
                        <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-6 sm:mb-8 md:mb-10 max-w-2xl mx-auto">
                            Join thousands of businesses who trust us for their wholesale food needs.
                            Get access to bulk pricing, dedicated support, and flexible payment terms.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 md:gap-8 mb-6 sm:mb-8 md:mb-10">
                            <div className="bg-background rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                                <div className="text-4xl mb-3">💰</div>
                                <h3 className="font-semibold text-lg mb-2">Better Prices</h3>
                                <p className="text-sm text-muted-foreground">Up to 40% off retail prices</p>
                            </div>
                            <div className="bg-background rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                                <div className="text-4xl mb-3">🚚</div>
                                <h3 className="font-semibold text-lg mb-2">Free Delivery</h3>
                                <p className="text-sm text-muted-foreground">On orders over $500</p>
                            </div>
                            <div className="bg-background rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                                <div className="text-4xl mb-3">⚡</div>
                                <h3 className="font-semibold text-lg mb-2">Quick Processing</h3>
                                <p className="text-sm text-muted-foreground">Same-day order processing</p>
                            </div>
                        </div>
                        <Button
                            size="lg"
                            variant="accent"
                            className="shadow-lg hover:shadow-xl min-w-[250px]"
                            onClick={() => navigate('/wholesale')}
                        >
                            Apply for Wholesale Account
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;