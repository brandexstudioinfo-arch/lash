import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export default function OrderConfirmation() {
  const [, params] = useRoute("/order/:id");
  const [, setLocation] = useLocation();
  const [orderData, setOrderData] = useState<{
    id: string;
    total: string;
    items: Array<{
      name: string;
      quantity: number;
      size: string;
    }>;
  } | null>(null);

  useEffect(() => {
    // Get order data from URL search params (passed from checkout)
    const urlParams = new URLSearchParams(window.location.search);
    const orderDataParam = urlParams.get('orderData');
    
    if (orderDataParam) {
      try {
        const data = JSON.parse(decodeURIComponent(orderDataParam));
        setOrderData(data);
      } catch (error) {
        console.error('Failed to parse order data:', error);
      }
    } else if (params?.id) {
      // Set basic order data with just the ID if no full data is available
      setOrderData({
        id: params.id,
        total: "0.00",
        items: []
      });
    }
  }, [params?.id]);

  if (!orderData && !params?.id) {
    return (
      <div className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-light tracking-wide mb-8">Order Not Found</h1>
          <p className="text-muted-foreground mb-6">
            We couldn't find your order. Please check your email for confirmation details.
          </p>
          <Button 
            onClick={() => setLocation("/shop")}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid="button-continue-shopping-error"
          >
            CONTINUE SHOPPING
          </Button>
        </div>
      </div>
    );
  }

  const orderId = orderData?.id || params?.id || "";

  return (
    <div className="py-20 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-light tracking-wide mb-4">Order Confirmed!</h1>
          <p className="text-muted-foreground text-lg">
            Thank you for your purchase. Your order has been successfully placed.
          </p>
        </div>

        <div className="bg-card p-8 rounded-lg mb-8">
          <h2 className="text-xl font-medium mb-6">Order Details</h2>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-border">
              <span className="text-muted-foreground">Order ID</span>
              <span className="font-mono text-sm" data-testid="text-order-id">
                #{orderId.slice(0, 8).toUpperCase()}
              </span>
            </div>
            
            {orderData?.total && (
              <div className="flex justify-between items-center pb-4 border-b border-border">
                <span className="text-muted-foreground">Total Amount</span>
                <span className="font-semibold" data-testid="text-order-total">
                  ${parseFloat(orderData.total).toFixed(2)}
                </span>
              </div>
            )}

            {orderData?.items && orderData.items.length > 0 && (
              <div>
                <h3 className="font-medium mb-3">Items Ordered</h3>
                <div className="space-y-2">
                  {orderData.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span>{item.name} (Size: {item.size})</span>
                      <span>Qty: {item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-muted p-6 rounded-lg mb-8">
          <h3 className="font-medium mb-3">What's Next?</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• You'll receive an email confirmation shortly</li>
            <li>• Your order will be processed within 24 hours</li>
            <li>• Shipping typically takes 3-5 business days</li>
            <li>• You'll receive tracking information once shipped</li>
          </ul>
        </div>

        <div className="text-center">
          <Button
            onClick={() => setLocation("/")}
            className="bg-primary text-primary-foreground px-8 py-3 hover:bg-primary/90 transition-all hover:-translate-y-1 mr-4"
            data-testid="button-continue-shopping-success"
          >
            CONTINUE SHOPPING
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation("/contact")}
            className="px-8 py-3"
            data-testid="button-contact-support"
          >
            CONTACT SUPPORT
          </Button>
        </div>
      </div>
    </div>
  );
}