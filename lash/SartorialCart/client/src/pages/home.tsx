import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <section className="relative min-h-screen flex items-center justify-center">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-card to-muted"></div>
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto fade-in">
        <h1 className="text-5xl md:text-7xl font-light tracking-wide mb-6">
          MINIMAL
          <span className="block font-bold">LUXURY</span>
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
          Premium streetwear designed for the modern minimalist. Crafted with precision, worn with confidence.
        </p>
        <div className="space-x-4">
          <Button 
            onClick={() => setLocation("/shop")} 
            className="luxury-btn bg-primary text-primary-foreground px-8 py-4 text-lg font-medium hover:bg-primary/90 transition-all hover:-translate-y-1"
            data-testid="button-shop-now"
          >
            SHOP NOW
          </Button>
          <Button 
            variant="outline"
            onClick={() => setLocation("/about")} 
            className="luxury-btn border border-border text-foreground px-8 py-4 text-lg font-medium hover:bg-muted transition-all hover:-translate-y-1"
            data-testid="button-discover"
          >
            DISCOVER
          </Button>
        </div>
      </div>
    </section>
  );
}
