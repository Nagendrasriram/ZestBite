import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Search, Filter, MapPin, Tag } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  image_url: string;
  rating: number;
  review_count: number;
  cuisines: string[];
  delivery_time_min: number;
  delivery_time_max: number;
  delivery_fee: number;
  min_order: number;
  is_promoted: boolean;
  discount_text: string | null;
}

const cuisineFilters = ['All', 'Pizza', 'Indian', 'Chinese', 'Burgers', 'Sushi', 'Desserts'];
const sortOptions = [
  { label: 'Relevance', value: 'relevance' },
  { label: 'Rating', value: 'rating' },
  { label: 'Delivery Time', value: 'delivery_time' },
  { label: 'Cost: Low to High', value: 'cost_low' },
];

const RestaurantsPage = () => {
  const [searchParams] = useSearchParams();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [locationLabel, setLocationLabel] = useState(searchParams.get('location') || 'Chennai');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [sortBy, setSortBy] = useState('relevance');

  useEffect(() => {
    const fetchRestaurants = async () => {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('is_active', true)
        .order('is_promoted', { ascending: false });
      
      if (error) {
        console.error('Error fetching restaurants:', error);
      } else {
        setRestaurants(data || []);
      }
      
      setIsLoading(false);
    };

    fetchRestaurants();
  }, []);

  const filteredRestaurants = restaurants
    .filter(restaurant => {
      const matchesSearch = restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           restaurant.cuisines.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCuisine = selectedCuisine === 'All' || 
                            restaurant.cuisines.some(c => c.toLowerCase().includes(selectedCuisine.toLowerCase()));
      return matchesSearch && matchesCuisine;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'delivery_time':
          return a.delivery_time_min - b.delivery_time_min;
        case 'cost_low':
          return a.min_order - b.min_order;
        default:
          return (b.is_promoted ? 1 : 0) - (a.is_promoted ? 1 : 0);
      }
    });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-16 md:pt-20">
        {/* Header */}
        <div className="bg-gradient-to-b from-primary/5 to-background py-8">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div>
                <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                  Restaurants near you
                </h1>
                <p className="text-muted-foreground flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Delivering to {locationLabel}
                </p>
              </div>
              
              {/* Search */}
              <div className="relative max-w-md w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search restaurants or cuisines..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </motion.div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 mt-6">
              {cuisineFilters.map((cuisine) => (
                <Button
                  key={cuisine}
                  variant={selectedCuisine === cuisine ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCuisine(cuisine)}
                >
                  {cuisine}
                </Button>
              ))}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2 mt-4">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Sort by:</span>
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSortBy(option.value)}
                  className={`text-sm px-2 py-1 rounded ${
                    sortBy === option.value
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Restaurant Grid */}
        <div className="container mx-auto px-4 py-8">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-48 w-full rounded-2xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No restaurants found</p>
              <Button
                variant="link"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCuisine('All');
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRestaurants.map((restaurant, index) => (
                <motion.div
                  key={restaurant.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Link to={`/restaurant/${restaurant.id}`}>
                    <div className="group glass-card rounded-2xl overflow-hidden hover-lift cursor-pointer">
                      {/* Image */}
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={restaurant.image_url}
                          alt={restaurant.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        {/* Badges */}
                        <div className="absolute top-3 left-3 flex gap-2">
                          {restaurant.is_promoted && (
                            <Badge className="bg-primary text-primary-foreground">
                              Promoted
                            </Badge>
                          )}
                          {restaurant.discount_text && (
                            <Badge className="bg-accent text-accent-foreground">
                              <Tag className="w-3 h-3 mr-1" />
                              {restaurant.discount_text.split(' ')[0]}
                            </Badge>
                          )}
                        </div>
                        {/* Delivery fee */}
                        <div className="absolute bottom-3 left-3">
                          <span className="px-3 py-1 rounded-full bg-card/90 backdrop-blur-sm text-xs font-medium">
                            {restaurant.delivery_fee === 0 ? 'Free Delivery' : `₹${restaurant.delivery_fee} delivery`}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                            {restaurant.name}
                          </h3>
                          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-green-100 dark:bg-green-900/30">
                            <Star className="w-3.5 h-3.5 fill-green-600 text-green-600" />
                            <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                              {restaurant.rating}
                            </span>
                          </div>
                        </div>

                        <p className="text-sm text-muted-foreground mb-3">
                          {restaurant.cuisines.join(' • ')}
                        </p>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {restaurant.delivery_time_min}-{restaurant.delivery_time_max} min
                          </span>
                          <span>•</span>
                          <span>Min. ₹{restaurant.min_order}</span>
                        </div>

                        {restaurant.discount_text && (
                          <div className="mt-3 pt-3 border-t border-border">
                            <p className="text-sm text-primary font-medium flex items-center gap-1">
                              <Tag className="w-4 h-4" />
                              {restaurant.discount_text}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      <CartDrawer />
    </div>
  );
};

export default RestaurantsPage;
