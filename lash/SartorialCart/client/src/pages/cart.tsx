import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Trash2, Plus, Minus } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useLocation } from "wouter";

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const [, setLocation] = useLocation();

  if (cart.length === 0) {
    return (
      <div className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-light tracking-wide mb-8">Your Cart</h1>
          <div className="bg-card p-12 rounded-lg">
            <p className="text-muted-foreground text-lg mb-6">Your cart is empty</p>
            <Button 
              onClick={() => setLocation("/shop")}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-continue-shopping"
            >
              CONTINUE SHOPPING
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-light tracking-wide mb-8">Shopping Cart</h1>
        
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div key={`${item.id}-${item.size}`} className="bg-card p-6 rounded-lg">
                <div className="flex items-center space-x-4">
                  <img 
                    src={item.images[0]} 
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded"
                    data-testid={`img-cart-item-${item.id}`}
                  />
                  <div className="flex-1">
                    <h3 className="font-medium" data-testid={`text-item-name-${item.id}`}>
                      {item.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Size: {item.size}
                    </p>
                    <p className="font-medium" data-testid={`text-item-price-${item.id}`}>
                      ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => updateQuantity(item.id, item.size, Math.max(1, item.quantity - 1))}
                      data-testid={`button-decrease-${item.id}`}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="text-lg font-medium px-4" data-testid={`text-quantity-${item.id}`}>
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                      data-testid={`button-increase-${item.id}`}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFromCart(item.id, item.size)}
                    className="text-destructive hover:text-destructive/80"
                    data-testid={`button-remove-${item.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex justify-end mt-4">
                  <span className="text-lg font-medium" data-testid={`text-item-total-${item.id}`}>
                    Subtotal: ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="bg-card p-6 rounded-lg h-fit">
            <h3 className="text-xl font-medium mb-6">Order Summary</h3>
            
            <div className="space-y-3 mb-6">
              {cart.map((item) => (
                <div key={`${item.id}-${item.size}`} className="flex justify-between text-sm">
                  <span>{item.name} ({item.size}) x {item.quantity}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <Separator className="my-4" />
            
            <div className="space-y-2 mb-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span data-testid="text-subtotal">${getCartTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-medium">
                <span>Total</span>
                <span data-testid="text-total">${getCartTotal().toFixed(2)}</span>
              </div>
            </div>

            <Button
              onClick={() => setLocation("/checkout")}
              className="w-full bg-primary text-primary-foreground py-4 text-lg font-medium hover:bg-primary/90 transition-all hover:-translate-y-1"
              data-testid="button-checkout"
            >
              PROCEED TO CHECKOUT
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
