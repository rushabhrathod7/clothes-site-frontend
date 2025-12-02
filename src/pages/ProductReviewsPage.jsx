import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useAuth } from '@clerk/clerk-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import ProductRating from '@/components/products/ProductRating';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import ProductReviews from '@/components/reviews/ProductReviews';
import { getProductById } from '@/services/productService';
import { createReview } from '@/services/reviewService';
import { getProductReviews } from '@/services/reviewService';
import { updateReview } from '@/services/reviewService';

const ProductReviewsPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { getToken, userId, isSignedIn, signOut } = useAuth();
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('reviews');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingReview, setExistingReview] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const fetchProduct = useCallback(async () => {
    if (!productId) {
      setError('No product ID provided');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const token = await getToken();
      console.log('Fetching product with ID:', productId);
      const data = await getProductById(productId, token);
      console.log('Product data received:', data);
      setProduct(data);
    } catch (error) {
      console.error('Error in fetchProduct:', error);
      const errorMessage = error.message || 'Failed to load product details';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [productId, getToken]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleEditReview = (review) => {
    console.log('Editing review:', review);
    // Transform the review data to match the form structure
    const reviewData = {
      ...review,
      // Ensure images are in the correct format for the form
      images: review.images || []
    };
    setExistingReview(reviewData);
    setIsEditing(true);
    setIsReviewDialogOpen(true);
  };

  const handleReviewSubmit = async (formData) => {
    if (!isSignedIn) {
      toast.error('Please sign in to submit a review');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Get the token from Clerk
      const token = await getToken();
      if (!token) {
        throw new Error('Unable to get authentication token. Please try again.');
      }
      
      // Create a new FormData instance to ensure clean data
      const reviewData = new FormData();
      
      // Add all form data fields
      if (formData instanceof FormData) {
        // If formData is already a FormData object, copy its entries
        for (let [key, value] of formData.entries()) {
          if (key === 'images' && value instanceof FileList) {
            // Handle multiple images
            for (let i = 0; i < value.length; i++) {
              reviewData.append('images', value[i]);
            }
          } else {
            reviewData.append(key, value);
          }
        }
      } else if (typeof formData === 'object') {
        // If formData is a plain object, add its properties
        Object.entries(formData).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            reviewData.append(key, value);
          }
        });
      } else {
        throw new Error('Invalid form data format');
      }
      
      // Add required fields
      reviewData.append('product', productId);
      reviewData.append('userId', userId);
      
      let response;
      
      if (isEditing && existingReview?._id) {
        // Update existing review
        console.log('Updating review:', existingReview._id);
        response = await updateReview(existingReview._id, reviewData, token);
        toast.success('Review updated successfully!');
      } else {
        // Create new review
        console.log('Creating new review');
        response = await createReview(reviewData, token);
        toast.success('Thank you for your review!');
      }
      
      if (response && response.success) {
        // Close the dialog and reset state
        setIsReviewDialogOpen(false);
        setIsEditing(false);
        setExistingReview(null);
        
        // Refresh the product data to show the updated review
        await fetchProduct();
      } else {
        throw new Error(response?.message || 'Failed to submit review. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting review:', {
        error,
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      
      // Handle specific error cases
      if (error.response?.status === 400 && error.response?.data?.message?.includes('already reviewed')) {
        // Show a toast with option to edit the existing review
        toast.error(
          <div className="flex flex-col gap-2">
            <p>You've already reviewed this product.</p>
            <div className="flex gap-2 mt-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={async () => {
                  toast.dismiss();
                  try {
                    // Fetch the existing review
                    const token = await getToken();
                    const reviews = await getProductReviews(productId, 1, 10, token);
                    const userReview = reviews.data?.reviews?.find(
                      r => r.user?._id === userId || r.user?.id === userId || r.user?.clerkId === userId
                    );
                    
                    if (userReview) {
                      setExistingReview(userReview);
                      setIsEditing(true);
                      setIsReviewDialogOpen(true);
                    }
                  } catch (err) {
                    console.error('Error fetching existing review:', err);
                    toast.error('Failed to load your existing review');
                  }
                }}
              >
                Edit Review
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => toast.dismiss()}
              >
                Dismiss
              </Button>
            </div>
          </div>,
          {
            duration: 10000, // Longer duration for the user to see the action buttons
          }
        );
      } else if (error.response?.status === 401) {
        toast.error('Your session has expired. Please sign in again.');
        await signOut();
        window.location.href = '/sign-in?redirect=' + encodeURIComponent(window.location.pathname);
      } else if (error.message.includes('Network Error')) {
        toast.error('Unable to connect to the server. Please check your internet connection.');
      } else if (error.response?.status >= 500) {
        toast.error('Server error. Please try again later.');
      } else {
        toast.error(error.message || 'Failed to submit review. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    fetchProduct();
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-4">
          <Skeleton className="h-12 w-48" />
          <div className="flex space-x-4">
            <Skeleton className="h-96 w-1/3" />
            <div className="w-2/3 space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription className="mb-4">
            {error || 'Product not found'}
          </AlertDescription>
          <Button variant="outline" onClick={handleRetry}>
            Retry
          </Button>
        </Alert>
        <Button onClick={handleBack} className="mt-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={handleBack}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Product
      </Button>

      <div className="flex flex-col md:flex-row gap-8 mb-8">
        <div className="md:w-1/3">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{product.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2 mb-4">
                <ProductRating rating={product.rating} reviewCount={product.numReviews || 0} />
              </div>
              <p className="text-muted-foreground">{product.description}</p>
              <Button 
                className="w-full mt-6" 
                onClick={() => setIsReviewDialogOpen(true)}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Write a Review'}
              </Button>
            </CardContent>
          </Card>
        </div>
        
        <div className="md:w-2/3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
            <TabsList className="grid w-full grid-cols-2 max-w-xs mb-6">
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="description">Description</TabsTrigger>
            </TabsList>
            
            <TabsContent value="reviews" className="space-y-8">
              <ProductReviews 
                productId={productId} 
                onEdit={handleEditReview} 
              />
            </TabsContent>
            
            <TabsContent value="description">
              <div className="prose max-w-none">
                {product.description ? (
                  <p>{product.description}</p>
                ) : (
                  <p className="text-muted-foreground">No description available.</p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Review' : 'Write a Review'}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <ReviewForm 
              productId={productId}
              review={existingReview}
              onSubmit={handleReviewSubmit}
              onCancel={() => !isSubmitting && setIsReviewDialogOpen(false)}
              onSuccess={() => {
                setIsReviewDialogOpen(false);
                fetchProduct();
              }}
              isSubmitting={isSubmitting}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductReviewsPage;
