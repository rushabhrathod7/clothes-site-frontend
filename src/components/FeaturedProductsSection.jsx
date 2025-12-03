import React, { useState, useEffect } from "react";
import { ShoppingCart, Heart, ChevronRight } from "lucide-react";
import ProductRating from "./products/ProductRating";
import { API_URL } from "@/config";

const FeaturedProductsSection = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${API_URL}/public/products?featured=true`
        );

        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }

        const data = await response.json();
        setProducts(data.data || []);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="py-12 bg-gray-50">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <p className="text-gray-600">Loading featured products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 bg-gray-50">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <p className="text-red-500">Error loading products: {error}</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="py-12 bg-gray-50">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <p className="text-gray-600">
            No featured products available at the moment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="py-12 bg-gray-50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
            Featured Products
          </h2>
          <a
            href="#"
            className="text-teal-600 hover:text-teal-800 font-medium flex items-center hover:translate-x-1 transition-transform"
          >
            View All
            <ChevronRight size={16} className="ml-1" />
          </a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:-translate-y-1"
            >
              <div className="relative">
                <img
                  src={
                    product.images && product.images.length > 0
                      ? product.images[0].url
                      : "https://placehold.co/400x320?text=No+Image"
                  }
                  alt={product.name}
                  className="w-full h-64 object-cover"
                />
                <button className="absolute top-2 right-2 bg-white rounded-full p-2 text-gray-700 hover:text-red-500 shadow-md hover:scale-110 transition-transform">
                  <Heart size={18} />
                </button>
              </div>
              <div className="p-4">
                <h3 className="font-medium text-gray-900 mb-1">
                  {product.name}
                </h3>
                <div className="mb-2">
                  <ProductRating
                    rating={product.rating || 0}
                    reviewCount={product.numReviews || 0}
                    size="sm"
                    className="mb-1"
                  />
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div>
                    <span className="text-lg font-bold text-teal-600">
                      ₹{product.price.toFixed(2)}
                    </span>
                  </div>
                  <button className="bg-teal-600 text-white p-2 rounded-lg hover:bg-teal-700 transition-colors hover:scale-105 active:scale-95">
                    <ShoppingCart size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProductsSection;
