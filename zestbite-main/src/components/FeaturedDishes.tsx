import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Star, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useCartStore } from '@/store/cartStore';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  is_veg: boolean;
  is_bestseller: boolean;
  is_available: boolean;
  rating: number;
  restaurants: {
    name: string;
  } | null;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, scale: 0.95 },
  show: { opacity: 1, scale: 1 }
};

const FeaturedDishes = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addItem, clearCart } = useCartStore();

  useEffect(() => {
    const fetchMenuItems = async () => {
      const { data, error } = await supabase
        .from('menu_items')
        .select(`
          *,
          restaurants (name)
        `)
        .eq('is_bestseller', true)
        .eq('is_available', true)
        .limit(8);
      
      if (error) {
        console.error('Error fetching menu items:', error);
      } else {
        setMenuItems(data || []);
      }
      setIsLoading(false);
    };

    fetchMenuItems();
  }, []);

  const handleAddToCart = (menuItem: MenuItem) => {
    const success = addItem({
      id: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      image: menuItem.image_url,
      restaurantId: menuItem.restaurant_id,
      restaurantName: menuItem.restaurants?.name || 'Restaurant',
      isVeg: menuItem.is_veg,
    });

    if (!success) {
      toast.error(
        'Your cart has items from another restaurant. Clear cart first?',
        {
          action: {
            label: 'Clear Cart',
            onClick: () => {
              clearCart();
              handleAddToCart(menuItem);
            },
          },
        }
      );
      return;
    }

    toast.success(`Added ${menuItem.name} to cart!`);
  };

  if (isLoading) {
    return (
      <section id="deals" className="py-16 md:py-24 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <Skeleton className="h-8 w-48 mx-auto mb-4" />
          <Skeleton className="h-4 w-64 mx-auto mb-8" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-72 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="deals" className="py-16 md:py-24 bg-gradient-to-b from-muted/30 to-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <Badge variant="outline" className="mb-4 px-4 py-1 text-primary border-primary/30">
            🔥 Bestsellers
          </Badge>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Featured Dishes
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Most ordered dishes this week from top restaurants
          </p>
        </motion.div>

        {/* Dishes Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {menuItems.map((menuItem) => (
            <motion.div
              key={menuItem.id}
              variants={item}
              className="group"
            >
              <div className="glass-card rounded-2xl overflow-hidden hover-lift">
                {/* Image */}
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={menuItem.image_url}
                    alt={menuItem.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {/* Veg/Non-veg indicator */}
                  <div className="absolute top-3 left-3">
                    {menuItem.is_veg ? (
                      <span className="w-6 h-6 rounded bg-green-100 flex items-center justify-center">
                        <Leaf className="w-4 h-4 text-green-600" />
                      </span>
                    ) : (
                      <span className="w-6 h-6 rounded bg-red-100 flex items-center justify-center">
                        <span className="w-3 h-3 rounded-full bg-red-500" />
                      </span>
                    )}
                  </div>
                  {/* Bestseller badge */}
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-accent text-accent-foreground text-xs">
                      ⭐ Bestseller
                    </Badge>
                  </div>
                  {/* Add button overlay */}
                  <motion.div 
                    className="absolute bottom-3 right-3"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Button
                      size="icon"
                      className="rounded-full shadow-lg"
                      onClick={() => handleAddToCart(menuItem)}
                    >
                      <Plus className="w-5 h-5" />
                    </Button>
                  </motion.div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-medium">{menuItem.rating}</span>
                  </div>
                  <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                    {menuItem.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                    {menuItem.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-lg">₹{menuItem.price}</span>
                    <span className="text-xs text-muted-foreground">
                      {menuItem.restaurants?.name}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedDishes;
