import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Filter } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import { getApiErrorMessage } from '@/lib/utils';
import { Button } from "@/components/ui/button";
import { isValidPrice } from "@/lib/utils";

interface ProductVariant {
    id: number;
    size_label: string;
    size_value: number;
    retail_price: number;
    wholesale_price: number | null;
    in_stock: boolean;
}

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
    variants: ProductVariant[];
}

interface CategoryConfig {
    slug: string;
    title: string;
    emoji: string;
    heroTitle: string;
    heroDescription: string;
    bannerDescription?: string;
    ctaLabel?: string;
}

const slugify = (value: string) =>
    value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "all";

const mapProducts = (products: any[], isWholesaler: boolean = false): Product[] => {
    return (products || []).map((p: any) => {
        // Map all variants first
        const allVariants = (p.variants || []).map((variant: any) => ({
            id: Number(variant.id),
            size_label: variant.size_label,
            size_value: Number(variant.size_value ?? 0),
            retail_price: Number(variant.retail_price ?? variant.price ?? p.price ?? 0),
            wholesale_price: variant.wholesale_price !== null && variant.wholesale_price !== undefined
                ? Number(variant.wholesale_price)
                : null,
            in_stock: Boolean(variant.in_stock ?? true),
        }));

        // Filter variants based on user role and valid prices
        const filteredVariants = allVariants.filter((variant) => {
            if (isWholesaler) {
                // For wholesaler: only show variants with valid wholesale price
                return isValidPrice(variant.wholesale_price);
            } else {
                // For normal/guest users: only show variants with valid retail price
                return isValidPrice(variant.retail_price);
            }
        });

        return {
            id: Number(p.id),
            name: p.name,
            price: Number(p.price ?? 0),
            originalPrice: p.original_price ?? null,
            image: p.image || '/placeholder.svg',
            rating: Number(p.rating ?? 0),
            reviews: Number(p.reviews_count ?? 0),
            reviews_count: Number(p.reviews_count ?? 0),
            category: p.category_name || p.category || 'All Products',
            categorySlug: slugify(p.category_name || p.category || 'all'),
            inStock: Boolean(p.in_stock ?? true),
            description: p.description || '',
            variants: filteredVariants,
        };
    });
};

export const createCategoryPage = (config: CategoryConfig) => {
    const CategoryPage = () => {
        const { user, userRole } = useAuth();
        const isWholesaler = userRole === 'wholesaler';
        const { toast } = useToast();
        const [products, setProducts] = useState<Product[]>([]);
        const [searchTerm, setSearchTerm] = useState("");
        const [sortBy, setSortBy] = useState("featured");
        const [addingToWishlist, setAddingToWishlist] = useState<number | null>(null);
        const [loading, setLoading] = useState(true);

        useEffect(() => {
            const fetchProducts = async () => {
                setLoading(true);
                try {
                    const [allProductsRes, categoryRes] = await Promise.allSettled([
                        api.getProducts(),
                        api.getCategoryProducts(config.slug)
                    ]);

                    const allProducts = allProductsRes.status === "fulfilled" ? allProductsRes.value?.products || [] : [];
                    const categoryProducts = categoryRes.status === "fulfilled" ? categoryRes.value?.products || [] : [];
                    const categoryIds = categoryProducts.length > 0
                        ? new Set(categoryProducts.map((item: any) => Number(item.id)))
                        : null;

                    const normalizedAll = mapProducts(allProducts, isWholesaler);
                    const filtered = categoryIds
                        ? normalizedAll.filter((product) => categoryIds.has(product.id))
                        : normalizedAll.filter((product) => product.categorySlug === config.slug);

                    setProducts(filtered);
                } catch (error) {
                    console.error(`Error loading ${config.slug} products`, error);
                    toast({
                        title: "Error loading products",
                        description: getApiErrorMessage(error, "Please try again later."),
                        variant: "destructive"
                    });
                } finally {
                    setLoading(false);
                }
            };

            fetchProducts();
        }, [config.slug, toast, isWholesaler]);

        const handleAddToWishlist = async (productId: number) => {
            if (!user) {
                toast({
                    title: "Please sign in",
                    description: "You need to be signed in to add items to wishlist",
                    variant: "destructive"
                });
                return;
            }

            setAddingToWishlist(productId);
            try {
                await api.addToWishlist({ product_id: productId });
                toast({
                    title: "Added to wishlist",
                    description: "Item has been added to your wishlist"
                });
            } catch (error) {
                console.error('Error adding to wishlist:', error);
                toast({
                    title: "Error",
                    description: getApiErrorMessage(error, "Failed to add item to wishlist"),
                    variant: "destructive"
                });
            } finally {
                setAddingToWishlist(null);
            }
        };

        const filteredProducts = useMemo(() => {
            const bySearch = products.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase())
            );

            const sorted = [...bySearch];
            switch (sortBy) {
                case "price-low":
                    sorted.sort((a, b) => a.price - b.price);
                    break;
                case "price-high":
                    sorted.sort((a, b) => b.price - a.price);
                    break;
                case "name":
                    sorted.sort((a, b) => a.name.localeCompare(b.name));
                    break;
                case "rating":
                    sorted.sort((a, b) => b.rating - a.rating);
                    break;
                default:
                    break;
            }

            return sorted;
        }, [products, searchTerm, sortBy]);

        return (
            <div className="min-h-screen py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-12">
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
                            <span>Shop</span>
                            <span>/</span>
                            <span className="text-foreground font-medium capitalize">{config.title}</span>
                        </div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="text-5xl">{config.emoji}</div>
                            <h1 className="text-4xl font-bold text-foreground">{config.heroTitle}</h1>
                        </div>
                        <p className="text-lg text-muted-foreground max-w-3xl">{config.heroDescription}</p>
                    </div>

                    {/* Category Banner */}
                    <Card className="bg-accent/5 border-none mb-12">
                        <CardContent className="text-center py-10">
                            <div className="text-5xl mb-4">{config.emoji}</div>
                            <h2 className="text-2xl font-semibold mb-3 capitalize">{config.title}</h2>
                            <p className="text-muted-foreground max-w-2xl mx-auto">
                                {config.bannerDescription || "Discover our curated selection tailored to your tastes."}
                            </p>
                            {config.ctaLabel && (
                                <Button className="mt-6" variant="default">
                                    {config.ctaLabel}
                                </Button>
                            )}
                        </CardContent>
                    </Card>

                    {/* Filters */}
                    <div className="bg-white rounded-lg shadow-card p-6 mb-8">
                        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder={`Search ${config.title.toLowerCase()}...`}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                                <Select value={sortBy} onValueChange={setSortBy}>
                                    <SelectTrigger className="w-full sm:w-48">
                                        <Filter className="h-4 w-4 mr-2" />
                                        <SelectValue placeholder="Sort by" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="featured">Featured</SelectItem>
                                        <SelectItem value="price-low">Price: Low to High</SelectItem>
                                        <SelectItem value="price-high">Price: High to Low</SelectItem>
                                        <SelectItem value="name">Name A-Z</SelectItem>
                                        <SelectItem value="rating">Highest Rated</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
                            <p className="text-muted-foreground">Loading products...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onAddToWishlist={handleAddToWishlist}
                                    addingToWishlist={addingToWishlist === product.id}
                                />
                            ))}
                        </div>
                    )}

                    {!loading && filteredProducts.length === 0 && (
                        <div className="text-center py-20">
                            <div className="text-6xl mb-4">🔍</div>
                            <h3 className="text-2xl font-semibold mb-2">No items found</h3>
                            <p className="text-muted-foreground">
                                Try adjusting your search terms.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    CategoryPage.displayName = `${config.title}CategoryPage`;

    return CategoryPage;
};

