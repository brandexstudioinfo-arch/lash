import { Leaf, Award, Truck } from "lucide-react";

export default function About() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-light tracking-wide mb-8">ABOUT LUXE</h1>
        <p className="text-xl text-muted-foreground leading-relaxed mb-12">
          Born from a passion for minimalist design and uncompromising quality, LUXE represents the intersection of luxury and streetwear. We believe that true style lies in simplicity, and every piece in our collection is crafted to embody this philosophy.
        </p>
        
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Leaf className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">Sustainable</h3>
            <p className="text-muted-foreground">Ethically sourced materials and responsible manufacturing processes.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">Premium Quality</h3>
            <p className="text-muted-foreground">Meticulously crafted with attention to every detail and finish.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">Fast Shipping</h3>
            <p className="text-muted-foreground">Free worldwide shipping on all orders with express options available.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
