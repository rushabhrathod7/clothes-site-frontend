import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { API_URL } from "@/config";
import { Link } from "react-router";

const CategorySection = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/public/categories`);
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const result = await response.json();
        // Extract the categories array from the data property
        if (result.data && Array.isArray(result.data)) {
          setCategories(result.data);
        } else {
          throw new Error("Invalid data format received from API");
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Animation variants
  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };
  
  const itemFadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  if (loading) {
    return (
      <div className="py-12 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-red-500">Error loading categories: {error}</p>
        <button 
          className="mt-4 px-4 py-2 bg-teal-500 text-white rounded hover:bg-teal-600"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <motion.section
      className="py-12 bg-white"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={staggerContainer}
    >
      <div className="container mx-auto px-4 md:px-6">
        <motion.h2
          className="text-2xl md:text-3xl font-bold mb-8 text-center text-gray-800"
          variants={fadeIn}
        >
          Shop by Category
        </motion.h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {categories.map((category) => (
            <motion.div
              key={category._id}
              className="flex flex-col items-center group"
              variants={itemFadeIn}
              whileHover={{ y: -5 }}
            >
              <Link 
                to={`/shop?category=${category._id}`}
                className="flex flex-col items-center w-full"
              >
                <div className="bg-gray-100 rounded-xl p-4 w-full aspect-square flex items-center justify-center mb-3 group-hover:shadow-md transition-all duration-300">
                  <img 
                    src={category.image?.url || "/placeholder-image.png"} 
                    alt={category.name} 
                    className="max-w-full max-h-full object-contain" 
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/placeholder-image.png";
                    }}
                  />
                </div>
                <span className="font-medium text-gray-800 group-hover:text-teal-600 transition-colors">
                  {category.name}
                </span>
                {category.description && (
                  <p className="text-sm text-gray-500 text-center mt-1">
                    {category.description}
                  </p>
                )}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
};

export default CategorySection;