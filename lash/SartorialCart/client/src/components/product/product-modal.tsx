import { useState } from "react";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus, X, Star } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { Product } from "@shared/schema";

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductModal({ product, isOpen, onClose }: ProductModalProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);

  const sizes = ["XS", "S", "M", "L", "XL"];

  const handleAddToCart = () => {
    if (!product) return;
    
    addToCart({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      images: product.images,
      size: selectedSize,
      quantity
    });

    toast({ title: "Added to cart!" });
    onClose();
  };

  if (!product) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto p-0">
        <div className="grid md:grid-cols-2 gap-8 p-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-muted rounded-lg overflow-hidden">
              <img 
                src={product.images[selectedImageIndex]} 
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="img-modal-main"
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square bg-muted rounded cursor-pointer transition-all ${
                    selectedImageIndex === index ? "ring-2 ring-primary" : "hover:ring-2 hover:ring-primary"
                  }`}
                  data-testid={`button-modal-image-${index}`}
                >
                  <img 
                    src={image} 
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover rounded"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-3xl font-light tracking-wide mb-2" data-testid="text-modal-name">
                  {product.name}
                </h3>
                <p className="text-2xl font-medium" data-testid="text-modal-price">
                  ${Number(product.price).toFixed(2)}
                </p>
              </div>
              <DialogClose asChild>
                <Button variant="ghost" size="icon" data-testid="button-close-modal">
                  <X className="w-6 h-6" />
                </Button>
              </DialogClose>
            </div>

            {/* Rating */}
            <div className="flex items-center space-x-2">
              <div className="flex text-yellow-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < 4 ? "fill-current" : ""}`} />
                ))}
              </div>
              <span className="text-muted-foreground">(4.5) • 127 reviews</span>
            </div>

            <p className="text-muted-foreground leading-relaxed" data-testid="text-modal-description">
              {product.description}
            </p>

            {/* Size Selection */}
            <div>
              <h4 className="text-lg font-medium mb-3">Size</h4>
              <div className="flex space-x-2">
                {sizes.map((size) => (
                  <Button
                    key={size}
                    variant={selectedSize === size ? "default" : "outline"}
                    onClick={() => setSelectedSize(size)}
                    className="px-4 py-2"
                    data-testid={`button-modal-size-${size}`}
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div>
              <h4 className="text-lg font-medium mb-3">Quantity</h4>
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  data-testid="button-modal-decrease"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="text-lg font-medium px-4" data-testid="text-modal-quantity">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  data-testid="button-modal-increase"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              className="w-full bg-primary text-primary-foreground py-4 text-lg font-medium hover:bg-primary/90 transition-all hover:-translate-y-1"
              data-testid="button-modal-add-cart"
            >
              ADD TO CART
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
