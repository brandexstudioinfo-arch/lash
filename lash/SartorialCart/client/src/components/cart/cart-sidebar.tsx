import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Trash2, Plus, Minus, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useLocation } from "wouter";

interface CartSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function CartSidebar({ open, onClose }: CartSidebarProps) {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const [, setLocation] = useLocation();

  const handleCheckout = () => {
    onClose();
    setLocation("/checkout");
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-96 flex flex-col">
        <SheetHeader className="border-b border-border pb-4">
          <SheetTitle className="flex justify-between items-center">
            Shopping Cart
            <SheetClose asChild>
              <Button variant="ghost" size="icon" data-testid="button-close-cart">
                <X className="w-4 h-4" />
              </Button>
            </SheetClose>
          </SheetTitle>
        </SheetHeader>
        
        <div className="flex-1 overflow-y-auto py-6">
          {cart.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground text-center">Your cart is empty</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="flex items-center space-x-4 p-4 bg-muted rounded-lg"
                  data-testid={`cart-item-${item.id}`}
                >
                  <img 
                    src={item.images[0]} 
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded"
                    data-testid={`img-cart-${item.id}`}
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate" data-testid={`text-cart-name-${item.id}`}>
                      {item.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Size: {item.size}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(item.id, item.size, Math.max(1, item.quantity - 1))}
                          data-testid={`button-cart-decrease-${item.id}`}
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="text-sm font-medium w-8 text-center" data-testid={`text-cart-quantity-${item.id}`}>
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                          data-testid={`button-cart-increase-${item.id}`}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="flex items-center space-x-2">
                        <p className="font-medium" data-testid={`text-cart-price-${item.id}`}>
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive/80"
                          onClick={() => removeFromCart(item.id, item.size)}
                          data-testid={`button-cart-remove-${item.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {cart.length > 0 && (
          <div className="border-t border-border pt-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-medium">Total</span>
              <span className="text-lg font-medium" data-testid="text-cart-total">
                ${getCartTotal().toFixed(2)}
              </span>
            </div>
            <Button
              onClick={handleCheckout}
              className="w-full bg-primary text-primary-foreground py-3 font-medium hover:bg-primary/90 transition-all hover:-translate-y-1"
              data-testid="button-cart-checkout"
            >
              CHECKOUT
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
