import { useState, useEffect } from "react";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Check } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface ShippingInfo {
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  city: string;
  zipCode: string;
}

const CheckoutForm = ({ shippingInfo, total, couponCode }: { 
  shippingInfo: ShippingInfo; 
  total: number; 
  couponCode: string;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const { cart, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const createOrderMutation = useMutation({
    mutationFn: (orderData: any) => apiRequest("POST", "/api/orders", orderData),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      toast({
        title: "Payment Error",
        description: "Payment system not ready. Please refresh and try again.",
        variant: "destructive",
      });
      return;
    }
    
    setIsProcessing(true);

    try {
      // Confirm payment with Stripe using existing client secret
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + "/checkout",
        },
        redirect: "if_required", // This prevents automatic redirect
      });

      if (error) {
        console.error("Payment error:", error);
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }

      // Payment succeeded, now create order in database
      if (paymentIntent && paymentIntent.status === "succeeded") {
        const orderResponse = await createOrderMutation.mutateAsync({
          items: cart.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            size: item.size
          })),
          total: total.toString(),
          shippingInfo,
          status: "paid",
          stripePaymentId: paymentIntent.id
        });
        
        const orderData = await orderResponse.json();
        clearCart();
        
        // Redirect to order confirmation page with order data
        const orderInfo = {
          id: orderData.id,
          total: total.toString(),
          items: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            size: item.size
          }))
        };
        
        const orderParam = encodeURIComponent(JSON.stringify(orderInfo));
        setLocation(`/order/${orderData.id}?orderData=${orderParam}`);
      }
      
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast({
        title: "Error",
        description: error.message || "An error occurred during checkout",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };


  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-xl font-medium mb-4">Payment Information</h3>
        <div className="bg-card p-4 rounded-lg">
          <PaymentElement />
        </div>
      </div>
      
      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full bg-primary text-primary-foreground py-4 text-lg font-medium hover:bg-primary/90 transition-all hover:-translate-y-1"
        data-testid="button-place-order"
      >
        {isProcessing ? "Processing..." : `PLACE ORDER - $${total.toFixed(2)}`}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const { cart, getCartTotal } = useCart();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discount, setDiscount] = useState(0);
  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    firstName: "",
    lastName: "",
    email: "",
    address: "",
    city: "",
    zipCode: ""
  });

  const subtotal = getCartTotal();
  const total = Math.max(0, subtotal - discount);

  const validateCouponMutation = useMutation({
    mutationFn: (code: string) => apiRequest("POST", "/api/coupons/validate", { code }),
    onSuccess: async (response: any) => {
      const coupon = await response.json();
      setAppliedCoupon(coupon);
      
      let discountAmount = 0;
      if (coupon.type === 'percentage') {
        discountAmount = subtotal * (Number(coupon.discount) / 100);
      } else {
        discountAmount = Number(coupon.discount);
      }
      setDiscount(discountAmount);
      
      toast({ title: "Coupon applied successfully!" });
    },
    onError: () => {
      toast({ title: "Invalid or expired coupon", variant: "destructive" });
    }
  });

  useEffect(() => {
    if (cart.length === 0) {
      setLocation("/cart");
      return;
    }

    // Create PaymentIntent
    apiRequest("POST", "/api/create-payment-intent", { 
      amount: total,
      couponId: appliedCoupon?.code 
    })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret);
      })
      .catch(() => {
        toast({ 
          title: "Error", 
          description: "Failed to initialize payment", 
          variant: "destructive" 
        });
      });
  }, [cart, total, appliedCoupon]);

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      toast({ title: "Please enter a coupon code", variant: "destructive" });
      return;
    }
    validateCouponMutation.mutate(couponCode.trim().toUpperCase());
  };

  const handleShippingChange = (field: keyof ShippingInfo, value: string) => {
    setShippingInfo(prev => ({ ...prev, [field]: value }));
  };

  if (cart.length === 0) {
    return null;
  }

  if (!clientSecret) {
    return (
      <div className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-light tracking-wide text-center mb-12">CHECKOUT</h1>
        
        <div className="grid md:grid-cols-2 gap-12">
          {/* Shipping Form */}
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-medium mb-6">Shipping Information</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={shippingInfo.firstName}
                      onChange={(e) => handleShippingChange("firstName", e.target.value)}
                      placeholder="First Name"
                      data-testid="input-first-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={shippingInfo.lastName}
                      onChange={(e) => handleShippingChange("lastName", e.target.value)}
                      placeholder="Last Name"
                      data-testid="input-last-name"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={shippingInfo.email}
                    onChange={(e) => handleShippingChange("email", e.target.value)}
                    placeholder="Email"
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={shippingInfo.address}
                    onChange={(e) => handleShippingChange("address", e.target.value)}
                    placeholder="Address"
                    data-testid="input-address"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={shippingInfo.city}
                      onChange={(e) => handleShippingChange("city", e.target.value)}
                      placeholder="City"
                      data-testid="input-city"
                    />
                  </div>
                  <div>
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      value={shippingInfo.zipCode}
                      onChange={(e) => handleShippingChange("zipCode", e.target.value)}
                      placeholder="ZIP Code"
                      data-testid="input-zip"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-6">Discount Code</h3>
              <div className="flex space-x-2">
                <Input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter coupon code"
                  data-testid="input-coupon-code"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleApplyCoupon}
                  disabled={validateCouponMutation.isPending}
                  data-testid="button-apply-coupon"
                >
                  {validateCouponMutation.isPending ? "Applying..." : "Apply"}
                </Button>
              </div>
            </div>

            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm 
                shippingInfo={shippingInfo} 
                total={total} 
                couponCode={appliedCoupon?.code || ""} 
              />
            </Elements>
          </div>

          {/* Order Summary */}
          <div className="bg-card p-6 rounded-lg h-fit">
            <h3 className="text-xl font-medium mb-6">Order Summary</h3>
            <div className="space-y-4 mb-6">
              {cart.map((item) => (
                <div key={`${item.id}-${item.size}`} className="flex justify-between">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Size: {item.size} • Qty: {item.quantity}
                    </p>
                  </div>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            <Separator className="my-4" />
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span data-testid="text-checkout-subtotal">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-primary">
                  <span>Discount ({appliedCoupon.code})</span>
                  <span data-testid="text-discount-amount">-${discount.toFixed(2)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-lg font-medium">
                <span>Total</span>
                <span data-testid="text-checkout-total">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
