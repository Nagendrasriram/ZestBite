import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import CategorySection from '@/components/CategorySection';
import RestaurantSection from '@/components/RestaurantSection';
import FeaturedDishes from '@/components/FeaturedDishes';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-16 md:pt-20">
        <HeroSection />
        <CategorySection />
        <RestaurantSection />
        <FeaturedDishes />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
};

export default Index;
