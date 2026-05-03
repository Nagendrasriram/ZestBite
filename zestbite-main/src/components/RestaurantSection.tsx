import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';

interface Restaurant {
  id: string;
  name: string;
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

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0 }
};

const RestaurantSection = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurants = async () => {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('is_active', true)
        .order('is_promoted', { ascending: false })
        .limit(6);
      
      if (error) {
        console.error('Error fetching restaurants:', error);
      } else {
        setRestaurants(data || []);
      }
      setIsLoading(false);
    };

    fetchRestaurants();
  }, []);

  if (isLoading) {
    return (
      <section id="restaurants" className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-4 w-48 mb-8" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-72 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="restaurants" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end md:justify-between mb-12"
        >
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-2">
              Popular Restaurants
            </h2>
            <p className="text-muted-foreground">
              Top picks based on your location
            </p>
          </div>
          <Link 
            to="/restaurants"
            className="text-primary font-medium hover:underline mt-4 md:mt-0"
          >
            View all restaurants →
          </Link>
        </motion.div>

        {/* Restaurant Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {restaurants.map((restaurant) => (
            <motion.div
              key={restaurant.id}
              variants={item}
              className="group"
            >
              <Link to={`/restaurant/${restaurant.id}`}>
                <div className="glass-card rounded-2xl overflow-hidden hover-lift cursor-pointer">
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={restaurant.image_url}
                      alt={restaurant.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    {/* Overlay badges */}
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
                    {/* Delivery fee badge */}
                    <div className="absolute bottom-3 left-3">
                      <span className="px-3 py-1 rounded-full bg-card/90 backdrop-blur-sm text-xs font-medium">
                        {Number(restaurant.delivery_fee) === 0 ? 'Free Delivery' : `₹${restaurant.delivery_fee} delivery`}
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
        </motion.div>
      </div>
    </section>
  );
};

export default RestaurantSection;
