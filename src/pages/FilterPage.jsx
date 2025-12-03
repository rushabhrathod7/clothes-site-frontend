import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search,
  ShoppingCart,
  ChevronDown,
  X,
  Filter,
  Check,
  Star,
  Heart,
  Grid,
  List,
  SlidersHorizontal,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Link, useSearchParams, useNavigate } from "react-router";

// Custom Price Input Component
const PriceInput = ({ value, onChange, min, max, placeholder }) => {
  const inputRef = useRef(null);
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
  };

  const handleBlur = () => {
    const numValue = Math.floor(Number(localValue) || 0);
    if (!isNaN(numValue)) {
      const validValue = Math.max(min, Math.min(max, numValue));
      setLocalValue(validValue.toString());
      onChange(validValue);
    } else {
      setLocalValue(value.toString());
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      inputRef.current?.blur();
    }
  };

  return (
    <Input
      ref={inputRef}
      type="number"
      min={min}
      max={max}
      value={localValue}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      className="h-9 text-sm"
    />
  );
};

// Custom Range Slider Component
const CustomRangeSlider = ({ min, max, value, onChange, step = 100 }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [activeThumb, setActiveThumb] = useState(null);
  const sliderRef = useRef(null);
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const getPercentage = useCallback(
    (value) => {
      return ((value - min) / (max - min)) * 100;
    },
    [min, max]
  );

  const handleMouseDown = (e, thumb) => {
    e.preventDefault();
    setIsDragging(true);
    setActiveThumb(thumb);
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDragging || !sliderRef.current) return;

      const rect = sliderRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
      const newValue =
        Math.round(((percentage / 100) * (max - min)) / step) * step + min;

      if (activeThumb === "min") {
        const newMin = Math.min(newValue, localValue[1] - step);
        setLocalValue([newMin, localValue[1]]);
      } else {
        const newMax = Math.max(newValue, localValue[0] + step);
        setLocalValue([localValue[0], newMax]);
      }
    },
    [isDragging, activeThumb, min, max, step, localValue]
  );

  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      setActiveThumb(null);
      onChange(localValue);
    }
  }, [isDragging, localValue, onChange]);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const minPercentage = getPercentage(localValue[0]);
  const maxPercentage = getPercentage(localValue[1]);

  return (
    <div className="relative h-8 w-full" ref={sliderRef}>
      {/* Track */}
      <div className="absolute top-1/2 -translate-y-1/2 h-1 w-full bg-gray-200 rounded-full">
        {/* Selected Range */}
        <div
          className="absolute h-full bg-primary rounded-full"
          style={{
            left: `${minPercentage}%`,
            width: `${maxPercentage - minPercentage}%`,
          }}
        />
      </div>

      {/* Min Thumb */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-primary bg-white cursor-pointer transition-transform hover:scale-110 ${
          activeThumb === "min" ? "scale-110" : ""
        }`}
        style={{ left: `${minPercentage}%` }}
        onMouseDown={(e) => handleMouseDown(e, "min")}
      >
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded whitespace-nowrap">
          ₹{localValue[0]}
        </div>
      </div>

      {/* Max Thumb */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-primary bg-white cursor-pointer transition-transform hover:scale-110 ${
          activeThumb === "max" ? "scale-110" : ""
        }`}
        style={{ left: `${maxPercentage}%` }}
        onMouseDown={(e) => handleMouseDown(e, "max")}
      >
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded whitespace-nowrap">
          ₹{localValue[1]}
        </div>
      </div>
    </div>
  );
};

export default function FilterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // State variables
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [sortOption, setSortOption] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedFilters, setExpandedFilters] = useState({
    categories: true,
    price: true,
  });
  const [totalPages, setTotalPages] = useState(1);
  const [wishlist, setWishlist] = useState([]);
  const productsPerPage = 12;
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [localSearchQuery, setLocalSearchQuery] = useState("");

  // Sort mapping object
  const sortMap = {
    price: "price",
    "-price": "-price",
    name: "name",
    "-name": "-name",
  };

  // Initialize filters from URL parameters
  useEffect(() => {
    const category = searchParams.get("category");
    const subcategory = searchParams.get("subcategory");
    const search = searchParams.get("search");
    const page = searchParams.get("page");
    const sort = searchParams.get("sort");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");

    if (category) setSelectedCategory(category);
    if (subcategory) setSelectedSubcategory(subcategory);
    if (search) {
      setSearchQuery(search);
      setLocalSearchQuery(search);
    }
    if (page) setCurrentPage(parseInt(page));
    if (sort) setSortOption(sort);
    if (minPrice || maxPrice) {
      setPriceRange({
        min: minPrice ? parseInt(minPrice) : 0,
        max: maxPrice ? parseInt(maxPrice) : 10000,
      });
    }
  }, [searchParams]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();

    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedSubcategory) params.set("subcategory", selectedSubcategory);
    if (searchQuery) params.set("search", searchQuery);
    if (currentPage > 1) params.set("page", currentPage.toString());
    if (sortOption !== "default") params.set("sort", sortOption);
    if (priceRange.min > 0) params.set("minPrice", priceRange.min.toString());
    if (priceRange.max < 10000)
      params.set("maxPrice", priceRange.max.toString());

    // Update URL without triggering a page reload
    navigate(`?${params.toString()}`, { replace: true });
  }, [
    selectedCategory,
    selectedSubcategory,
    searchQuery,
    currentPage,
    sortOption,
    priceRange,
    navigate,
  ]);

  // Fetch all categories on component mount
  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  // Fetch subcategories when a category is selected
  useEffect(() => {
    if (selectedCategory) {
      fetchSubcategories(selectedCategory);
    } else {
      setSubcategories([]);
    }
    setSelectedSubcategory(null);
  }, [selectedCategory]);

  // Fetch filtered products when filters change
  useEffect(() => {
    fetchFilteredProducts();
  }, [
    selectedCategory,
    selectedSubcategory,
    priceRange,
    sortOption,
    searchQuery,
    currentPage,
  ]);

  // Update local search query when searchQuery changes from other sources
  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  // Fetch all categories
  const fetchCategories = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/public/categories"
      );
      const data = await response.json();
      setCategories(data.data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setCategories([]);
    }
  };

  // Fetch subcategories based on selected category
  const fetchSubcategories = async (categoryId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/public/subcategories?category=${categoryId}`
      );
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch subcategories");
      }

      setSubcategories(data.data || []);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      setSubcategories([]);
    }
  };

  // Fetch all products initially
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/public/products");
      const data = await response.json();
      setProducts(data.data || []);
      if (data.pagination) {
        setTotalPages(data.pagination.totalPages || 1);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch filtered products based on applied filters
  const fetchFilteredProducts = async () => {
    setLoading(true);
    try {
      let url = "http://localhost:5000/api/public/products";

      // Build query parameters
      const queryParams = new URLSearchParams();

      // Add category filter
      if (selectedCategory) {
        queryParams.append("category", selectedCategory);
      }

      // Add subcategory filter
      if (selectedSubcategory) {
        queryParams.append("subcategory", selectedSubcategory);
      }

      // Add status filter for active products
      queryParams.append("status", "active");

      // Add sorting
      if (sortOption && sortOption !== "default") {
        queryParams.append("sort", sortMap[sortOption]);
      }

      // Add pagination
      queryParams.append("page", currentPage.toString());
      queryParams.append("limit", productsPerPage.toString());

      // Add search query if present
      if (searchQuery.trim()) {
        url = `http://localhost:5000/api/public/products/search?q=${encodeURIComponent(
          searchQuery
        )}`;
        // Add other filters to search URL
        if (selectedCategory) {
          url += `&category=${selectedCategory}`;
        }
        if (selectedSubcategory) {
          url += `&subcategory=${selectedSubcategory}`;
        }
        if (sortOption && sortOption !== "default") {
          url += `&sort=${sortMap[sortOption]}`;
        }
        url += `&page=${currentPage}&limit=${productsPerPage}`;
      } else {
        url += `?${queryParams.toString()}`;
      }

      console.log("Fetching products with URL:", url);
      console.log("Selected category:", selectedCategory);
      console.log("Query params:", queryParams.toString());

      const response = await fetch(url);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch products");
      }

      // Apply price range filter on the frontend
      let filteredProducts = data.data || [];
      if (priceRange.min > 0 || priceRange.max < 10000) {
        filteredProducts = filteredProducts.filter(
          (product) =>
            product.price >= priceRange.min && product.price <= priceRange.max
        );
      }

      console.log(
        "Received products:",
        filteredProducts.map((p) => ({
          name: p.name,
          price: p.price,
          category: p.category,
        }))
      );

      setProducts(filteredProducts);
      if (data.pagination) {
        setTotalPages(Math.ceil(filteredProducts.length / productsPerPage));
      }
    } catch (error) {
      console.error("Error fetching filtered products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle category selection
  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId === selectedCategory ? null : categoryId);
    setCurrentPage(1);
  };

  // Handle subcategory selection
  const handleSubcategoryChange = (subcategoryId) => {
    setSelectedSubcategory(
      subcategoryId === selectedSubcategory ? null : subcategoryId
    );
    setCurrentPage(1);
  };

  // Handle price range changes from slider
  const handlePriceChange = (value) => {
    const [min, max] = value;
    const newMin = Math.floor(Number(min));
    const newMax = Math.floor(Number(max));

    if (!isNaN(newMin) && !isNaN(newMax)) {
      setPriceRange({
        min: newMin,
        max: newMax,
      });
      setCurrentPage(1);
    }
  };

  // Handle direct input for price range
  const handlePriceInputChange = (type, value) => {
    if (type === "min") {
      setPriceRange((prev) => ({
        ...prev,
        min: value,
      }));
    } else {
      setPriceRange((prev) => ({
        ...prev,
        max: value,
      }));
    }
    setCurrentPage(1);
  };

  // Handle search input change with debounce
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setLocalSearchQuery(value);

    // Clear any existing timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // Set new timeout
    const timeout = setTimeout(() => {
      // Check if the search query is a price range
      const priceMatch = value.match(/₹?\s*(\d+)\s*-\s*₹?\s*(\d+)/i);
      if (priceMatch) {
        const minPrice = parseInt(priceMatch[1]);
        const maxPrice = parseInt(priceMatch[2]);
        if (!isNaN(minPrice) && !isNaN(maxPrice)) {
          setPriceRange({ min: minPrice, max: maxPrice });
          setSearchQuery(""); // Clear the search query since we're using price range
          setCurrentPage(1);
          return;
        }
      }

      // Check if the search query is a single price
      const singlePriceMatch = value.match(/₹?\s*(\d+)/i);
      if (singlePriceMatch) {
        const price = parseInt(singlePriceMatch[1]);
        if (!isNaN(price)) {
          // Set a range around the specified price (±10%)
          const minPrice = Math.floor(price * 0.9);
          const maxPrice = Math.ceil(price * 1.1);
          setPriceRange({ min: minPrice, max: maxPrice });
          setSearchQuery(""); // Clear the search query since we're using price range
          setCurrentPage(1);
          return;
        }
      }

      // If not a price search, proceed with normal search
      setSearchQuery(value);
      setCurrentPage(1);
    }, 500); // 500ms delay

    setSearchTimeout(timeout);
  };

  // Handle search form submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // Check if the search query is a price range
    const priceMatch = localSearchQuery.match(/₹?\s*(\d+)\s*-\s*₹?\s*(\d+)/i);
    if (priceMatch) {
      const minPrice = parseInt(priceMatch[1]);
      const maxPrice = parseInt(priceMatch[2]);
      if (!isNaN(minPrice) && !isNaN(maxPrice)) {
        setPriceRange({ min: minPrice, max: maxPrice });
        setSearchQuery("");
        setCurrentPage(1);
        return;
      }
    }

    // Check if the search query is a single price
    const singlePriceMatch = localSearchQuery.match(/₹?\s*(\d+)/i);
    if (singlePriceMatch) {
      const price = parseInt(singlePriceMatch[1]);
      if (!isNaN(price)) {
        const minPrice = Math.floor(price * 0.9);
        const maxPrice = Math.ceil(price * 1.1);
        setPriceRange({ min: minPrice, max: maxPrice });
        setSearchQuery("");
        setCurrentPage(1);
        return;
      }
    }

    setSearchQuery(localSearchQuery);
    setCurrentPage(1);
  };

  // Handle sort option changes
  const handleSortChange = (value) => {
    setSortOption(value);
    setCurrentPage(1);
  };

  // Toggle filter sections
  const toggleFilterSection = (section) => {
    setExpandedFilters({
      ...expandedFilters,
      [section]: !expandedFilters[section],
    });
  };

  // Reset all filters
  const resetFilters = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setPriceRange({ min: 0, max: 10000 });
    setSearchQuery("");
    setSortOption("default");
    setCurrentPage(1);
  };

  // Generate random rating for demo purpose
  const generateRating = () => {
    return (Math.random() * 2 + 3).toFixed(1); // Random rating between 3.0 and 5.0
  };

  // Toggle wishlist item
  const toggleWishlist = (productId) => {
    if (wishlist.includes(productId)) {
      setWishlist(wishlist.filter((id) => id !== productId));
    } else {
      setWishlist([...wishlist, productId]);
    }
  };

  // Navigation helper functions
  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Filter section component
  const FilterSection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Filters</h2>
        <Button variant="ghost" onClick={resetFilters} className="h-8 text-sm">
          Reset all
        </Button>
      </div>

      <div>
        <Collapsible
          open={expandedFilters.categories}
          onOpenChange={() => toggleFilterSection("categories")}
          className="space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-medium">Categories</h3>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <ChevronDown className="h-4 w-4" />
              </Button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className="space-y-2">
            {categories.length > 0 ? (
              categories.map((category) => (
                <div key={category._id} className="space-y-2">
                  <div
                    className={`flex items-center text-sm cursor-pointer ${
                      selectedCategory === category._id
                        ? "font-medium"
                        : "text-muted-foreground"
                    }`}
                    onClick={() => handleCategoryChange(category._id)}
                  >
                    <div
                      className={`mr-2 h-4 w-4 rounded-sm border flex items-center justify-center ${
                        selectedCategory === category._id
                          ? "bg-primary border-primary"
                          : "border-input"
                      }`}
                    >
                      {selectedCategory === category._id && (
                        <Check className="h-3 w-3 text-primary-foreground" />
                      )}
                    </div>
                    <span>{category.name}</span>
                  </div>

                  {selectedCategory === category._id &&
                    subcategories.length > 0 && (
                      <div className="ml-6 space-y-2 border-l pl-3">
                        {subcategories.map((subcategory) => (
                          <div
                            key={subcategory._id}
                            className={`flex items-center text-sm cursor-pointer ${
                              selectedSubcategory === subcategory._id
                                ? "font-medium"
                                : "text-muted-foreground"
                            }`}
                            onClick={() =>
                              handleSubcategoryChange(subcategory._id)
                            }
                          >
                            <div
                              className={`mr-2 h-4 w-4 rounded-sm border flex items-center justify-center ${
                                selectedSubcategory === subcategory._id
                                  ? "bg-primary border-primary"
                                  : "border-input"
                              }`}
                            >
                              {selectedSubcategory === subcategory._id && (
                                <Check className="h-3 w-3 text-primary-foreground" />
                              )}
                            </div>
                            <span>{subcategory.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No categories available
              </p>
            )}
          </CollapsibleContent>
        </Collapsible>
      </div>

      <Separator className="my-2" />

      <div>
        <Collapsible
          open={expandedFilters.price}
          onOpenChange={() => toggleFilterSection("price")}
          className="space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-medium">Price Range</h3>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <ChevronDown className="h-4 w-4" />
              </Button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className="space-y-4 pt-1.5">
            <CustomRangeSlider
              min={0}
              max={10000}
              value={[priceRange.min, priceRange.max]}
              onChange={handlePriceChange}
              step={100}
            />
            <div className="flex items-center space-x-3">
              <div className="grid gap-1 w-full">
                <label
                  htmlFor="minPrice"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Min
                </label>
                <PriceInput
                  value={priceRange.min}
                  onChange={(value) => handlePriceInputChange("min", value)}
                  min={0}
                  max={priceRange.max}
                  placeholder="Min price"
                />
              </div>
              <div className="grid gap-1 w-full">
                <label
                  htmlFor="maxPrice"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Max
                </label>
                <PriceInput
                  value={priceRange.max}
                  onChange={(value) => handlePriceInputChange("max", value)}
                  min={priceRange.min}
                  max={10000}
                  placeholder="Max price"
                />
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      <Separator className="my-2" />

      <div>
        <h3 className="text-base font-medium mb-3">Active Filters</h3>
        <div className="flex flex-wrap gap-2">
          {selectedCategory &&
            categories.find((c) => c._id === selectedCategory) && (
              <Badge
                variant="outline"
                className="flex items-center gap-1 text-sm pl-3 pr-2 py-1 h-8"
              >
                {categories.find((c) => c._id === selectedCategory).name}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCategory(null)}
                  className="h-4 w-4 p-0 ml-1 rounded-full"
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )}

          {selectedSubcategory &&
            subcategories.find((s) => s._id === selectedSubcategory) && (
              <Badge
                variant="outline"
                className="flex items-center gap-1 text-sm pl-3 pr-2 py-1 h-8"
              >
                {subcategories.find((s) => s._id === selectedSubcategory).name}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedSubcategory(null)}
                  className="h-4 w-4 p-0 ml-1 rounded-full"
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )}

          {(priceRange.min > 0 || priceRange.max < 10000) && (
            <Badge
              variant="outline"
              className="flex items-center gap-1 text-sm pl-3 pr-2 py-1 h-8"
            >
              ₹{priceRange.min} - ₹{priceRange.max}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPriceRange({ min: 0, max: 10000 })}
                className="h-4 w-4 p-0 ml-1 rounded-full"
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-background border-b pt-24">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="text-xl font-bold">
              Shop
            </Link>

            <div className="flex items-center gap-4">
              <form
                onSubmit={handleSearchSubmit}
                className="relative hidden md:block"
              >
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search products..."
                  value={localSearchQuery}
                  onChange={handleSearchChange}
                  className="pl-9 h-9 w-[300px]"
                />
              </form>

              <div className="flex items-center gap-2">
                <Tabs
                  value={viewMode}
                  onValueChange={setViewMode}
                  className="w-auto"
                >
                  <TabsList className="h-9">
                    <TabsTrigger value="grid" className="h-9 w-9 p-0">
                      <Grid className="h-4 w-4" />
                    </TabsTrigger>
                    <TabsTrigger value="list" className="h-9 w-9 p-0">
                      <List className="h-4 w-4" />
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <Select value={sortOption} onValueChange={handleSortChange}>
                  <SelectTrigger className="w-[140px] h-9">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="price">Price: Low to High</SelectItem>
                    <SelectItem value="-price">Price: High to Low</SelectItem>
                    <SelectItem value="name">Name: A to Z</SelectItem>
                    <SelectItem value="-name">Name: Z to A</SelectItem>
                  </SelectContent>
                </Select>

                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="icon" className="h-9 w-9">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-[400px] p-6">
                    <SheetHeader className="mb-6">
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <FilterSection />
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="md:hidden border-b">
        <div className="container mx-auto max-w-7xl px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search products..."
              value={localSearchQuery}
              onChange={handleSearchChange}
              className="pl-9 h-9 w-full"
            />
          </form>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Desktop Filters */}
          <div className="hidden md:block w-72 flex-shrink-0">
            <div className="sticky top-24">
              <FilterSection />
            </div>
          </div>

          {/* Products Grid/List */}
          <div className="flex-1">
            {loading ? (
              <div className="flex justify-center items-center h-96">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              </div>
            ) : products.length > 0 ? (
              <>
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                      : "space-y-4"
                  }
                >
                  {products.map((product) => {
                    const rating = generateRating();
                    const isWishlisted = wishlist.includes(product._id);
                    return (
                      <Link to={`/shop/${product._id}`} key={product._id}>
                        <Card
                          className={`group relative overflow-hidden transition-all hover:shadow-lg border-0 ${
                            viewMode === "list"
                              ? "flex"
                              : "flex flex-col h-full"
                          }`}
                        >
                          <div
                            className={`relative bg-muted overflow-hidden ${
                              viewMode === "list" ? "w-48" : "aspect-square"
                            }`}
                          >
                            {product.images && product.images.length > 0 ? (
                              <img
                                src={
                                  product.images[0].url || "/placeholder.svg"
                                }
                                alt={product.name}
                                className="object-cover h-full w-full transition-transform duration-500 group-hover:scale-110"
                              />
                            ) : (
                              <img
                                src="https://placehold.co/400x400?text=Image"
                                alt="Product placeholder"
                                className="object-cover h-full w-full transition-transform duration-500 group-hover:scale-110"
                              />
                            )}

                            <button
                              className={`absolute top-3 right-3 p-2 rounded-full ${
                                isWishlisted
                                  ? "bg-primary text-white"
                                  : "bg-white text-gray-700"
                              } shadow-md transition-all opacity-0 group-hover:opacity-100`}
                              onClick={(e) => {
                                e.preventDefault();
                                toggleWishlist(product._id);
                              }}
                            >
                              <Heart
                                className={`h-5 w-5 ${
                                  isWishlisted ? "fill-white" : ""
                                }`}
                              />
                            </button>

                            {viewMode === "grid" && (
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <Button className="h-10 text-sm font-medium">
                                  <ShoppingCart className="h-4 w-4 mr-2" />
                                  Add to Cart
                                </Button>
                              </div>
                            )}

                            <div className="absolute top-3 left-3">
                              <Badge
                                variant="primary"
                                className="text-sm px-2 py-1"
                              >
                                New
                              </Badge>
                            </div>
                          </div>

                          <div
                            className={`flex flex-col ${
                              viewMode === "list" ? "flex-1 p-4" : "p-4"
                            }`}
                          >
                            <div
                              className={`${
                                viewMode === "list" ? "flex-1" : ""
                              }`}
                            >
                              <div className="flex items-center space-x-1 text-sm mb-2">
                                <Star className="h-4 w-4 fill-primary text-primary" />
                                <span>{rating}</span>
                                <span className="text-muted-foreground ml-1">
                                  ({Math.floor(Math.random() * 50) + 5} reviews)
                                </span>
                              </div>
                              <h3 className="font-medium text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">
                                {product.name}
                              </h3>
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                {product.description}
                              </p>
                            </div>

                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-semibold text-lg">
                                  ₹{product.price}
                                </span>
                                {Math.random() > 0.7 && (
                                  <span className="text-muted-foreground line-through ml-2">
                                    ₹{(product.price * 1.2).toFixed(2)}
                                  </span>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-9 text-sm px-3 rounded-full"
                              >
                                <ShoppingCart className="h-4 w-4 mr-1" />
                                Add
                              </Button>
                            </div>
                          </div>
                        </Card>
                      </Link>
                    );
                  })}
                </div>

                {/* Pagination */}
                <div className="mt-10 flex justify-center">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => prevPage()}
                      disabled={currentPage === 1}
                      className="h-9 w-9 p-0"
                    >
                      <ChevronDown className="h-4 w-4 rotate-90" />
                    </Button>

                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = i + 1;
                      return (
                        <Button
                          key={pageNum}
                          variant={
                            currentPage === pageNum ? "default" : "outline"
                          }
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          className="h-9 w-9 p-0"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}

                    {totalPages > 5 && (
                      <>
                        <span className="text-muted-foreground">...</span>
                        <Button
                          variant={
                            currentPage === totalPages ? "default" : "outline"
                          }
                          size="sm"
                          onClick={() => setCurrentPage(totalPages)}
                          className="h-9 w-9 p-0"
                        >
                          {totalPages}
                        </Button>
                      </>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => nextPage()}
                      disabled={currentPage === totalPages}
                      className="h-9 w-9 p-0"
                    >
                      <ChevronDown className="h-4 w-4 -rotate-90" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-lg border bg-card text-card-foreground shadow p-8 flex flex-col items-center justify-center h-96 text-center">
                <Filter className="h-12 w-12 text-muted-foreground mb-5" />
                <h3 className="text-xl font-medium mb-2">No products found</h3>
                <p className="text-base text-muted-foreground max-w-md mb-6">
                  We couldn't find any products matching your filters. Try
                  adjusting your search criteria or browse our other categories.
                </p>
                <Button
                  onClick={resetFilters}
                  size="lg"
                  className="text-base h-11"
                >
                  Clear All Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
