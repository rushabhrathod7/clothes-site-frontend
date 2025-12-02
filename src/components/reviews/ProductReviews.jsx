import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ReviewForm } from './ReviewForm';
import { EditReviewModal } from './EditReviewModal';
import { toast } from 'sonner';
import { getProductReviews, createReview, updateReview, deleteReview } from '@/services/reviewService';
import { hasPurchasedProduct } from '@/services/orderService';

export default function ProductReviews({ productId }) {
  const { userId, isSignedIn } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);

  const checkUserReview = useCallback((reviewsList) => {
    if (isSignedIn && reviewsList.length > 0) {
      const userReview = reviewsList.find(review => review.user?.clerkId === userId);
      setHasReviewed(!!userReview);
    } else {
      setHasReviewed(false);
    }
  }, [isSignedIn, userId]);

  useEffect(() => {
    fetchReviews();
    if (isSignedIn) {
      checkPurchaseStatus();
    }
  }, [productId, isSignedIn]);

  useEffect(() => {
    checkUserReview(reviews);
  }, [reviews, checkUserReview]);

  useEffect(() => {
    // Listen for unauthorized events
    const handleUnauthorized = () => {
      toast.error('Please sign in to continue');
      setIsReviewFormOpen(false);
      setIsEditModalOpen(false);
    };

    window.addEventListener('unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unauthorized', handleUnauthorized);
  }, []);

  const checkPurchaseStatus = async () => {
    try {
      const hasPurchased = await hasPurchasedProduct(productId);
      console.log('Purchase status:', hasPurchased);
      setCanReview(hasPurchased);
    } catch (error) {
      console.error('Error checking purchase status:', error);
      setCanReview(false);
    }
  };

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const response = await getProductReviews(productId);
      console.log('Reviews response:', response);
      const reviewsList = response.reviews || [];
      setReviews(reviewsList);
      checkUserReview(reviewsList);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast.error('Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReview = async (formData) => {
    if (!isSignedIn) {
      toast.error('Please sign in to write a review');
      return;
    }

    if (!canReview) {
      toast.error('You must purchase and receive this product to write a review');
      return;
    }

    setIsSubmitting(true);
    try {
      // Add product ID to form data
      formData.append('productId', productId);

      console.log('Creating review with form data:', {
        productId,
        rating: formData.get('rating'),
        title: formData.get('title'),
        comment: formData.get('comment'),
        imageCount: formData.getAll('images').length
      });

      const response = await createReview(formData);
      
      // Only show success toast and close form if it's a successful new review
      if (response.success && !response.isUpdate) {
        toast.success('Review submitted successfully');
        setIsReviewFormOpen(false);
        fetchReviews();
      } else if (response.success && response.isUpdate) {
        toast.success('Review updated successfully');
        setIsReviewFormOpen(false);
        fetchReviews();
      } else {
        // Show error message from the response
        toast.error(response.message || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error creating review:', error);
      // Only show error toast if it's not an auth error (auth errors are handled by the interceptor)
      if (error.message !== 'Please sign in to continue') {
        toast.error(error.message || 'Failed to submit review');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateReview = async (reviewData) => {
    if (!isSignedIn) {
      toast.error('Please sign in to update your review');
      return;
    }

    setIsSubmitting(true);
    try {
      await updateReview(reviewData.reviewId, reviewData.formData);
      toast.success('Review updated successfully');
      setIsEditModalOpen(false);
      fetchReviews();
    } catch (error) {
      toast.error(error.message || 'Failed to update review');
      console.error('Error updating review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!isSignedIn) {
      toast.error('Please sign in to delete your review');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    setIsSubmitting(true);
    try {
      await deleteReview(reviewId);
      toast.success('Review deleted successfully');
      fetchReviews();
    } catch (error) {
      toast.error(error.message || 'Failed to delete review');
      console.error('Error deleting review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setIsEditModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  return (
    <div className="space-y-6">
      {/* Review Form */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Customer Reviews</h2>
        {isSignedIn ? (
          canReview ? (
            !hasReviewed ? (
              <Button
                onClick={() => setIsReviewFormOpen(true)}
                variant="outline"
                disabled={isSubmitting}
              >
                Write a Review
              </Button>
            ) : (
              <p className="text-sm text-gray-500">
                You have already reviewed this product
              </p>
            )
          ) : (
            <p className="text-sm text-gray-500">
              Purchase and receive this product to write a review
            </p>
          )
        ) : (
          <p className="text-sm text-gray-500">
            Sign in to write a review
          </p>
        )}
      </div>

      {/* Review Statistics */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <div className="flex items-center space-x-4">
          <div className="text-4xl font-bold text-yellow-500">
            {averageRating.toFixed(1)}
          </div>
          <div className="flex items-center">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-5 w-5 ${
                  averageRating >= star ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <span className="text-sm text-gray-500">({reviews.length} reviews)</span>
        </div>
      </div>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No reviews yet. Be the first to write one!
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map((review) => (
            <div key={review._id} className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-5 w-5 ${
                          review.rating >= star ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500">{review.rating}</span>
                  {review.user?.clerkId === userId && (
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                      Your Review
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  {review.user?.clerkId === userId && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditReview(review)}
                        className="flex items-center space-x-1"
                        disabled={isSubmitting}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-4 h-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                          />
                        </svg>
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteReview(review._id)}
                        className="flex items-center space-x-1 text-red-500 hover:text-red-600 hover:bg-red-50"
                        disabled={isSubmitting}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-4 h-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                          />
                        </svg>
                        <span>Delete</span>
                      </Button>
                    </>
                  )}
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="font-semibold">{review.title}</h3>
                <p className="text-gray-600">{review.comment}</p>
                {review.images && review.images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {review.images.map((image, index) => (
                      <img
                        key={index}
                        src={image.url}
                        alt={`Review image ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                )}
                <div className="text-sm text-gray-500">
                  By {review.user?.name || 'Anonymous'} on {new Date(review.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Form Modal */}
      {isReviewFormOpen && (
        <ReviewForm
          onSubmit={handleCreateReview}
          onCancel={() => setIsReviewFormOpen(false)}
          isEdit={false}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Edit Review Modal */}
      {isEditModalOpen && (
        <EditReviewModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingReview(null);
          }}
          review={editingReview}
          onSubmit={handleUpdateReview}
          loading={isSubmitting}
        />
      )}
    </div>
  );
}
