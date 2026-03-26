import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ShoppingCart, User, Menu, ChevronDown, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import api from "@/lib/api";

interface NavSubcategory {
    id: string;
    name: string;
    slug: string;
}

interface NavCategory {
    id: string;
    name: string;
    slug: string;
    icon: string;
    subcategories: NavSubcategory[];
}

const fallbackIcons = ["🍵", "🍫", "🥜", "🌶️", "🍵", "🍭", "🫘", "🌱", "🧂", "🍯"];

const slugify = (value: string) =>
    value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "all";

const Navigation = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [menuCategories, setMenuCategories] = useState<NavCategory[]>([]);
    const [menuLoading, setMenuLoading] = useState(false);
    const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user } = useAuth();
    const { totalItems } = useCart();

    // Get current category and subcategory from URL
    const currentCategory = searchParams.get('category') || null;
    const currentSubcategory = searchParams.get('subcategory') || null;

    useEffect(() => {
        const loadMenu = async () => {
            setMenuLoading(true);
            try {
                const res = await api.getCategoryList();
                const categories = (res?.categories || []).map((cat: any, index: number): NavCategory => ({
                    id: String(cat.id),
                    name: cat.title || cat.name || "Category",
                    slug: slugify(cat.slug || cat.title || `category-${cat.id}`),
                    icon: fallbackIcons[index % fallbackIcons.length],
                    subcategories: [],
                }));

                const hydrated = await Promise.all(
                    categories.map(async (category) => {
                        try {
                            const subs = await api.getSubcategoryList(category.id);
                            const subcategories = (subs?.subcategories || []).map((sub: any) => ({
                                id: String(sub.id),
                                name: sub.title || sub.name || "Subcategory",
                                slug: slugify(sub.slug || sub.title || `subcategory-${sub.id}`),
                            }));
                            return { ...category, subcategories };
                        } catch (error) {
                            console.warn(`Failed to load subcategories for ${category.name}`, error);
                            return category;
                        }
                    })
                );

                setMenuCategories([
                    {
                        id: "all",
                        name: "All Products",
                        slug: "all",
                        icon: "🛒",
                        subcategories: [],
                    },
                    ...hydrated,
                ]);
            } catch (error) {
                console.error("Failed to load navigation categories", error);
                setMenuCategories([
                    {
                        id: "all",
                        name: "All Products",
                        slug: "all",
                        icon: "🛒",
                        subcategories: [],
                    },
                ]);
            } finally {
                setMenuLoading(false);
            }
        };

        loadMenu();
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery("");
        }
    };

    const navigationLinks = [
        { name: "Home", path: "/" },
        { name: "Wholesale", path: "/wholesale" },
        { name: "About Us", path: "/about" },
        { name: "Contact", path: "/contact" },
        { name: "Delivery & Pickup", path: "/delivery" },
    ];

    const categories = useMemo(() => {
        if (menuCategories.length === 0) {
            return [
                { id: "all", name: "All Products", slug: "all", icon: "🛒", subcategories: [] as NavSubcategory[] },
                { id: "chocolates", name: "Chocolates", slug: "chocolates", icon: "🍫", subcategories: [] },
                { id: "nuts", name: "Nuts", slug: "nuts", icon: "🥜", subcategories: [] },
                { id: "spices", name: "Spices", slug: "spices", icon: "🌶️", subcategories: [] },
                { id: "teas", name: "Teas", slug: "teas", icon: "🍵", subcategories: [] },
                { id: "lollies", name: "Lollies", slug: "lollies", icon: "🍭", subcategories: [] },
                { id: "pulses", name: "Pulses & Lentils", slug: "pulses-lentils", icon: "🫘", subcategories: [] },
                { id: "organics", name: "Organics", slug: "organics", icon: "🌱", subcategories: [] },
            ];
        }
        return menuCategories;
    }, [menuCategories]);

    const handleCategoryNavigate = useCallback(
        (slug?: string) => {
            if (!slug || slug === "all") {
                navigate("/shop");
            } else {
                navigate(`/shop?category=${encodeURIComponent(slug)}`);
            }
            setIsMenuOpen(false);
            setIsShopDropdownOpen(false);
        },
        [navigate]
    );

    const handleSubcategoryNavigate = useCallback(
        (categorySlug: string, subSlug: string) => {
            navigate(`/shop?category=${encodeURIComponent(categorySlug)}&subcategory=${encodeURIComponent(subSlug)}`);
            setIsMenuOpen(false);
            setIsShopDropdownOpen(false);
        },
        [navigate]
    );

    // Check if a category is active
    const isCategoryActive = useCallback((slug: string) => {
        if (slug === "all") {
            return !currentCategory && !currentSubcategory;
        }
        return currentCategory === slug;
    }, [currentCategory, currentSubcategory]);

    // Check if a subcategory is active
    const isSubcategoryActive = useCallback((categorySlug: string, subSlug: string) => {
        return currentCategory === categorySlug && currentSubcategory === subSlug;
    }, [currentCategory, currentSubcategory]);

    const isActive = (path: string) => location.pathname === path;

    return (
        <nav className="bg-primary text-primary-foreground shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2">
                        <div className="text-2xl font-bold text-accent hover:text-accent/90 transition-colors">
                            Empyrean Foods
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-6">
                        {navigationLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`text-sm font-medium transition-colors hover:text-accent ${isActive(link.path)
                                    ? "text-accent border-b-2 border-accent pb-1"
                                    : "text-primary-foreground/90"
                                    }`}
                            >
                                {link.name}
                            </Link>
                        ))}

                        {/* Shop Dropdown */}
                        <DropdownMenu open={isShopDropdownOpen} onOpenChange={setIsShopDropdownOpen}>
                            <DropdownMenuTrigger className={`flex items-center space-x-1 text-sm font-medium transition-colors ${currentCategory || currentSubcategory
                                ? "text-accent border-b-2 border-accent pb-1"
                                : "text-primary-foreground/90 hover:text-accent"
                                }`}>
                                <span>Shop</span>
                                <ChevronDown className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-64 bg-card border-2 shadow-premium z-[100] max-h-[60vh] overflow-y-auto" align="start">
                                {menuLoading && menuCategories.length === 0 && (
                                    <DropdownMenuItem className="text-muted-foreground">Loading...</DropdownMenuItem>
                                )}
                                {categories.map((category) => {
                                    const isActive = isCategoryActive(category.slug);
                                    return (
                                        <DropdownMenuItem
                                            key={category.slug}
                                            className={`flex flex-col items-start gap-2 py-3 ${isActive ? "bg-accent/10" : ""}`}
                                            onSelect={(event) => {
                                                event.preventDefault();
                                                handleCategoryNavigate(category.slug);
                                            }}
                                        >
                                            <div className="flex items-center gap-3 w-full">
                                                <span className="text-xl">{category.icon}</span>
                                                <span className={`font-medium ${isActive ? "text-accent" : ""}`}>{category.name}</span>
                                                {isActive && <span className="ml-auto text-accent">✓</span>}
                                            </div>
                                            {category.subcategories.length > 0 && (
                                                <div className="flex flex-wrap gap-2 w-full">
                                                    {category.subcategories.map((sub) => {
                                                        const isSubActive = isSubcategoryActive(category.slug, sub.slug);
                                                        return (
                                                            <button
                                                                key={sub.slug}
                                                                className={`text-xs px-2 py-1 rounded-full transition-all ${isSubActive
                                                                    ? "bg-accent text-accent-foreground font-semibold"
                                                                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                                                    }`}
                                                                onClick={(event) => {
                                                                    event.preventDefault();
                                                                    event.stopPropagation();
                                                                    handleSubcategoryNavigate(category.slug, sub.slug);
                                                                }}
                                                            >
                                                                {sub.name}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </DropdownMenuItem>
                                    );
                                })}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {/* Right side actions */}
                    <div className="flex items-center space-x-4">
                        {/* Search */}
                        <form onSubmit={handleSearch} className="hidden md:flex items-center">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/50" />
                                <Input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 w-64 h-9 bg-white text-foreground placeholder:text-muted-foreground"
                                />
                            </div>
                        </form>

                        {user ? (
                            <Button variant="ghost" size="sm" className="text-primary-foreground hover:text-accent hover:bg-primary/90" asChild>
                                <Link to="/account">
                                    <User className="h-5 w-5" />
                                    <span className="hidden sm:inline ml-2">Account</span>
                                </Link>
                            </Button>
                        ) : (
                            <Button variant="accent" size="sm" asChild>
                                <Link to="/login">
                                    <User className="h-5 w-5" />
                                    <span className="hidden sm:inline ml-2">Sign In</span>
                                </Link>
                            </Button>
                        )}
                        <Button
                            variant="ghost"
                            size="sm"
                            className="relative text-primary-foreground hover:text-accent hover:bg-primary/90"
                            onClick={() => navigate('/cart')}
                        >
                            <ShoppingCart className="h-5 w-5" />
                            {totalItems > 0 && (
                                <Badge
                                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-accent text-accent-foreground"
                                >
                                    {totalItems}
                                </Badge>
                            )}
                        </Button>

                        {/* Mobile menu button */}
                        <Button
                            variant="ghost"
                            size="sm"
                            className="md:hidden"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            <Menu className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Mobile Navigation */}
                {isMenuOpen && (
                    <div className="md:hidden border-t border-primary-foreground/20 max-h-[calc(100vh-4rem)] overflow-y-auto">
                        {/* Mobile Search */}
                        <div className="p-4 border-b border-primary-foreground/20">
                            <form onSubmit={handleSearch} className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/50" />
                                <Input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 w-full h-9 bg-white text-foreground placeholder:text-muted-foreground"
                                />
                            </form>
                        </div>

                        <div className="py-4 px-4">
                            {navigationLinks.map((link) => (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`block py-3 text-sm font-medium transition-colors hover:text-accent ${isActive(link.path) ? "text-accent" : "text-primary-foreground"
                                        }`}
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    {link.name}
                                </Link>
                            ))}

                            {/* Mobile Shop Categories */}
                            <div className="mt-4 pt-4 border-t border-primary-foreground/20">
                                <div className="text-sm font-medium text-primary-foreground mb-3">Shop Categories</div>
                                <div className="space-y-1">
                                    {categories.map((category) => {
                                        const isActive = isCategoryActive(category.slug);
                                        return (
                                            <Link
                                                key={category.slug}
                                                to={category.slug === 'all' ? '/shop' : `/shop?category=${category.slug}`}
                                                className={`flex items-center space-x-3 py-2.5 text-sm transition-colors ${isActive
                                                    ? "text-accent font-semibold"
                                                    : "text-primary-foreground hover:text-accent"
                                                    }`}
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                <span className="text-base">{category.icon}</span>
                                                <span>{category.name}</span>
                                                {isActive && <span className="ml-auto text-accent">✓</span>}
                                            </Link>
                                        );
                                    })}
                                </div>
                                {categories.some((cat) => cat.subcategories.length > 0) && (
                                    <div className="mt-4 pt-4 border-t border-primary-foreground/20">
                                        <div className="text-sm font-medium text-primary-foreground mb-3">Subcategories</div>
                                        <div className="space-y-1">
                                            {categories
                                                .flatMap((cat) => cat.subcategories.map((sub) => ({ ...sub, parent: cat.slug })))
                                                .map((sub) => {
                                                    const isSubActive = isSubcategoryActive(sub.parent, sub.slug);
                                                    return (
                                                        <button
                                                            key={`${sub.parent}-${sub.slug}`}
                                                            className={`block text-left w-full py-2 text-sm transition-colors ${isSubActive
                                                                ? "text-accent font-semibold"
                                                                : "text-primary-foreground hover:text-accent"
                                                                }`}
                                                            onClick={() => {
                                                                handleSubcategoryNavigate(sub.parent, sub.slug);
                                                            }}
                                                        >
                                                            {isSubActive && <span className="mr-2">✓</span>}
                                                            {sub.name}
                                                        </button>
                                                    );
                                                })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navigation;