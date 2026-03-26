import { useAuth } from "@/contexts/AuthContext";

interface Product {
  price: number;
  wholesale_price_1kg?: number | null;
  wholesale_price_2kg?: number | null;
  wholesale_price_3kg_plus?: number | null;
}

interface WholesalePriceResult {
  isWholesaler: boolean;
  getPrice: (quantity: number) => number;
  getPriceTiers: () => { label: string; price: number; minQty: number }[];
}

export const useWholesalePrice = (product: Product): WholesalePriceResult => {
  const { userRole } = useAuth();
  const isWholesaler = userRole === 'wholesaler';

  const getPrice = (quantity: number): number => {
    if (!isWholesaler) {
      return product.price;
    }

    // For wholesalers, return price per kg based on quantity
    if (quantity >= 3 && product.wholesale_price_3kg_plus) {
      return product.wholesale_price_3kg_plus;
    } else if (quantity >= 2 && product.wholesale_price_2kg) {
      return product.wholesale_price_2kg;
    } else if (quantity >= 1 && product.wholesale_price_1kg) {
      return product.wholesale_price_1kg;
    }
    
    // Fallback to retail price if wholesale prices not set
    return product.price;
  };

  const getPriceTiers = () => {
    if (!isWholesaler) {
      return [{ label: 'Retail Price', price: product.price, minQty: 1 }];
    }

    const tiers = [];
    if (product.wholesale_price_1kg) {
      tiers.push({ label: '1kg', price: product.wholesale_price_1kg, minQty: 1 });
    }
    if (product.wholesale_price_2kg) {
      tiers.push({ label: '2kg', price: product.wholesale_price_2kg, minQty: 2 });
    }
    if (product.wholesale_price_3kg_plus) {
      tiers.push({ label: '3kg+', price: product.wholesale_price_3kg_plus, minQty: 3 });
    }
    
    // If no wholesale prices set, return retail
    if (tiers.length === 0) {
      tiers.push({ label: 'Retail Price', price: product.price, minQty: 1 });
    }
    
    return tiers;
  };

  return { isWholesaler, getPrice, getPriceTiers };
};
