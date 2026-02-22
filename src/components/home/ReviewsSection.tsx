import AddReview from "./AddReview";
import ReviewList from "./ReviewList";

const ReviewsSection = () => {
  return (
    <section id="reviews" className="py-24 md:py-32 bg-primary/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
            <div className="text-center md:text-left">
                <span className="text-accent font-bold tracking-widest uppercase text-sm mb-4 block">
                  Client Testimonials
                </span>
                <h2 className="font-headline text-4xl md:text-5xl font-bold text-primary">
                    What Our Clients Say
                </h2>
                <div className="w-20 h-1 bg-accent mt-6 mb-4 hidden md:block" />
                <p className="mt-4 max-w-2xl text-lg md:text-xl text-muted-foreground leading-relaxed">
                    We take immense pride in the lasting relationships we build with our 
                    discerning clients through excellence and transparency.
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
