import { useState, useEffect } from "react"
import { SignedIn, SignedOut, UserButton, SignInButton } from "@clerk/clerk-react"
import { Menu, Search, ShoppingCart, Heart, X, ChevronDown, Package, User } from "lucide-react"
import { Link, useNavigate } from "react-router"
import { motion, AnimatePresence } from "framer-motion"

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeCategory, setActiveCategory] = useState(null)
  const [openMobileCategory, setOpenMobileCategory] = useState(null)
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)

  // Mock cart count - in a real app, this would come from your cart state/context
  const cartItemsCount = 3
  // Mock wishlist count
  const wishlistItemsCount = 5

  // Handle scroll effect for header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
    if (!isMenuOpen) {
      setOpenMobileCategory(null)
    }
    // Close mobile search when opening menu
    if (!isMenuOpen) {
      setIsMobileSearchOpen(false)
    }
  }

  const toggleMobileCategory = (categoryName) => {
    setOpenMobileCategory(openMobileCategory === categoryName ? null : categoryName)
  }

  const toggleMobileSearch = () => {
    setIsMobileSearchOpen(!isMobileSearchOpen)
    // Close mobile menu when opening search
    if (!isMobileSearchOpen) {
      setIsMenuOpen(false)
    }
  }

  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`)
      // Close mobile search after search
      setIsMobileSearchOpen(false)
    }
  }

  const categories = [
    { 
      name: "New Arrivals", 
      path: "/shop?category=new",
      subcategories: [
        { name: "This Week", path: "/shop?category=new&subcategory=this-week" },
        { name: "This Month", path: "/shop?category=new&subcategory=this-month" },
        { name: "Coming Soon", path: "/shop?category=new&subcategory=coming-soon" }
      ]
    },
    { 
      name: "Women", 
      path: "/shop?category=women",
      subcategories: [
        { name: "Dresses", path: "/shop?category=women&subcategory=dresses" },
        { name: "Tops", path: "/shop?category=women&subcategory=tops" },
        { name: "Bottoms", path: "/shop?category=women&subcategory=bottoms" },
        { name: "Footwear", path: "/shop?category=women&subcategory=footwear" }
      ]
    },
    { 
      name: "Men", 
      path: "/shop?category=men",
      subcategories: [
        { name: "Shirts", path: "/shop?category=men&subcategory=shirts" },
        { name: "Pants", path: "/shop?category=men&subcategory=pants" },
        { name: "Outerwear", path: "/shop?category=men&subcategory=outerwear" },
        { name: "Footwear", path: "/shop?category=men&subcategory=footwear" }
      ]
    },
    { 
      name: "Accessories", 
      path: "/shop?category=accessories",
      subcategories: [
        { name: "Jewelry", path: "/shop?category=accessories&subcategory=jewelry" },
        { name: "Bags", path: "/shop?category=accessories&subcategory=bags" },
        { name: "Hats", path: "/shop?category=accessories&subcategory=hats" }
      ]
    },
    { 
      name: "Sale", 
      path: "/shop?category=sale",
      subcategories: [
        { name: "Women's Sale", path: "/shop?category=sale&subcategory=women" },
        { name: "Men's Sale", path: "/shop?category=sale&subcategory=men" },
        { name: "Final Clearance", path: "/shop?category=sale&subcategory=clearance" }
      ]
    },
  ]

  return (
    <>
      <header className={`w-full bg-white/80 backdrop-blur-md z-40 fixed top-0 left-0 right-0 transition-all duration-300 ${
        isScrolled ? 'shadow-lg' : ''
      }`}>
        {/* Main header */}
        <div className="container mx-auto px-3 sm:px-4 md:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16 md:h-20">
            {/* Mobile menu button */}
            <button
              className="lg:hidden p-1.5 sm:p-2 rounded-full text-gray-700 hover:bg-gray-100 transition-colors duration-200"
              onClick={toggleMenu}
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            {/* Logo */}
            <div className="flex-shrink-0">
              <Link
                to="/"
                className="text-xl sm:text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-500 hover:from-indigo-500 hover:to-purple-600 transition-all duration-300"
              >
                Store
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-6 xl:space-x-8">
              {categories.map((category) => (
                <div 
                  key={category.name} 
                  className="relative group"
                  onMouseEnter={() => setActiveCategory(category.name)}
                  onMouseLeave={() => setActiveCategory(null)}
                >
                  <Link
                    to={category.path}
                    className="flex items-center text-gray-700 hover:text-indigo-600 font-medium relative py-2 text-sm xl:text-base transition-colors duration-200"
                  >
                    {category.name}
                    <ChevronDown className={`h-3 w-3 xl:h-4 xl:w-4 ml-1 opacity-70 transition-transform duration-200 ${activeCategory === category.name ? 'rotate-180' : ''}`} />
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-indigo-600 to-violet-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"></span>
                  </Link>

                  {/* Dropdown menu */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ 
                      opacity: activeCategory === category.name ? 1 : 0,
                      y: activeCategory === category.name ? 0 : 10
                    }}
                    transition={{ duration: 0.2 }}
                    className={`absolute left-0 mt-0 w-48 bg-white/95 backdrop-blur-md shadow-lg rounded-lg py-2 z-50 border border-gray-100 ${
                      activeCategory === category.name ? 'pointer-events-auto' : 'pointer-events-none'
                    }`}
                  >
                    {category.subcategories.map((subcategory) => (
                      <Link
                        key={subcategory.name}
                        to={subcategory.path}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors duration-150"
                      >
                        {subcategory.name}
                      </Link>
                    ))}
                  </motion.div>
                </div>
              ))}
            </nav>

            {/* Search, Cart, Wishlist, Account */}
            <div className="flex items-center space-x-0.5 sm:space-x-1 md:space-x-4">
              {/* Search form */}
              <form onSubmit={handleSearch} className="hidden md:flex items-center relative group">
                <input
                  type="text"
                  placeholder="Search products..."
                  className={`pl-3 pr-10 py-1.5 sm:py-2 w-40 sm:w-48 focus:w-56 sm:focus:w-64 bg-gray-50/80 backdrop-blur-sm border border-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 text-sm ${
                    isSearchFocused ? 'shadow-md' : ''
                  }`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                />
                <button
                  type="submit"
                  className="absolute right-2 sm:right-3 text-gray-500 hover:text-indigo-600 transition-colors duration-200"
                  aria-label="Search"
                >
                  <Search className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </form>

              {/* Mobile search icon */}
              <button
                className="md:hidden p-1.5 sm:p-2 rounded-full text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                onClick={toggleMobileSearch}
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="text-gray-700 hover:text-indigo-600 transition-colors duration-200 relative p-1.5 sm:p-2 rounded-full hover:bg-gray-100"
                aria-label="Wishlist"
              >
                <Heart className="h-5 w-5 transform hover:scale-110 transition-transform duration-200" />
                {wishlistItemsCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-gradient-to-r from-indigo-600 to-violet-500 text-white text-[10px] sm:text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center shadow-sm"
                  >
                    {wishlistItemsCount}
                  </motion.span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className="text-gray-700 hover:text-indigo-600 transition-colors duration-200 relative p-1.5 sm:p-2 rounded-full hover:bg-gray-100"
                aria-label="Cart"
              >
                <ShoppingCart className="h-5 w-5 transform hover:scale-110 transition-transform duration-200" />
                {cartItemsCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-gradient-to-r from-indigo-600 to-violet-500 text-white text-[10px] sm:text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center shadow-sm"
                  >
                    {cartItemsCount}
                  </motion.span>
                )}
              </Link>

              {/* User Authentication */}
              <div className="ml-0.5 sm:ml-1">
                <SignedIn>
                  <div className="flex items-center space-x-2 sm:space-x-4">
                    <Link
                      to="/orders"
                      className="text-gray-700 hover:text-indigo-600 transition-colors duration-200 p-1.5 sm:p-2 rounded-full hover:bg-gray-100"
                      title="My Orders"
                    >
                      <Package className="h-5 w-5" />
                    </Link>
                    <div className="transform hover:scale-105 transition-transform duration-200">
                      <UserButton 
                        afterSignOutUrl="/" 
                        appearance={{
                          elements: {
                            avatarBox: "h-7 w-7 sm:h-8 sm:w-8"
                          }
                        }}
                      />
                    </div>
                  </div>
                </SignedIn>
                <SignedOut>
                  <SignInButton mode="modal">
                    <button className="bg-gradient-to-r from-indigo-600 to-violet-500 hover:from-indigo-500 hover:to-purple-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium shadow-sm hover:shadow-md transition-all duration-300">
                      Sign In
                    </button>
                  </SignInButton>
                </SignedOut>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile search overlay */}
        <AnimatePresence>
          {isMobileSearchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-0 top-14 sm:top-16 md:top-20 z-50 bg-white border-b border-gray-100 shadow-lg lg:hidden"
            >
              <div className="container mx-auto px-4 py-3">
                <form onSubmit={handleSearch} className="flex items-center relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    className="w-full pl-4 pr-12 py-2.5 bg-gray-50 border border-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="absolute right-3 text-gray-500 hover:text-indigo-600 transition-colors duration-200"
                    aria-label="Search"
                  >
                    <Search className="h-5 w-5" />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, x: "-100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "-100%" }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-50 bg-white lg:hidden overflow-y-auto"
            >
              <div className="flex justify-between items-center p-4 sm:p-5 border-b sticky top-0 bg-white z-10">
                <Link
                  to="/"
                  className="text-xl sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-500"
                >
                  Store
                </Link>
                <button
                  onClick={toggleMenu}
                  className="p-1.5 sm:p-2 text-gray-700 rounded-full hover:bg-gray-100 transition-colors duration-200"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
              </div>

              {/* Mobile navigation */}
              <nav className="p-4 sm:p-5 overflow-y-auto">
                <ul className="space-y-0.5 sm:space-y-1">
                  {categories.map((category) => (
                    <li key={category.name} className="border-b border-gray-100">
                      <div className="flex items-center justify-between py-2.5 sm:py-3">
                        <Link
                          to={category.path}
                          className="text-gray-700 hover:text-indigo-600 font-medium text-base sm:text-lg transition-colors duration-200"
                        >
                          {category.name}
                        </Link>
                        <button 
                          className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
                          onClick={() => toggleMobileCategory(category.name)}
                          aria-label={`Toggle ${category.name} submenu`}
                        >
                          <ChevronDown 
                            className={`h-4 w-4 sm:h-5 sm:w-5 text-gray-400 transition-transform duration-300 ${
                              openMobileCategory === category.name ? 'rotate-180' : ''
                            }`} 
                          />
                        </button>
                      </div>
                      <motion.div 
                        initial={false}
                        animate={{ 
                          height: openMobileCategory === category.name ? 'auto' : 0,
                          opacity: openMobileCategory === category.name ? 1 : 0
                        }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <ul className="pl-3 sm:pl-4 pb-2 space-y-0.5 sm:space-y-1">
                          {category.subcategories.map((subcategory) => (
                            <li key={subcategory.name}>
                              <Link
                                to={subcategory.path}
                                className="block text-gray-500 hover:text-indigo-600 py-1.5 sm:py-2 text-sm transition-colors duration-200"
                                onClick={toggleMenu}
                              >
                                {subcategory.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 sm:mt-8 flex items-center space-x-6 sm:space-x-8 border-t pt-4 sm:pt-5">
                  <Link
                    to="/wishlist"
                    className="flex items-center text-gray-700 hover:text-indigo-600 transition-colors duration-200"
                    onClick={toggleMenu}
                  >
                    <Heart className="h-5 w-5 mr-2" />
                    <span className="text-sm sm:text-base">Wishlist</span>
                    {wishlistItemsCount > 0 && (
                      <motion.span 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="ml-2 bg-gradient-to-r from-indigo-600 to-violet-500 text-white text-[10px] sm:text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center"
                      >
                        {wishlistItemsCount}
                      </motion.span>
                    )}
                  </Link>

                  <Link
                    to="/cart"
                    className="flex items-center text-gray-700 hover:text-indigo-600 transition-colors duration-200"
                    onClick={toggleMenu}
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    <span className="text-sm sm:text-base">Cart</span>
                    {cartItemsCount > 0 && (
                      <motion.span 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="ml-2 bg-gradient-to-r from-indigo-600 to-violet-500 text-white text-[10px] sm:text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center"
                      >
                        {cartItemsCount}
                      </motion.span>
                    )}
                  </Link>
                </div>

                {/* Account section in mobile menu */}
                <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t">
                  <SignedIn>
                    <div className="space-y-3 sm:space-y-4">
                      <div className="flex items-center space-x-3 mb-3 sm:mb-4">
                        <UserButton />
                        <span className="text-sm sm:text-base text-gray-700">My Account</span>
                      </div>
                      <Link
                        to="/orders"
                        className="flex items-center text-gray-700 hover:text-indigo-600 transition-colors duration-200 py-1.5 sm:py-2 px-1"
                        onClick={toggleMenu}
                      >
                        <Package className="h-5 w-5 mr-2" />
                        <span className="text-sm sm:text-base">My Orders</span>
                      </Link>
                    </div>
                  </SignedIn>
                  <SignedOut>
                    <SignInButton mode="modal">
                      <button className="w-full bg-gradient-to-r from-indigo-600 to-violet-500 hover:from-indigo-500 hover:to-purple-600 text-white py-2.5 sm:py-3 rounded-full text-sm font-medium shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center">
                        Sign In to Your Account
                      </button>
                    </SignInButton>
                  </SignedOut>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}

export default Header