import AddReview from "./AddReview";
import ReviewList from "./ReviewList";

const ReviewsSection = () => {
  return (
    <section id="reviews" className="py-20 md:py-32 bg-primary/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-4">
            <div className="text-center md:text-left">
                <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary">
                    What Our Clients Say
                </h2>
                <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
                    Real stories from our satisfied customers.
                </p>
            </div>
            <div className="flex-shrink-0">
              <AddReview />
            </div>
        </div>
        <ReviewList />
      </div>
    </section>
  );
};

export default ReviewsSection;
