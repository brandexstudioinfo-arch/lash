import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/product/product-card";
import { Product } from "@shared/schema";

export default function Shop() {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["/api/products", activeCategory === "all" ? undefined : activeCategory],
    enabled: true,
  });

  const categories = [
    { id: "all", label: "All" },
    { id: "hoodies", label: "Hoodies" },
    { id: "sweatpants", label: "Sweatpants" }
  ];

  if (isLoading) {
    return (
      <div className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-muted rounded-lg mb-4"></div>
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-light tracking-wide mb-4">COLLECTION</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Curated essentials for the discerning individual. Every piece tells a story of craftsmanship and attention to detail.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex justify-center mb-12">
          <div className="flex space-x-4 bg-card rounded-lg p-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={activeCategory === category.id ? "default" : "ghost"}
                onClick={() => setActiveCategory(category.id)}
                className={`px-6 py-2 rounded-md transition-all ${
                  activeCategory === category.id 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
                data-testid={`button-category-${category.id}`}
              >
                {category.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8" data-testid="product-grid">
          {(products as Product[]).map((product: Product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {(products as Product[]).length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">No products found in this category.</p>
          </div>
        )}
      </div>
    </section>
  );
}
