import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';
import { Star } from 'lucide-react';

export function EditReviewModal({
  isOpen,
  onClose,
  review,
  onSubmit,
  loading,
}) {
  const [formData, setFormData] = useState({
    rating: review?.rating ?? 0,
    title: review?.title ?? '',
    comment: review?.comment ?? '',
    images: [],
    existingImages: review?.images ?? [],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Create FormData object
    const formDataToSend = new FormData();
    formDataToSend.append('rating', formData.rating);
    formDataToSend.append('title', formData.title);
    formDataToSend.append('comment', formData.comment);
    
    // Add new images
    formData.images.forEach((file) => {
      formDataToSend.append('images', file);
    });
    
    // Add existing images that weren't removed
    formData.existingImages.forEach((image) => {
      formDataToSend.append('existingImages', image.url);
    });
    
    onSubmit({
      reviewId: review?._id,
      formData: formDataToSend
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData((prev) => ({
      ...prev,
      images: files,
    }));
  };

  const handleRemoveImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      existingImages: prev.existingImages.filter((_, i) => i !== index),
    }));
  };

  if (!review) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Review</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="rating">Rating</Label>
            <div className="flex items-center mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, rating: star }))}
                  className={`p-1 ${formData.rating >= star ? 'text-yellow-500' : 'text-gray-300'} hover:text-yellow-500 transition-colors`}
                >
                  <Star className="h-5 w-5" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label htmlFor="comment">Comment</Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => setFormData((prev) => ({ ...prev, comment: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label>Images</Label>
            <Input
              type="file"
              onChange={handleImageChange}
              multiple
              accept="image/*"
              className="mt-2"
            />
          </div>

          {formData.existingImages.length > 0 && (
            <div>
              <Label>Existing Images</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                {formData.existingImages.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={image.url}
                      alt={`Current image ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Update Review'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
