import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/home/HeroSection';
import ServicesSection from '@/components/home/ServicesSection';
import ProjectsSection from '@/components/home/ProjectsSection';
import RoadmapSection from '@/components/home/RoadmapSection';
import ContactSection from '@/components/home/ContactSection';
import QuickQuote from '@/components/home/QuickQuote';
import ReviewsSection from '@/components/home/ReviewsSection';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <HeroSection />
        <ServicesSection />
        <ProjectsSection />
        <RoadmapSection />
        <ReviewsSection />
        <ContactSection />
      </main>
      <QuickQuote />
      <Footer />
    </div>
  );
}
