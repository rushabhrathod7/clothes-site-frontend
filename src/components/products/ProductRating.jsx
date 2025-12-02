import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const ProductRating = ({ rating = 0, reviewCount = 0, size = 'md', showReviewCount = true, className }) => {
  // Ensure rating is between 0 and 5
  const normalizedRating = Math.min(Math.max(rating, 0), 5);
  const fullStars = Math.floor(normalizedRating);
  const hasHalfStar = normalizedRating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  const sizes = {
    sm: {
      star: 'h-3 w-3',
      text: 'text-xs',
      gap: 'gap-0.5',
    },
    md: {
      star: 'h-4 w-4',
      text: 'text-sm',
      gap: 'gap-1',
    },
    lg: {
      star: 'h-5 w-5',
      text: 'text-base',
      gap: 'gap-1.5',
    },
  };

  const { star, text, gap } = sizes[size] || sizes.md;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn('flex items-center', gap, className)}>
            <div className="flex">
              {[...Array(fullStars)].map((_, i) => (
                <Star key={`full-${i}`} className={cn(star, 'text-yellow-500 fill-yellow-500')} />
              ))}
              {hasHalfStar && (
                <div className="relative">
                  <Star className={cn(star, 'text-gray-300')} />
                  <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: '50%' }}>
                    <Star className={cn(star, 'text-yellow-500 fill-yellow-500')} />
                  </div>
                </div>
              )}
              {[...Array(emptyStars)].map((_, i) => (
                <Star key={`empty-${i}`} className={cn(star, 'text-gray-300')} />
              ))}
            </div>
            {showReviewCount && reviewCount > 0 && (
              <span className={cn('text-gray-600', text)}>
                ({reviewCount} review{reviewCount !== 1 ? 's' : ''})
              </span>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{normalizedRating.toFixed(1)} out of 5 ({reviewCount} review{reviewCount !== 1 ? 's' : ''})</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default ProductRating;
