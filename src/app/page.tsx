import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/home/HeroSection';
import ServicesSection from '@/components/home/ServicesSection';
import ProjectsSection from '@/components/home/ProjectsSection';
import RoadmapSection from '@/components/home/RoadmapSection';
import ContactSection from '@/components/home/ContactSection';
import QuickQuote from '@/components/home/QuickQuote';
import ReviewsSection from '@/components/home/ReviewsSection';

/**
 * The root landing page for Soleman Construction Co. Ltd.
 * Composes various high-level sections to build a comprehensive
 * architectural and construction portfolio experience.
 */
export default function Home() {
  return (
    <div className="flex flex-col min-h-screen selection:bg-accent selection:text-white">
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
