import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [, setLocation] = useLocation();
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      images: product.images,
      size: "M",
      quantity: 1
    });
    toast({ title: "Added to cart!" });
  };

  return (
    <div
      className="product-card bg-card rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group"
      onClick={() => setLocation(`/product/${product.id}`)}
      data-testid={`card-product-${product.id}`}
    >
      <div className="aspect-square bg-muted overflow-hidden">
        <img 
          src={product.images[0]} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          data-testid={`img-product-${product.id}`}
        />
      </div>
      <div className="p-6">
        <h3 className="text-lg font-medium mb-2" data-testid={`text-product-name-${product.id}`}>
          {product.name}
        </h3>
        <p className="text-muted-foreground mb-3 line-clamp-2" data-testid={`text-product-description-${product.id}`}>
          {product.description}
        </p>
        <div className="flex justify-between items-center">
          <span className="text-xl font-medium" data-testid={`text-product-price-${product.id}`}>
            ${Number(product.price).toFixed(2)}
          </span>
          <Button
            onClick={handleQuickAdd}
            className="bg-primary text-primary-foreground px-4 py-2 hover:bg-primary/90 transition-all hover:-translate-y-1"
            data-testid={`button-quick-add-${product.id}`}
          >
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  );
}
