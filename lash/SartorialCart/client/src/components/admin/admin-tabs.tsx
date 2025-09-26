import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, DollarSign, ShoppingCart, Package, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Product, Order, Coupon, User } from "@shared/schema";

export default function AdminTabs() {
  const [activeTab, setActiveTab] = useState("overview");
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [orderDetailsModalOpen, setOrderDetailsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    images: [""],
    stock: ""
  });

  const [couponForm, setCouponForm] = useState({
    code: "",
    discount: "",
    type: "percentage",
    maxUses: "",
    expiryDate: ""
  });

  // Queries
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: coupons = [] } = useQuery<Coupon[]>({
    queryKey: ["/api/coupons"],
  });

  // Mutations
  const createProductMutation = useMutation({
    mutationFn: (productData: any) => apiRequest("POST", "/api/products", productData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setProductModalOpen(false);
      resetProductForm();
      toast({ title: "Product created successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to create product", variant: "destructive" });
    }
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      apiRequest("PUT", `/api/products/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setProductModalOpen(false);
      resetProductForm();
      toast({ title: "Product updated successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to update product", variant: "destructive" });
    }
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product deleted successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to delete product", variant: "destructive" });
    }
  });

  const createCouponMutation = useMutation({
    mutationFn: (couponData: any) => apiRequest("POST", "/api/coupons", couponData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/coupons"] });
      setCouponModalOpen(false);
      resetCouponForm();
      toast({ title: "Coupon created successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to create coupon", variant: "destructive" });
    }
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      apiRequest("PUT", `/api/orders/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Order status updated!" });
    },
    onError: () => {
      toast({ title: "Failed to update order status", variant: "destructive" });
    }
  });

  const deleteCouponMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/coupons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/coupons"] });
      toast({ title: "Coupon deleted successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to delete coupon", variant: "destructive" });
    }
  });

  const resetProductForm = () => {
    setProductForm({
      name: "",
      description: "",
      price: "",
      category: "",
      images: [""],
      stock: ""
    });
    setEditingProduct(null);
  };

  const resetCouponForm = () => {
    setCouponForm({
      code: "",
      discount: "",
      type: "percentage",
      maxUses: "",
      expiryDate: ""
    });
    setEditingCoupon(null);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...productForm,
      price: parseFloat(productForm.price),
      stock: parseInt(productForm.stock),
      images: productForm.images.filter(img => img.trim() !== "")
    };

    if (editingProduct) {
      updateProductMutation.mutate({ id: editingProduct.id, data });
    } else {
      createProductMutation.mutate(data);
    }
  };

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...couponForm,
      discount: parseFloat(couponForm.discount),
      maxUses: parseInt(couponForm.maxUses),
      expiryDate: new Date(couponForm.expiryDate).toISOString()
    };

    createCouponMutation.mutate(data);
  };

  const editProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      images: product.images,
      stock: product.stock.toString()
    });
    setProductModalOpen(true);
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: DollarSign },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "users", label: "Users", icon: Users },
    { id: "coupons", label: "Coupons", icon: DollarSign }
  ];

  // Calculate overview stats
  const totalSales = orders.reduce((sum, order) => sum + Number(order.total), 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;

  return (
    <div>
      {/* Tab Navigation */}
      <div className="flex space-x-4 mb-8">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          return (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "default" : "outline"}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2 ${
                activeTab === tab.id 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-card text-foreground hover:bg-muted"
              }`}
              data-testid={`button-tab-${tab.id}`}
            >
              <IconComponent className="w-4 h-4 mr-2" />
              {tab.label}
            </Button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div data-testid="tab-overview">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-card p-6 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Total Sales</p>
                  <p className="text-2xl font-bold" data-testid="text-total-sales">
                    ${totalSales.toFixed(2)}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-primary" />
              </div>
            </div>
            <div className="bg-card p-6 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Orders</p>
                  <p className="text-2xl font-bold" data-testid="text-total-orders">
                    {totalOrders}
                  </p>
                </div>
                <ShoppingCart className="w-8 h-8 text-primary" />
              </div>
            </div>
            <div className="bg-card p-6 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Products</p>
                  <p className="text-2xl font-bold" data-testid="text-total-products">
                    {totalProducts}
                  </p>
                </div>
                <Package className="w-8 h-8 text-primary" />
              </div>
            </div>
            <div className="bg-card p-6 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Active Coupons</p>
                  <p className="text-2xl font-bold">
                    {coupons.filter(c => c.active).length}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-primary" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === "products" && (
        <div data-testid="tab-products">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-medium">Product Management</h3>
            <Dialog open={productModalOpen} onOpenChange={setProductModalOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={resetProductForm}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-add-product"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleProductSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="productName">Product Name</Label>
                    <Input
                      id="productName"
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      required
                      data-testid="input-product-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="productDescription">Description</Label>
                    <Textarea
                      id="productDescription"
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      required
                      data-testid="textarea-product-description"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="productPrice">Price</Label>
                      <Input
                        id="productPrice"
                        type="number"
                        step="0.01"
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        required
                        data-testid="input-product-price"
                      />
                    </div>
                    <div>
                      <Label htmlFor="productStock">Stock</Label>
                      <Input
                        id="productStock"
                        type="number"
                        value={productForm.stock}
                        onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                        required
                        data-testid="input-product-stock"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="productCategory">Category</Label>
                    <Select
                      value={productForm.category}
                      onValueChange={(value) => setProductForm({ ...productForm, category: value })}
                    >
                      <SelectTrigger data-testid="select-product-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hoodies">Hoodies</SelectItem>
                        <SelectItem value="sweatpants">Sweatpants</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Product Images (URLs)</Label>
                    {productForm.images.map((image, index) => (
                      <Input
                        key={index}
                        value={image}
                        onChange={(e) => {
                          const newImages = [...productForm.images];
                          newImages[index] = e.target.value;
                          setProductForm({ ...productForm, images: newImages });
                        }}
                        placeholder="Image URL"
                        className="mb-2"
                        data-testid={`input-product-image-${index}`}
                      />
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setProductForm({ 
                        ...productForm, 
                        images: [...productForm.images, ""] 
                      })}
                      data-testid="button-add-image"
                    >
                      Add Image URL
                    </Button>
                  </div>
                  <Button
                    type="submit"
                    disabled={createProductMutation.isPending || updateProductMutation.isPending}
                    className="w-full"
                    data-testid="button-save-product"
                  >
                    {editingProduct ? "Update Product" : "Create Product"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-card rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4">Product</th>
                    <th className="text-left p-4">Category</th>
                    <th className="text-left p-4">Price</th>
                    <th className="text-left p-4">Stock</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-t border-border">
                      <td className="p-4" data-testid={`text-product-${product.id}-name`}>
                        {product.name}
                      </td>
                      <td className="p-4 capitalize">{product.category}</td>
                      <td className="p-4">${Number(product.price).toFixed(2)}</td>
                      <td className="p-4">{product.stock}</td>
                      <td className="p-4">
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => editProduct(product)}
                            className="text-primary hover:text-primary/80"
                            data-testid={`button-edit-product-${product.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteProductMutation.mutate(product.id)}
                            className="text-destructive hover:text-destructive/80"
                            data-testid={`button-delete-product-${product.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div data-testid="tab-orders">
          <h3 className="text-xl font-medium mb-6">Order Management</h3>
          
          <div className="bg-card rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4">Order ID</th>
                    <th className="text-left p-4">Customer</th>
                    <th className="text-left p-4">Total</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Date</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-t border-border">
                      <td className="p-4 font-mono text-sm" data-testid={`text-order-${order.id}-id`}>
                        #{order.id.slice(0, 8)}
                      </td>
                      <td className="p-4">
                        {order.shippingInfo.firstName} {order.shippingInfo.lastName}
                      </td>
                      <td className="p-4">${Number(order.total).toFixed(2)}</td>
                      <td className="p-4">
                        <Select
                          value={order.status}
                          onValueChange={(status) => updateOrderStatusMutation.mutate({ id: order.id, status })}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="unpaid">Unpaid</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-4">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-primary/80"
                          onClick={() => {
                            setViewingOrder(order);
                            setOrderDetailsModalOpen(true);
                          }}
                          data-testid={`button-view-order-${order.id}`}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && (
        <div data-testid="tab-users">
          <h3 className="text-xl font-medium mb-6">User Management</h3>
          
          <div className="bg-card rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4">Email</th>
                    <th className="text-left p-4">Role</th>
                    <th className="text-left p-4">Orders</th>
                    <th className="text-left p-4">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {/* This would be populated with actual user data in a real app */}
                  <tr className="border-t border-border">
                    <td className="p-4 text-muted-foreground" colSpan={4}>
                      User management requires additional backend implementation
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Coupons Tab */}
      {activeTab === "coupons" && (
        <div data-testid="tab-coupons">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-medium">Coupon Management</h3>
            <Dialog open={couponModalOpen} onOpenChange={setCouponModalOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={resetCouponForm}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-add-coupon"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Coupon
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Coupon</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCouponSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="couponCode">Coupon Code</Label>
                    <Input
                      id="couponCode"
                      value={couponForm.code}
                      onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                      placeholder="WELCOME10"
                      required
                      data-testid="input-coupon-code"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="couponDiscount">Discount</Label>
                      <Input
                        id="couponDiscount"
                        type="number"
                        step="0.01"
                        value={couponForm.discount}
                        onChange={(e) => setCouponForm({ ...couponForm, discount: e.target.value })}
                        required
                        data-testid="input-coupon-discount"
                      />
                    </div>
                    <div>
                      <Label htmlFor="couponType">Type</Label>
                      <Select
                        value={couponForm.type}
                        onValueChange={(value) => setCouponForm({ ...couponForm, type: value })}
                      >
                        <SelectTrigger data-testid="select-coupon-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage</SelectItem>
                          <SelectItem value="fixed">Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="maxUses">Max Uses</Label>
                    <Input
                      id="maxUses"
                      type="number"
                      value={couponForm.maxUses}
                      onChange={(e) => setCouponForm({ ...couponForm, maxUses: e.target.value })}
                      required
                      data-testid="input-coupon-max-uses"
                    />
                  </div>
                  <div>
                    <Label htmlFor="expiryDate">Expiry Date</Label>
                    <Input
                      id="expiryDate"
                      type="date"
                      value={couponForm.expiryDate}
                      onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                      required
                      data-testid="input-coupon-expiry"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={createCouponMutation.isPending}
                    className="w-full"
                    data-testid="button-save-coupon"
                  >
                    Create Coupon
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-card rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4">Code</th>
                    <th className="text-left p-4">Discount</th>
                    <th className="text-left p-4">Type</th>
                    <th className="text-left p-4">Expiry</th>
                    <th className="text-left p-4">Used</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((coupon) => (
                    <tr key={coupon.id} className="border-t border-border">
                      <td className="p-4 font-mono" data-testid={`text-coupon-${coupon.id}-code`}>
                        {coupon.code}
                      </td>
                      <td className="p-4">
                        {coupon.type === 'percentage' ? `${coupon.discount}%` : `$${coupon.discount}`}
                      </td>
                      <td className="p-4 capitalize">{coupon.type}</td>
                      <td className="p-4">
                        {new Date(coupon.expiryDate).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        {coupon.used}/{coupon.maxUses}
                      </td>
                      <td className="p-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteCouponMutation.mutate(coupon.id)}
                          className="text-destructive hover:text-destructive/80"
                          data-testid={`button-delete-coupon-${coupon.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      <Dialog open={orderDetailsModalOpen} onOpenChange={setOrderDetailsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          {viewingOrder && (
            <div className="space-y-6">
              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Order ID</Label>
                  <p className="font-mono text-sm" data-testid="text-order-details-id">#{viewingOrder.id}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <Badge variant={viewingOrder.status === 'paid' ? 'default' : 'secondary'}>
                    {viewingOrder.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Total</Label>
                  <p className="text-lg font-semibold">${Number(viewingOrder.total).toFixed(2)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Date</Label>
                  <p>{new Date(viewingOrder.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Customer Info */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Customer Information</Label>
                <div className="bg-muted p-4 rounded-lg">
                  <p><strong>Name:</strong> {viewingOrder.shippingInfo.firstName} {viewingOrder.shippingInfo.lastName}</p>
                  <p><strong>Email:</strong> {viewingOrder.shippingInfo.email}</p>
                  <p><strong>Address:</strong> {viewingOrder.shippingInfo.address}</p>
                  <p><strong>City:</strong> {viewingOrder.shippingInfo.city}, {viewingOrder.shippingInfo.zipCode}</p>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Order Items</Label>
                <div className="space-y-2">
                  {viewingOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">Size: {item.size} | Qty: {item.quantity}</p>
                      </div>
                      <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stripe Payment ID if available */}
              {viewingOrder.stripePaymentId && (
                <div>
                  <Label className="text-sm font-medium">Stripe Payment ID</Label>
                  <p className="font-mono text-sm text-muted-foreground">{viewingOrder.stripePaymentId}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
