import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Store } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from '@/lib/utils';
import { Alert, AlertDescription } from "@/components/ui/alert";
import ProductCard from "@/components/ProductCard";
import api from "@/lib/api";
import { isValidPrice } from "@/lib/utils";

interface Product {
    id: number;
    name: string;
    price: number;
    originalPrice?: number | null;
    image: string;
    rating: number;
    reviews: number;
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

interface CategoryOption {
    value: string;
    label: string;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "all";

const Shop = () => {
    const [searchParams] = useSearchParams();
    const { user, userRole } = useAuth();
    const { toast } = useToast();
    const isWholesaler = userRole === 'wholesaler';
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [sortBy, setSortBy] = useState("featured");
    const [addingToWishlist, setAddingToWishlist] = useState<number | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([
        { value: "all", label: "All Categories" },
    ]);
    const [activeSubcategory, setActiveSubcategory] = useState<string | null>(null);
    const [subcategoryProducts, setSubcategoryProducts] = useState<Product[] | null>(null);
    const [subcategoryLoading, setSubcategoryLoading] = useState(false);

    const mapApiProduct = (p: any): Product => {
        const categoryName = p.category_name || p.category || "All Products";
        const categorySlug = slugify(categoryName);
        
        // Filter variants based on user role and valid prices
        const allVariants = (p.variants || []).map((variant: any) => ({
            id: Number(variant.id),
            size_label: variant.size_label,
            size_value: Number(variant.size_value ?? 0),
            retail_price: Number(variant.retail_price ?? variant.price ?? p.price ?? 0),
            wholesale_price:
            variant.wholesale_price !== null && variant.wholesale_price !== undefined
                ? Number(variant.wholesale_price)
                : null,
            in_stock: Boolean(variant.in_stock ?? true),
        }));
        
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
            category: categoryName,
            categorySlug,
            inStock: Boolean(p.in_stock ?? true),
            description: p.description || '',
            variants: filteredVariants,
        };
    };

    useEffect(() => {
        const searchQuery = searchParams.get('search');
        const categoryParam = searchParams.get('category');
        const subcategoryParam = searchParams.get('subcategory');

        setSearchTerm(searchQuery ?? "");
        setSelectedCategory(categoryParam ?? "all");
        setActiveSubcategory(subcategoryParam);
    }, [searchParams]);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const res = await api.getProducts();
                const allProducts = (res?.products || []).map(mapApiProduct);
                setProducts(allProducts);
            } catch (error) {
                console.error('Error fetching products:', error);
                toast({
                title: "Error",
                description: getApiErrorMessage(error, "Failed to load products. Please try again later."),
                variant: "destructive"
                });
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [toast, isWholesaler]);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const res = await api.getCategoryList();
                const options = (res?.categories || []).map((cat: any) => ({
                value: slugify(cat.slug || cat.title || `category-${cat.id}`),
                label: cat.title || cat.name || "Category",
                }));
                setCategoryOptions([{ value: "all", label: "All Categories" }, ...options]);
            } catch (error) {
                console.error("Error loading categories list", error);
            }
        };

        loadCategories();
    }, []);

    useEffect(() => {
        if (!activeSubcategory) {
            setSubcategoryProducts(null);
            setSubcategoryLoading(false);
            return;
        }

        const loadSubcategoryProducts = async () => {
            setSubcategoryLoading(true);
            try {
                const res = await api.getSubcategoryProducts(activeSubcategory);
                const subset = (res?.products || []).map(mapApiProduct);
                setSubcategoryProducts(subset);
            } catch (error) {
                console.error('Error fetching subcategory products:', error);
                toast({
                title: "Error",
                description: getApiErrorMessage(error, "Failed to load subcategory products."),
                variant: "destructive"
                });
            } finally {
                setSubcategoryLoading(false);
            }
        };

        loadSubcategoryProducts();
    }, [activeSubcategory, toast]);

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

    const dataSource = subcategoryProducts ?? products;
    const isLoading = loading || subcategoryLoading;

    const filteredProducts = useMemo(() => {
        const byCategory = selectedCategory === "all"
        ? dataSource
        : dataSource.filter(product => product.categorySlug === selectedCategory);

        const bySearch = byCategory.filter(product =>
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
    }, [dataSource, selectedCategory, searchTerm, sortBy]);

    return (
        <div className="min-h-screen py-4 sm:py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4">Shop All Products</h1>
                    <p className="text-base sm:text-lg text-muted-foreground">
                        Browse our complete range of premium food products at transparent prices.
                    </p>
                </div>

                {/* Wholesaler Banner */}
                {isWholesaler && (
                    <Alert className="mb-8 bg-accent/10 border-accent">
                        <Store className="h-5 w-5 text-accent" />
                        <AlertDescription className="text-base ml-2">
                            <strong>Wholesale Account Active:</strong> You're viewing wholesale prices per kg. Prices vary based on order quantity (1kg, 2kg, 3kg+).
                        </AlertDescription>
                    </Alert>
                )}

                {/* Filters */}
                <div className="bg-white rounded-lg shadow-card p-4 sm:p-6 mb-6 sm:mb-8">
                    <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
                        <div className="flex-1 w-full relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 w-full"
                        />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                        <Select
                            value={selectedCategory}
                            onValueChange={(value) => {
                            setSelectedCategory(value);
                            setActiveSubcategory(null);
                            }}
                        >
                            <SelectTrigger className="w-full sm:w-48">
                            <Filter className="h-4 w-4 mr-2" />
                            <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                            {categoryOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                {option.label}
                                </SelectItem>
                            ))}
                            </SelectContent>
                        </Select>

                        <Select value={sortBy} onValueChange={setSortBy}>
                            <SelectTrigger className="w-full sm:w-48">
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

                {/* Products Grid */}
                {isLoading ? (
                <div className="text-center py-12 sm:py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading products...</p>
                </div>
                ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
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

                {!isLoading && filteredProducts.length === 0 && (
                <div className="text-center py-12 sm:py-20">
                    <div className="text-4xl sm:text-6xl mb-4">🔍</div>
                    <h3 className="text-xl sm:text-2xl font-semibold mb-2">No products found</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">
                    Try adjusting your search terms or filters.
                    </p>
                </div>
                )}
            </div>
        </div>
    );
};

export default Shop;