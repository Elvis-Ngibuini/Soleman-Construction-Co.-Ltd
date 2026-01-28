"use client";

import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

type StarRatingProps = {
  rating: number;
  onRatingChange?: (rating: number) => void;
  size?: number;
  className?: string;
  readOnly?: boolean;
};

const StarRating = ({ rating, onRatingChange, size = 24, className, readOnly = false }: StarRatingProps) => {
  const [hoverRating, setHoverRating] = useState(0);

  const handleMouseEnter = (index: number) => {
    if (readOnly) return;
    setHoverRating(index);
  };

  const handleMouseLeave = () => {
    if (readOnly) return;
    setHoverRating(0);
  };

  const handleClick = (index: number) => {
    if (readOnly) return;
    onRatingChange?.(index);
  };

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {[1, 2, 3, 4, 5].map((index) => (
        <Star
          key={index}
          size={size}
          className={cn(
            "transition-colors",
            !readOnly && "cursor-pointer",
            (hoverRating >= index || rating >= index) ? 'text-accent fill-accent' : 'text-muted-foreground'
          )}
          onMouseEnter={() => handleMouseEnter(index)}
          onMouseLeave={handleMouseLeave}
          onClick={() => handleClick(index)}
        />
      ))}
    </div>
  );
};

export default StarRating;
