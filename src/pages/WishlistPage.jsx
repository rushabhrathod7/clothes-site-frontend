import { useState } from "react";
import {
  Heart,
  ShoppingCart,
  Trash2,
  Share2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Sample wishlist data
const initialWishlistItems = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    price: 149.99,
    rating: 4.5,
    image: "https://placehold.co/300x300?text=Product",
    category: "electronics",
    inStock: true,
  },
  {
    id: 2,
    name: "Organic Cotton T-Shirt",
    price: 29.99,
    rating: 4.2,
    image: "https://placehold.co/300x300?text=Product",
    category: "clothing",
    inStock: true,
  },
  {
    id: 3,
    name: "Stainless Steel Water Bottle",
    price: 24.99,
    rating: 4.8,
    image: "https://placehold.co/300x300?text=Product",
    category: "home",
    inStock: true,
  },
  {
    id: 4,
    name: "Professional DSLR Camera",
    price: 899.99,
    rating: 4.9,
    image: "https://placehold.co/300x300?text=Product",
    category: "electronics",
    inStock: false,
  },
  {
    id: 5,
    name: "Leather Weekend Bag",
    price: 199.99,
    rating: 4.7,
    image: "https://placehold.co/300x300?text=Product",
    category: "accessories",
    inStock: true,
  },
  {
    id: 6,
    name: "Smart Fitness Watch",
    price: 129.99,
    rating: 4.4,
    image: "https://placehold.co/300x300?text=Product",
    category: "electronics",
    inStock: true,
  },
];

// Wishlist item component
const WishlistItem = ({ item, removeFromWishlist, addToCart }) => {
  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <div className="relative pt-[100%] bg-gray-100">
        <img
          src={item.image}
          alt={item.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full h-8 w-8"
          onClick={() => removeFromWishlist(item.id)}
        >
          <Trash2 className="h-4 w-4 text-gray-700" />
        </Button>
      </div>
      <CardContent className="flex-grow pt-4">
        <Badge variant="outline" className="mb-2">
          {item.category}
        </Badge>
        <h3 className="font-semibold text-base mb-1 line-clamp-2">
          {item.name}
        </h3>
        <div className="flex items-center gap-1 mb-1">
          {"★".repeat(Math.floor(item.rating))}
          {item.rating % 1 >= 0.5 ? "★" : ""}
          {"☆".repeat(5 - Math.ceil(item.rating))}
          <span className="text-xs text-gray-500 ml-1">{item.rating}</span>
        </div>
        <div className="font-medium mt-2">${item.price.toFixed(2)}</div>
      </CardContent>
      <CardFooter className="pt-0 pb-4">
        <div className="w-full">
          <Button
            className="w-full"
            disabled={!item.inStock}
            onClick={() => addToCart(item)}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            {item.inStock ? "Add to Cart" : "Out of Stock"}
          </Button>
          <div className="flex items-center justify-center mt-3">
            <Button variant="ghost" size="sm" className="text-xs text-gray-500">
              <Share2 className="mr-1 h-3 w-3" /> Share
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};

// Empty wishlist component
const EmptyWishlist = () => {
  return (
    <div className="text-center py-16">
      <div className="mx-auto rounded-full bg-gray-100 p-5 w-16 h-16 flex items-center justify-center mb-4">
        <Heart className="h-8 w-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium mb-2">Your wishlist is empty</h3>
      <p className="text-gray-500 mb-6 max-w-md mx-auto">
        Items added to your wishlist will be saved here for you to revisit
        later.
      </p>
      <Button asChild>
        <a href="#">Start Shopping</a>
      </Button>
    </div>
  );
};

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState(initialWishlistItems);
  const [activeCategory, setActiveCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [cartNotification, setCartNotification] = useState(false);
  const itemsPerPage = 4;

  // Filter items by category
  const filteredItems =
    activeCategory === "all"
      ? wishlistItems
      : wishlistItems.filter((item) => item.category === activeCategory);

  // Get categories for tabs
  const categories = [
    "all",
    ...new Set(wishlistItems.map((item) => item.category)),
  ];

  // Pagination
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const currentItems = filteredItems.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const removeFromWishlist = (id) => {
    setWishlistItems(wishlistItems.filter((item) => item.id !== id));
  };

  const addToCart = (item) => {
    // In a real app, this would add to cart state or send to an API
    setCartNotification(true);
    setTimeout(() => setCartNotification(false), 3000);
  };

  const changePage = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-2xl font-bold flex items-center mb-6">
        <Heart className="mr-2 h-6 w-6 text-red-500" /> My Wishlist
      </h1>

      {cartNotification && (
        <Alert className="mb-6 bg-green-50 border-green-200">
          <AlertCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-600 ml-2">
            Item added to cart successfully!
          </AlertDescription>
        </Alert>
      )}

      {wishlistItems.length === 0 ? (
        <EmptyWishlist />
      ) : (
        <>
          <Tabs
            defaultValue="all"
            className="mb-8"
            onValueChange={setActiveCategory}
          >
            <TabsList className="mb-6 w-full overflow-x-auto flex justify-start sm:justify-center">
              {categories.map((category) => (
                <TabsTrigger
                  key={category}
                  value={category}
                  className="capitalize"
                  onClick={() => setPage(1)}
                >
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>

            {categories.map((category) => (
              <TabsContent key={category} value={category} className="mt-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  {currentItems.map((item) => (
                    <WishlistItem
                      key={item.id}
                      item={item}
                      removeFromWishlist={removeFromWishlist}
                      addToCart={addToCart}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-8 gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => changePage(Math.max(1, page - 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <div className="flex items-center gap-1">
                      {[...Array(totalPages)].map((_, i) => (
                        <Button
                          key={i}
                          variant={page === i + 1 ? "default" : "outline"}
                          size="icon"
                          className="w-8 h-8"
                          onClick={() => changePage(i + 1)}
                        >
                          {i + 1}
                        </Button>
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => changePage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </>
      )}
    </div>
  );
}
