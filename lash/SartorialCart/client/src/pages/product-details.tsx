import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Star, Check, Minus, Plus } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Product, Review } from "@shared/schema";

export default function ProductDetails() {
  const [, params] = useRoute("/product/:id");
  const [, setLocation] = useLocation();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: "",
    userName: ""
  });

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["/api/products", params?.id],
    enabled: !!params?.id,
  });

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ["/api/products", params?.id, "reviews"],
    enabled: !!params?.id,
  });

  const reviewMutation = useMutation({
    mutationFn: (reviewData: any) => 
      apiRequest("POST", `/api/products/${params?.id}/reviews`, reviewData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", params?.id, "reviews"] });
      setReviewForm({ rating: 5, comment: "", userName: "" });
      toast({ title: "Review submitted successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to submit review", variant: "destructive" });
    }
  });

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
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.userName.trim() || !reviewForm.comment.trim()) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }
    reviewMutation.mutate(reviewForm);
  };

  if (isLoading || !product) {
    return (
      <div className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="aspect-square bg-muted rounded-lg animate-pulse"></div>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square bg-muted rounded animate-pulse"></div>
                ))}
              </div>
            </div>
            <div className="space-y-6">
              <div className="h-8 bg-muted rounded animate-pulse"></div>
              <div className="h-6 bg-muted rounded animate-pulse"></div>
              <div className="h-20 bg-muted rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const averageRating = reviews.length > 0 
    ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length 
    : 0;

  const sizes = ["XS", "S", "M", "L", "XL"];

  return (
    <div className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-muted rounded-lg overflow-hidden">
              <img 
                src={product.images[selectedImageIndex]} 
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="img-product-main"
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
                  data-testid={`button-image-${index}`}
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
            <div>
              <h1 className="text-3xl font-light tracking-wide mb-2" data-testid="text-product-name">
                {product.name}
              </h1>
              <p className="text-2xl font-medium" data-testid="text-product-price">
                ${Number(product.price).toFixed(2)}
              </p>
            </div>

            {/* Rating */}
            <div className="flex items-center space-x-2">
              <div className="flex text-yellow-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(averageRating) ? "fill-current" : ""
                    }`}
                  />
                ))}
              </div>
              <span className="text-muted-foreground" data-testid="text-rating">
                ({averageRating.toFixed(1)}) • {reviews.length} reviews
              </span>
            </div>

            <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">
              {product.description}
            </p>

            {/* Size Selection */}
            <div>
              <Label className="text-lg font-medium mb-3 block">Size</Label>
              <div className="flex space-x-2">
                {sizes.map((size) => (
                  <Button
                    key={size}
                    variant={selectedSize === size ? "default" : "outline"}
                    onClick={() => setSelectedSize(size)}
                    className="px-4 py-2"
                    data-testid={`button-size-${size}`}
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div>
              <Label className="text-lg font-medium mb-3 block">Quantity</Label>
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  data-testid="button-decrease-quantity"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="text-lg font-medium px-4" data-testid="text-quantity">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  data-testid="button-increase-quantity"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              className="w-full bg-primary text-primary-foreground py-4 text-lg font-medium hover:bg-primary/90 transition-all hover:-translate-y-1"
              data-testid="button-add-to-cart"
            >
              ADD TO CART
            </Button>

            {/* Product Features */}
            <div className="border-t border-border pt-6">
              <h4 className="text-lg font-medium mb-3">Features</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-primary mr-2" />
                  Premium cotton blend
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-primary mr-2" />
                  Pre-shrunk fabric
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-primary mr-2" />
                  Machine washable
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-primary mr-2" />
                  Sustainable materials
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="border-t border-border pt-16">
          <h3 className="text-2xl font-medium mb-8">Customer Reviews</h3>
          
          {/* Add Review Form */}
          <div className="bg-card p-6 rounded-lg mb-8">
            <h4 className="text-lg font-medium mb-4">Write a Review</h4>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <Label>Your Name</Label>
                <Input
                  value={reviewForm.userName}
                  onChange={(e) => setReviewForm({ ...reviewForm, userName: e.target.value })}
                  placeholder="Enter your name"
                  data-testid="input-review-name"
                />
              </div>
              <div>
                <Label>Rating</Label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                      className={`text-2xl ${
                        star <= reviewForm.rating ? "text-yellow-500" : "text-gray-300"
                      }`}
                      data-testid={`button-rating-${star}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label>Your Review</Label>
                <Textarea
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Write your review..."
                  rows={4}
                  data-testid="textarea-review-comment"
                />
              </div>
              <Button
                type="submit"
                disabled={reviewMutation.isPending}
                data-testid="button-submit-review"
              >
                {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </div>

          {/* Reviews List */}
          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="border-b border-border pb-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium">
                        {review.userName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="font-medium" data-testid={`text-reviewer-${review.id}`}>
                      {review.userName}
                    </span>
                  </div>
                  <div className="flex text-yellow-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating ? "fill-current" : ""
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-muted-foreground" data-testid={`text-review-${review.id}`}>
                  {review.comment}
                </p>
              </div>
            ))}
            {reviews.length === 0 && (
              <p className="text-muted-foreground text-center py-8">
                No reviews yet. Be the first to review this product!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
