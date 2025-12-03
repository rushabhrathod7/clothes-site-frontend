import React, { useState, useEffect } from "react";
import {
  ShoppingCart,
  Heart,
  ChevronLeft,
  ChevronRight,
  Search,
  Truck,
  Shield,
  Clock,
  Star,
} from "lucide-react";
import { motion } from "motion/react";

// Import our new components
import CategorySection from "../components/CategorySection";
import FeaturedProductsSection from "../components/FeaturedProductsSection";
import NewArrivalsSection from "../components/NewArrivalsSection";

const getPlaceholder = (width, height, text = "Image") =>
  `https://placehold.co/${width}x${height}?text=${encodeURIComponent(text)}`;

export default function Homepage() {
  // Carousel state
  const [currentSlide, setCurrentSlide] = useState(0);

  const carouselItems = [
    {
      title: "Spring Collection 2025",
      description:
        "Discover fresh styles for the new season with up to 40% off",
      buttonText: "Shop Now",
      image: getPlaceholder(1200, 500, "Spring Collection"),
      bgColor: "from-emerald-600 to-teal-800",
    },
    {
      title: "Tech Gadgets Sale",
      description: "Latest electronics at unbeatable prices",
      buttonText: "Explore Deals",
      image: getPlaceholder(1200, 500, "Tech Gadgets"),
      bgColor: "from-blue-600 to-indigo-800",
    },
    {
      title: "Home Essentials",
      description: "Transform your space with our curated collection",
      buttonText: "Shop Collection",
      image: getPlaceholder(1200, 500, "Home Essentials"),
      bgColor: "from-amber-500 to-orange-700",
    },
  ];

  // Auto-advance carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) =>
        prev === carouselItems.length - 1 ? 0 : prev + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) =>
      prev === carouselItems.length - 1 ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentSlide((prev) =>
      prev === 0 ? carouselItems.length - 1 : prev - 1
    );
  };

  // Featured products
  const featuredProducts = [
    {
      id: 1,
      name: "Noise-Cancelling Headphones",
      price: 129.99,
      discount: 20,
      rating: 4.7,
      image: getPlaceholder(300, 300, "Product 1"),
    },
    {
      id: 2,
      name: "Smart Watch Series X",
      price: 199.99,
      discount: 15,
      rating: 4.5,
      image: getPlaceholder(300, 300, "Product 2"),
    },
    {
      id: 3,
      name: "Portable Bluetooth Speaker",
      price: 89.99,
      discount: 10,
      rating: 4.8,
      image: getPlaceholder(300, 300, "Product 3"),
    },
    {
      id: 4,
      name: "Ergonomic Laptop Stand",
      price: 49.99,
      discount: 5,
      rating: 4.6,
      image: getPlaceholder(300, 300, "Product 4"),
    },
  ];

  // Shop by categories
  const categories = [
    {
      name: "Electronics",
      icon: "🔌",
      image: getPlaceholder(150, 150, "Electronics"),
      color: "bg-blue-100",
    },
    {
      name: "Fashion",
      icon: "👕",
      image: getPlaceholder(150, 150, "Fashion"),
      color: "bg-pink-100",
    },
    {
      name: "Home & Garden",
      icon: "🏡",
      image: getPlaceholder(150, 150, "Home+Garden"),
      color: "bg-green-100",
    },
    {
      name: "Sports",
      icon: "⚽",
      image: getPlaceholder(150, 150, "Sports"),
      color: "bg-orange-100",
    },
    {
      name: "Beauty",
      icon: "💄",
      image: getPlaceholder(150, 150, "Beauty"),
      color: "bg-purple-100",
    },
  ];

  // New arrivals
  const newArrivals = [
    {
      id: 5,
      name: "Premium Fitness Tracker",
      price: 79.99,
      isNew: true,
      image: getPlaceholder(250, 250, "Arrival 1"),
    },
    {
      id: 6,
      name: "Fast-Charging Power Bank",
      price: 39.99,
      isNew: true,
      image: getPlaceholder(250, 250, "Arrival 2"),
    },
    {
      id: 7,
      name: "True Wireless Earbuds",
      price: 99.99,
      isNew: true,
      image: getPlaceholder(250, 250, "Arrival 3"),
    },
    {
      id: 8,
      name: "Polarized Sunglasses",
      price: 149.99,
      isNew: true,
      image: getPlaceholder(250, 250, "Arrival 4"),
    },
  ];

  // Animation variants
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  const scaleIn = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemFadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="bg-gray-50 text-gray-800">
      {/* Hero Carousel */}
      <section className="relative">
        <div className="relative h-96 md:h-[500px] overflow-hidden">
          {carouselItems.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{
                opacity: index === currentSlide ? 1 : 0,
                zIndex: index === currentSlide ? 10 : 0,
              }}
              transition={{ duration: 0.7 }}
              className={`absolute inset-0 w-full h-full bg-gradient-to-r ${item.bgColor}`}
            >
              <div className="container mx-auto px-4 md:px-6 h-full flex items-center">
                <div className="flex flex-col md:flex-row items-center justify-between w-full">
                  <motion.div
                    className="md:w-1/2 text-white mb-8 md:mb-0 z-10"
                    initial={{ opacity: 0, x: -50 }}
                    animate={
                      index === currentSlide
                        ? { opacity: 1, x: 0 }
                        : { opacity: 0, x: -50 }
                    }
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                      {item.title}
                    </h1>
                    <p className="text-lg mb-6">{item.description}</p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-white text-gray-900 font-semibold px-6 py-3 rounded-lg shadow-lg hover:bg-gray-100 transition-colors flex items-center space-x-2"
                    >
                      <span>{item.buttonText}</span>
                      <ChevronRight size={20} />
                    </motion.button>
                  </motion.div>
                  <motion.div
                    className="md:w-1/2 z-10"
                    initial={{ opacity: 0, x: 50 }}
                    animate={
                      index === currentSlide
                        ? { opacity: 1, x: 0 }
                        : { opacity: 0, x: 50 }
                    }
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="rounded-lg shadow-2xl"
                    />
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Carousel Controls */}
        <motion.button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-900 p-2 rounded-full shadow-md z-20"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <ChevronLeft size={24} />
        </motion.button>
        <motion.button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-900 p-2 rounded-full shadow-md z-20"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <ChevronRight size={24} />
        </motion.button>

        {/* Carousel Indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
          {carouselItems.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full ${
                index === currentSlide ? "bg-white" : "bg-white/50"
              }`}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              animate={
                index === currentSlide ? { scale: [1, 1.2, 1] } : { scale: 1 }
              }
              transition={index === currentSlide ? { duration: 0.5 } : {}}
            />
          ))}
        </div>
      </section>

      {/* Search Bar */}
      <motion.section
        className="py-8 bg-white shadow-md"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeIn}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-2xl mx-auto relative">
            <input
              type="text"
              placeholder="Search for products..."
              className="w-full py-3 px-4 pr-12 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent shadow-sm"
            />
            <motion.button
              className="absolute right-3 top-3"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Search size={20} className="text-teal-500" />
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* Categories Section */}
      <CategorySection categories={categories} />

      {/* Featured Products Section */}
      <FeaturedProductsSection products={featuredProducts} />

      {/* Promotional Banner */}
      <motion.section
        className="py-12 bg-gradient-to-r from-teal-600 to-emerald-600 text-white"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={scaleIn}
      >
        <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between">
          <div className="md:w-2/3 mb-6 md:mb-0">
            <motion.h2
              className="text-2xl md:text-3xl font-bold mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              Limited Time Offer
            </motion.h2>
            <motion.p
              className="text-lg"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Get free shipping on all orders over $50. Use code{" "}
              <span className="font-bold">FREESHIP</span> at checkout.
            </motion.p>
          </div>
          <motion.button
            className="px-6 py-3 bg-white text-teal-700 font-semibold rounded-lg shadow-lg hover:bg-gray-100 transition-colors flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <span>Shop Now</span>
            <ChevronRight size={20} />
          </motion.button>
        </div>
      </motion.section>

      {/* New Arrivals Section */}
      <NewArrivalsSection products={newArrivals} />

      {/* Features Section */}
      <motion.section
        className="py-12 bg-gray-50"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={staggerContainer}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              className="text-center p-8 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
              variants={itemFadeIn}
              whileHover={{ y: -5 }}
            >
              <div className="bg-teal-100 w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4">
                <Truck className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">
                Free Shipping
              </h3>
              <p className="text-gray-600">
                Free shipping on all orders over $50
              </p>
            </motion.div>
            <motion.div
              className="text-center p-8 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
              variants={itemFadeIn}
              whileHover={{ y: -5 }}
            >
              <div className="bg-teal-100 w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">
                24/7 Support
              </h3>
              <p className="text-gray-600">
                Our support team is always available
              </p>
            </motion.div>
            <motion.div
              className="text-center p-8 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
              variants={itemFadeIn}
              whileHover={{ y: -5 }}
            >
              <div className="bg-teal-100 w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4">
                <Shield className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">
                Secure Payment
              </h3>
              <p className="text-gray-600">
                All payments are securely processed
              </p>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Newsletter Signup */}
      <motion.section
        className="py-12 bg-gradient-to-r from-gray-900 to-gray-800 text-white"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeIn}
      >
        <div className="container mx-auto px-4 md:px-6 text-center">
          <motion.h2
            className="text-2xl md:text-3xl font-bold mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Get 15% Off Your First Order
          </motion.h2>
          <motion.p
            className="text-lg mb-6 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Sign up for our newsletter and receive a special discount code for
            your first purchase.
          </motion.p>
          <motion.div
            className="flex flex-col sm:flex-row max-w-md sm:max-w-xl mx-auto space-y-3 sm:space-y-0 sm:space-x-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <input
              type="email"
              placeholder="Enter your email"
              className="px-4 py-3 rounded-lg flex-grow text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <motion.button
              className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-6 py-3 rounded-lg transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Subscribe
            </motion.button>
          </motion.div>
        </div>
      </motion.section>

      {/* Popular Brands */}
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
            Popular Brands
          </motion.h2>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-6">
            {[...Array(6)].map((_, index) => (
              <motion.div
                key={index}
                className="bg-gray-50 rounded-xl p-6 flex items-center justify-center shadow-sm hover:shadow-md transition-all duration-300"
                variants={itemFadeIn}
                whileHover={{ y: -5 }}
              >
                <img
                  src={getPlaceholder(150, 60, `Brand ${index + 1}`)}
                  alt={`Brand ${index + 1}`}
                  className="max-w-full max-h-12"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
