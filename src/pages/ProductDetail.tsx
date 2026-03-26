import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, ShoppingCart, Heart, ArrowLeft, Plus, Minus, User, ChevronLeft, ChevronRight, Store } from 'lucide-react';
import api from '@/lib/api';
import { getApiErrorMessage } from '@/lib/utils';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { isValidPrice } from '@/lib/utils';

interface ProductVariant {
    id: string;
    size_label: string;
    size_value: number;
    retail_price: number;
    wholesale_price: number | null;
    in_stock: boolean;
}

interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    original_price?: number;
    image_url: string;
    category: string;
    rating: number;
    reviews_count: number;
    in_stock: boolean;
    nutritional_info?: string;
    ingredients?: string;
    allergens?: string;
    storage_instructions?: string;
    shelf_life?: string;
}

interface Review {
    id: string;
    user_id: string;
    product_id: string;
    rating: number;
    comment: string;
    created_at: string;
}

const ProductDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user, userRole } = useAuth();
    const { toast } = useToast();
    const [product, setProduct] = useState<Product | null>(null);
    const isWholesaler = userRole === 'wholesaler';
    const [variants, setVariants] = useState<ProductVariant[]>([]);
    const [selectedVariantId, setSelectedVariantId] = useState<string>("");
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [quantity, setQuantity] = useState(1);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [addingToWishlist, setAddingToWishlist] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);

    // Mock image gallery for demonstration
    const productImages = [
        product?.image_url || '/placeholder.svg',
        product?.image_url || '/placeholder.svg',
        product?.image_url || '/placeholder.svg'
    ];

    const selectedVariant = variants.find(v => v.id === selectedVariantId);
    // Get price based on user role - only show if valid
    const currentPrice = selectedVariant
        ? (isWholesaler
            ? (isValidPrice(selectedVariant.wholesale_price) ? Number(selectedVariant.wholesale_price) : 0)
            : (isValidPrice(selectedVariant.retail_price) ? Number(selectedVariant.retail_price) : 0))
        : 0;

    useEffect(() => {
        const fetchProduct = async () => {
            if (!id) return;

            try {
                const res = await api.getProduct(id);
                const p = res?.product;
                if (!p) {
                    navigate('/404', { replace: true });
                    return;
                }
                // normalize fields to previous frontend expectations
                setProduct({
                    id: p.id,
                    name: p.name,
                    description: p.description,
                    price: p.price,
                    original_price: p.original_price,
                    image_url: p.image,
                    category: p.category_name || p.category,
                    rating: p.rating || 0,
                    reviews_count: p.reviews_count || 0,
                    in_stock: p.in_stock,
                    nutritional_info: p.nutritional_info,
                    ingredients: p.ingredients,
                    allergens: p.allergens,
                    storage_instructions: p.storage_instructions,
                    shelf_life: p.shelf_life,
                });

                // Filter variants based on user role and valid prices
                const filteredVariants: ProductVariant[] = (p.variants || [])
                    .filter((v: any) => {
                        const retailPrice = v.retail_price ?? v.price ?? p.price ?? 0;
                        const wholesalePrice = v.wholesale_price;

                        // For wholesaler: only show variants with valid wholesale price
                        if (isWholesaler) {
                            return isValidPrice(wholesalePrice);
                        }
                        // For normal/guest users: only show variants with valid retail price
                        return isValidPrice(retailPrice);
                    })
                    .map((v: any) => ({
                        id: String(v.id),
                        size_label: v.size_label,
                        size_value: Number(v.size_value ?? 0),
                        retail_price: Number(v.retail_price ?? v.price ?? p.price ?? 0),
                        wholesale_price:
                            v.wholesale_price !== null && v.wholesale_price !== undefined
                                ? Number(v.wholesale_price)
                                : null,
                        in_stock: Boolean(v.in_stock ?? true),
                    }));

                setVariants(filteredVariants);
                setSelectedVariantId(filteredVariants[0]?.id ?? '');
            } catch (error) {
                console.error('Error fetching product:', error);
                navigate('/404', { replace: true });
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
        fetchReviews();
        fetchRelatedProducts();
    }, [id, navigate, isWholesaler]);

    const fetchRelatedProducts = async () => {
        if (!product) return;

        try {
            const res = await api.getProducts();
            const all = res?.products || [];
            const related = all.filter((p: any) => (p.category_name || p.category) === product.category && p.id !== product.id).slice(0, 4);
            setRelatedProducts(related.map((p: any) => ({
                id: p.id,
                name: p.name,
                description: p.description,
                price: p.price,
                original_price: p.original_price,
                image_url: p.image,
                category: p.category_name || p.category,
                rating: p.rating || 0,
                reviews_count: p.reviews_count || 0,
                in_stock: p.in_stock,
            })));
        } catch (error) {
            console.error('Error fetching related products:', error);
        }
    };

    useEffect(() => {
        if (product) {
            fetchRelatedProducts();
        }
    }, [product]);

    const handleAddToCart = async () => {
        if (!product) return;
        const variantKey = selectedVariantId || `default-${product.id}`;
        await addToCart(product.id, variantKey, quantity);
    };

    const handleSubmitReview = async () => {
        if (!user) {
            toast({
                title: "Please sign in",
                description: "You need to be signed in to submit a review",
                variant: "destructive"
            });
            return;
        }

        if (!reviewComment.trim()) {
            toast({
                title: "Comment required",
                description: "Please provide a comment with your review",
                variant: "destructive"
            });
            return;
        }

        setSubmittingReview(true);
        try {
            await api.postReview({
                user_id: user?.id,
                product_id: id!,
                rating: reviewRating,
                comment: reviewComment.trim()
            });

            toast({
                title: "Review submitted",
                description: "Thank you for your review!"
            });

            setReviewComment("");
            setReviewRating(5);
            fetchReviews();
        } catch (error) {
            console.error('Error submitting review:', error);
            toast({
                title: "Error",
                description: getApiErrorMessage(error, "Failed to submit review. Please try again."),
                variant: "destructive"
            });
        } finally {
            setSubmittingReview(false);
        }
    };

    const fetchReviews = async () => {
        if (!id) return;

        try {
            const res = await api.getReviews(id);
            // backend likely returns array or object
            const data = res?.reviews ?? res;
            setReviews(data || []);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        }
    };

    const handleAddToWishlist = async () => {
        if (!user) {
            toast({
                title: "Please sign in",
                description: "You need to be signed in to add items to wishlist",
                variant: "destructive"
            });
            return;
        }

        if (!product) return;

        setAddingToWishlist(true);
        try {
            await api.addToWishlist({ product_id: product.id });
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
            setAddingToWishlist(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading product...</p>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-2">Product not found</h2>
                    <p className="text-muted-foreground mb-4">The product you're looking for doesn't exist.</p>
                    <Button onClick={() => navigate('/')}>Go Home</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(-1)}
                    className="mb-6 flex items-center gap-2"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </Button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Product Gallery */}
                    <div className="space-y-4">
                        {/* Main Image */}
                        <div className="relative aspect-square rounded-2xl overflow-hidden bg-accent/5">
                            <img
                                src={productImages[currentImageIndex]}
                                alt={product.name}
                                className="w-full h-full object-cover"
                            />
                            {productImages.length > 1 && (
                                <>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-background/80 backdrop-blur-sm"
                                        onClick={() => setCurrentImageIndex((prev) =>
                                            prev === 0 ? productImages.length - 1 : prev - 1
                                        )}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-background/80 backdrop-blur-sm"
                                        onClick={() => setCurrentImageIndex((prev) =>
                                            prev === productImages.length - 1 ? 0 : prev + 1
                                        )}
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </>
                            )}
                        </div>

                        {/* Thumbnail Gallery */}
                        {productImages.length > 1 && (
                            <div className="flex space-x-2">
                                {productImages.map((image, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentImageIndex(index)}
                                        className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${currentImageIndex === index ? 'border-accent' : 'border-border'
                                            }`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${product.name} ${index + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="space-y-6">
                        <div>
                            <Badge className="mb-3 capitalize">{product.category}</Badge>
                            <h1 className="text-4xl font-bold text-foreground mb-4">{product.name}</h1>

                            {reviews.length > 0 ? (
                                reviews.map((review) => (
                                    <div className="flex items-center mb-4">
                                        {[...Array(5)].map((_, i) => (
                                            <Star
                                                key={i}
                                                className={`h-5 w-5 ${i < review.rating
                                                    ? "fill-accent text-accent"
                                                    : "text-muted-foreground"
                                                    }`}
                                            />
                                        ))}
                                        <span className="text-sm text-muted-foreground ml-2">
                                            ({product.reviews_count} reviews)
                                        </span>
                                    </div>
                                ))) : (
                                <div className="flex items-center mb-4">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`h-5 w-5 text-muted-foreground}`}
                                        />
                                    ))}
                                    <span className="text-sm text-muted-foreground ml-2">
                                        (0 reviews)
                                    </span>
                                </div>
                            )}

                            <div className="flex items-center space-x-4 mb-6">
                                {selectedVariant ? (
                                    <>
                                        <span className="text-3xl font-bold text-accent">
                                            ${Number(currentPrice).toFixed(2)}
                                        </span>
                                        <Badge variant="outline">{selectedVariant.size_label}</Badge>
                                        {isWholesaler && isValidPrice(selectedVariant.wholesale_price) && (
                                            <Badge variant="secondary">Wholesale Price</Badge>
                                        )}
                                    </>
                                ) : (
                                    <span className="text-muted-foreground">Please select a size</span>
                                )}
                            </div>
                        </div>

                        {product.description && (
                            <div>
                                <h3 className="text-lg font-semibold mb-2">Description</h3>
                                <div className="text-muted-foreground leading-relaxed prose max-w-none" dangerouslySetInnerHTML={{ __html: product.description }} />
                            </div>
                        )}

                        {/* Wholesaler Info */}
                        {isWholesaler && (
                            <Alert className="bg-accent/10 border-accent">
                                <Store className="h-5 w-5 text-accent" />
                                <AlertDescription className="ml-2">
                                    <strong className="block mb-2">Wholesale Pricing Available</strong>
                                    <p className="text-sm">Select a size to see your wholesale price. Wholesale prices are available for most sizes.</p>
                                </AlertDescription>
                            </Alert>
                        )}

                        <Card>
                            <CardContent className="p-6">
                                {/* Variant Selection */}
                                <div className="mb-4">
                                    <label className="text-sm font-medium mb-2 block">Size:</label>
                                    <Select value={selectedVariantId} onValueChange={setSelectedVariantId}>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a size" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {variants.map((variant) => {
                                                const price = isWholesaler
                                                    ? (isValidPrice(variant.wholesale_price) ? Number(variant.wholesale_price) : null)
                                                    : (isValidPrice(variant.retail_price) ? Number(variant.retail_price) : null);

                                                if (price === null) return null;

                                                return (
                                                    <SelectItem key={variant.id} value={variant.id} disabled={!variant.in_stock}>
                                                        {variant.size_label} - ${price.toFixed(2)}
                                                        {!variant.in_stock && " (Out of stock)"}
                                                        {isWholesaler && " (Wholesale)"}
                                                    </SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-center justify-between mb-4">
                                    <span className="font-medium">Quantity:</span>
                                    <div className="flex items-center space-x-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            disabled={quantity <= 1}
                                        >
                                            <Minus className="h-4 w-4" />
                                        </Button>
                                        <span className="w-12 text-center font-medium">{quantity}</span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setQuantity(quantity + 1)}
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex space-x-4">
                                    <Button
                                        className="flex-1"
                                        onClick={handleAddToCart}
                                        disabled={!product.in_stock}
                                    >
                                        <ShoppingCart className="h-4 w-4 mr-2" />
                                        {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={handleAddToWishlist}
                                        disabled={addingToWishlist}
                                    >
                                        <Heart className="h-4 w-4" />
                                    </Button>
                                </div>

                                {!product.in_stock && (
                                    <p className="text-sm text-muted-foreground mt-2">
                                        This item is currently out of stock. Check back later!
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Product Details Tabs */}
                <div className="mt-16">
                    <Tabs defaultValue="details" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="details">Product Details</TabsTrigger>
                            <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
                            <TabsTrigger value="specifications">Specifications</TabsTrigger>
                            <TabsTrigger value="related">Related Items</TabsTrigger>
                        </TabsList>

                        <TabsContent value="details" className="mt-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Nutritional Information</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground">
                                            {product.nutritional_info || "Nutritional information coming soon."}
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Ingredients</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground">
                                            {product.ingredients || "Ingredients list coming soon."}
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Allergens</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground">
                                            {product.allergens || "Allergen information coming soon."}
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Storage & Shelf Life</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2">
                                            <div>
                                                <p className="font-medium">Storage Instructions:</p>
                                                <p className="text-muted-foreground text-sm">
                                                    {product.storage_instructions || "Store in a cool, dry place."}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="font-medium">Shelf Life:</p>
                                                <p className="text-muted-foreground text-sm">
                                                    {product.shelf_life || "Please check product packaging for shelf life information."}
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>

                        <TabsContent value="reviews" className="mt-6">
                            <div className="space-y-6">
                                {/* Review Form */}
                                {user && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Write a Review</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div>
                                                <label className="text-sm font-medium mb-2 block">Rating</label>
                                                <Select value={reviewRating.toString()} onValueChange={(value) => setReviewRating(parseInt(value))}>
                                                    <SelectTrigger className="w-32">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="5">5 Stars</SelectItem>
                                                        <SelectItem value="4">4 Stars</SelectItem>
                                                        <SelectItem value="3">3 Stars</SelectItem>
                                                        <SelectItem value="2">2 Stars</SelectItem>
                                                        <SelectItem value="1">1 Star</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div>
                                                <label className="text-sm font-medium mb-2 block">Comment</label>
                                                <Textarea
                                                    placeholder="Share your thoughts about this product..."
                                                    value={reviewComment}
                                                    onChange={(e) => setReviewComment(e.target.value)}
                                                    className="min-h-24"
                                                />
                                            </div>

                                            <Button
                                                onClick={handleSubmitReview}
                                                disabled={submittingReview || !reviewComment.trim()}
                                                className="w-full"
                                            >
                                                {submittingReview ? 'Submitting...' : 'Submit Review'}
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Reviews List */}
                                <div className="space-y-4">
                                    {reviews.length > 0 ? (
                                        reviews.map((review) => (
                                            <Card key={review.id}>
                                                <CardContent className="p-6">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div className="flex items-center space-x-2">
                                                            <User className="h-4 w-4 text-muted-foreground" />
                                                            <span className="text-sm text-muted-foreground">Anonymous User</span>
                                                        </div>
                                                        <div className="flex items-center">
                                                            {[...Array(5)].map((_, i) => (
                                                                <Star
                                                                    key={i}
                                                                    className={`h-4 w-4 ${i < review.rating
                                                                        ? "fill-accent text-accent"
                                                                        : "text-muted-foreground"
                                                                        }`}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <p className="text-muted-foreground mb-2">{review.comment}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {new Date(review.created_at).toLocaleDateString()}
                                                    </p>
                                                </CardContent>
                                            </Card>
                                        ))
                                    ) : (
                                        <Card>
                                            <CardContent className="p-6 text-center">
                                                <p className="text-muted-foreground">No reviews yet. Be the first to review this product!</p>
                                            </CardContent>
                                        </Card>
                                    )}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="specifications" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Product Specifications</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <div className="flex justify-between border-b pb-2">
                                                <span className="font-medium">Category:</span>
                                                <span className="text-muted-foreground capitalize">{product.category}</span>
                                            </div>
                                            <div className="flex justify-between border-b pb-2">
                                                <span className="font-medium">Stock Status:</span>
                                                <span className={`text-sm ${product.in_stock ? 'text-green-600' : 'text-red-600'}`}>
                                                    {product.in_stock ? 'In Stock' : 'Out of Stock'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between border-b pb-2">
                                                <span className="font-medium">Average Rating:</span>
                                                <div className="flex items-center space-x-1">
                                                    <Star className="h-4 w-4 fill-accent text-accent" />
                                                    <span className="text-muted-foreground">{product.rating}/5</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex justify-between border-b pb-2">
                                                <span className="font-medium">Total Reviews:</span>
                                                <span className="text-muted-foreground">{product.reviews_count}</span>
                                            </div>
                                            {product.original_price && (
                                                <div className="flex justify-between border-b pb-2">
                                                    <span className="font-medium">Savings:</span>
                                                    <span className="text-green-600 font-medium">
                                                        ${Number(product.original_price - product.price).toFixed(2)}
                                                    </span>
                                                </div>
                                            )}
                                            <div className="flex justify-between border-b pb-2">
                                                <span className="font-medium">Available Sizes:</span>
                                                <span className="text-muted-foreground">
                                                    {variants.map((variant) => variant.size_label).join(", ")}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="related" className="mt-6">
                            <div>
                                <h3 className="text-xl font-semibold mb-6">Related Products</h3>
                                {relatedProducts.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                        {relatedProducts.map((relatedProduct) => (
                                            <Card key={relatedProduct.id} className="group cursor-pointer hover:shadow-card transition-all duration-300" onClick={() => navigate(`/product/${relatedProduct.id}`)}>
                                                <div className="aspect-square overflow-hidden rounded-t-lg">
                                                    <img
                                                        src={relatedProduct.image_url || '/placeholder.svg'}
                                                        alt={relatedProduct.name}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                </div>
                                                <CardContent className="p-4">
                                                    <h4 className="font-medium text-sm mb-2 line-clamp-2">{relatedProduct.name}</h4>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-accent font-semibold">${relatedProduct.price}</span>
                                                        <div className="flex items-center space-x-1">
                                                            <Star className="h-3 w-3 fill-accent text-accent" />
                                                            <span className="text-xs text-muted-foreground">{relatedProduct.rating}</span>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <Card>
                                        <CardContent className="p-6 text-center">
                                            <p className="text-muted-foreground">No related products found.</p>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;