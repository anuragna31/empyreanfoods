import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import ProductCard from "@/components/ProductCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Search, Filter, Store } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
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
        retail_price: number | 0.00;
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

const Category = () => {
    const { slug } = useParams<{ slug: string }>();
    const { user, userRole } = useAuth();
    const isWholesaler = userRole === 'wholesaler';
    const [products, setProducts] = useState<Product[]>([]);
    const [category, setCategory] = useState<Category | null>(null);
    const [loading, setLoading] = useState(true);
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


    // Map slug to category name
    const slugToCategoryName: Record<string, string> = {
        'teas': 'TEAS',
        'dry-fruits-nuts': 'Dry fruits & Nuts',
        'seeds': 'Seeds',
        'staples-whole-foods': 'Staples & Whole foods',
        'snacks-trail-mix': 'Snacks & trail mix',
        'herbs-spices-seasonings': 'Herbs, Spices & Seasonings',
        'health-super-food': 'Health & Super food',
        'salt-sugar': 'Salt & Sugar',
        'confectionery': 'Confectionery',
        'baking-flours': 'Baking & Flours',
    };

    useEffect(() => {
        const fetchCategoryAndProducts = async () => {
            if (!slug) return;

            setLoading(true);

            // Fetch category details
            const { data: categoryData } = await api.getCategoryBySlug(slug);
            const categoryValue = (categoryData?.category || []);
            setCategory(categoryValue);

            try {
                const res = await api.getCategoryProducts(slug);
                const allProducts = (res?.products || []).map(p => mapApiProduct(p, isWholesaler)).filter(p => p.variants.length > 0);
                setProducts(allProducts);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCategoryAndProducts();
    }, [slug]);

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

    const categoryName = slug ? slugToCategoryName[slug] : null;

    if (!categoryName) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-foreground mb-4">Category Not Found</h1>
                    <p className="text-muted-foreground mb-4">The category you're looking for doesn't exist.</p>
                    <Link to="/shop" className="text-primary hover:underline">
                        Browse all products
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-4 sm:py-6 md:py-8">

            {/* Wholesaler Banner */}
            {isWholesaler && (
                <Alert className="mb-8 bg-accent/10 border-accent">
                    <Store className="h-5 w-5 text-accent" />
                    <AlertDescription className="text-base ml-2">
                        <strong>Wholesale Account Active:</strong> You're viewing wholesale prices per kg. Prices vary based on order quantity (1kg, 2kg, 3kg+).
                    </AlertDescription>
                </Alert>
            )}

            {/* Breadcrumb */}
            <nav className="mb-6">
                <ol className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <li><Link to="/" className="hover:text-primary">Home</Link></li>
                    <li>/</li>
                    <li><Link to="/shop" className="hover:text-primary">Shop</Link></li>
                    <li>/</li>
                    <li className="text-foreground font-medium">{categoryName}</li>
                </ol>
            </nav>

            {/* Category Header */}
            <div className="mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">{categoryName}</h1>
                {category?.description && (
                    <p className="text-sm sm:text-base text-muted-foreground">{category.description}</p>
                )}
            </div>

            {/* Products Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="space-y-4">
                            <Skeleton className="h-48 w-full rounded-lg" />
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                        </div>
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="text-center py-8 sm:py-12">
                    <p className="text-muted-foreground text-base sm:text-lg mb-4">No products found in this category.</p>
                    <Link to="/shop" className="text-primary hover:underline">
                        Browse all products
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {products.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            onAddToWishlist={handleAddToWishlist}
                            addingToWishlist={false}
                        />
                    ))}
                </div>
            )}

            {/* Products Count */}
            {!loading && products.length > 0 && (
                <p className="text-center text-muted-foreground mt-8">
                    Showing {products.length} product{products.length !== 1 ? 's' : ''}
                </p>
            )}
        </div>
    );
};

export default Category;
