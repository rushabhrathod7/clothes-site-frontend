import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Star, StarHalf, StarOff } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '@clerk/clerk-react';
import { toast } from 'sonner';
import { ReviewForm } from '../reviews/ReviewForm';

const OrderItemReview = ({ orderItem, orderId, onReviewSubmitted }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { getToken } = useAuth();
  
  const handleReviewSubmit = async (reviewData) => {
    try {
      const token = await getToken();
      // Here you would typically call your API to submit the review
      // await submitReview({
      //   ...reviewData,
      //   productId: orderItem.product._id,
      //   orderId: orderItem.order,
      //   variantId: orderItem.variant?._id,
      // }, token);
      
      toast.success('Thank you for your review!');
      setIsDialogOpen(false);
      onReviewSubmitted?.();
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error(error.response?.data?.message || 'Failed to submit review');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`full-${i}`} className="h-4 w-4 text-yellow-400 fill-current" />);
    }

    if (hasHalfStar) {
      stars.push(<StarHalf key="half" className="h-4 w-4 text-yellow-400 fill-current" />);
    }

    for (let i = 0; i < emptyStars; i++) {
      stars.push(<StarOff key={`empty-${i}`} className="h-4 w-4 text-gray-300" />);
    }

    return stars;
  };

  return (
    <Card className="mb-4">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{orderItem.name}</CardTitle>
          </div>
          <img 
            src={orderItem.image || '/placeholder-product.jpg'} 
            alt={orderItem.name}
            className="h-16 w-16 object-cover rounded-md"
          />
        </div>
      </CardHeader>
      
      <CardContent className="pt-2">
        {orderItem.review ? (
          <div className="space-y-2">
            <div className="flex items-center space-x-1">
              {renderStars(orderItem.review.rating)}
              <span className="text-sm text-muted-foreground ml-2">
                {format(new Date(orderItem.review.createdAt), 'MMM d, yyyy')}
              </span>
            </div>
            {orderItem.review.title && (
              <h5 className="font-medium">{orderItem.review.title}</h5>
            )}
            <p className="text-sm text-muted-foreground">{orderItem.review.comment}</p>
            
            {orderItem.review.images?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {orderItem.review.images.map((image, idx) => (
                  <img
                    key={idx}
                    src={image.url}
                    alt={`Review ${idx + 1}`}
                    className="h-12 w-12 object-cover rounded-md border"
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Write a Review
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Write a Review</DialogTitle>
                <p className="text-sm text-muted-foreground">
                  {orderItem.name}
                </p>
              </DialogHeader>
              <div className="py-4">
                <ReviewForm
                  productId={orderItem.productId}
                  onSubmit={handleReviewSubmit}
                  onCancel={() => setIsDialogOpen(false)}
                />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
};

export default OrderItemReview;
