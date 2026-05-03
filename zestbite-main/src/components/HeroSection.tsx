import { motion } from 'framer-motion';
import { Search, MapPin, Clock, Locate, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const HeroSection = () => {
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [detectingLocation, setDetectingLocation] = useState(false);
  const navigate = useNavigate();

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const address = data.address;
          const location = [
            address.neighbourhood || address.suburb || '',
            address.city || address.town || address.village || '',
          ].filter(Boolean).join(', ');
          setDeliveryAddress(location || data.display_name?.split(',').slice(0, 3).join(',') || 'Current Location');
          toast.success('Location detected!');
        } catch {
          setDeliveryAddress('Current Location');
          toast.error('Could not get address, but location is set');
        }
        setDetectingLocation(false);
      },
      (error) => {
        setDetectingLocation(false);
        toast.error(error.code === 1 ? 'Location access denied. Please allow location access.' : 'Could not detect location. Please enter manually.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleFindFood = () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (deliveryAddress.trim()) params.set('location', deliveryAddress.trim());
    navigate(`/restaurants${params.toString() ? '?' + params.toString() : ''}`);
  };

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-hero-pattern">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
      
      {/* Floating food elements */}
      <motion.div
        className="absolute top-20 right-[15%] text-7xl"
        animate={{ 
          y: [0, -20, 0],
          rotate: [0, 5, 0]
        }}
        transition={{ 
          duration: 6, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      >
        🍕
      </motion.div>
      
      <motion.div
        className="absolute top-40 right-[8%] text-6xl"
        animate={{ 
          y: [0, -15, 0],
          rotate: [0, -5, 0]
        }}
        transition={{ 
          duration: 5, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: 1 
        }}
      >
        🍔
      </motion.div>
      
      <motion.div
        className="absolute bottom-40 right-[20%] text-5xl"
        animate={{ 
          y: [0, -25, 0],
          rotate: [0, 8, 0]
        }}
        transition={{ 
          duration: 7, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: 2 
        }}
      >
        🍣
      </motion.div>
      
      <motion.div
        className="absolute bottom-60 right-[5%] text-6xl"
        animate={{ 
          y: [0, -18, 0],
          rotate: [0, -6, 0]
        }}
        transition={{ 
          duration: 5.5, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: 0.5 
        }}
      >
        🍜
      </motion.div>

      <motion.div
        className="absolute top-60 left-[5%] text-5xl hidden lg:block"
        animate={{ 
          y: [0, -20, 0],
          rotate: [0, -8, 0]
        }}
        transition={{ 
          duration: 6.5, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: 1.5 
        }}
      >
        🥗
      </motion.div>

      <div className="container relative z-10 mx-auto px-4">
        <div className="max-w-3xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-sm font-medium text-primary">Order now & get 50% OFF</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6"
          >
            Delicious Food,{' '}
            <span className="gradient-text">Delivered Fast</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl"
          >
            From local favorites to gourmet cuisines, get your cravings satisfied in minutes. Fresh, hot, and always delicious.
          </motion.p>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="glass-card rounded-2xl p-2 mb-6"
          >
            <div className="flex flex-col md:flex-row gap-2">
              {/* Location */}
              <div className="flex items-center gap-2 px-4 py-3 bg-muted/50 rounded-xl flex-1">
                <MapPin className="w-5 h-5 text-primary" />
                <input
                  type="text"
                  placeholder="Enter delivery address"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFindFood()}
                  className="bg-transparent outline-none flex-1 text-sm"
                />
                <button
                  onClick={handleDetectLocation}
                  disabled={detectingLocation}
                  className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors whitespace-nowrap"
                >
                  {detectingLocation ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Locate className="w-4 h-4" />
                  )}
                  Detect
                </button>
              </div>
              
              {/* Search */}
              <div className="flex items-center gap-2 px-4 py-3 bg-muted/50 rounded-xl flex-1">
                <Search className="w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search for restaurants or dishes"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFindFood()}
                  className="bg-transparent outline-none flex-1 text-sm"
                />
              </div>
              
              <Button variant="hero" size="lg" className="md:w-auto" onClick={handleFindFood}>
                Find Food
              </Button>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-wrap gap-8"
          >
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold">20-30 min</p>
                <p className="text-xs text-muted-foreground">Average delivery</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-lg">
                🏪
              </div>
              <div>
                <p className="font-semibold">500+</p>
                <p className="text-xs text-muted-foreground">Partner restaurants</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-lg">
                ⭐
              </div>
              <div>
                <p className="font-semibold">4.8 Rating</p>
                <p className="text-xs text-muted-foreground">10k+ reviews</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Decorative blob */}
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
    </section>
  );
};

export default HeroSection;
