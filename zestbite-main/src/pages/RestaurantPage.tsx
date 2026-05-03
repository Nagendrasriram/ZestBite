import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import { Star, Clock, MapPin, Heart, Search, Leaf, Plus, Minus, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';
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
  discount_text: string | null;
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  is_veg: boolean;
  is_bestseller: boolean;
  is_available: boolean;
  rating: number;
}

const RestaurantPage = () => {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);
  
  const { items, addItem, updateQuantity, restaurantId, clearCart } = useCartStore();
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchRestaurant = async () => {
      if (!id) return;
      
      setIsLoading(true);
      
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      
      if (restaurantError) {
        toast.error('Failed to load restaurant');
        return;
      }
      
      if (restaurantData) {
        setRestaurant(restaurantData);
      }

      const { data: menuData, error: menuError } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', id)
        .order('is_bestseller', { ascending: false });
      
      if (menuError) {
        toast.error('Failed to load menu');
        return;
      }
      
      setMenuItems(menuData || []);
      setIsLoading(false);
    };

    fetchRestaurant();
  }, [id]);

  const categories = ['All', ...new Set(menuItems.map(item => item.category))];

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesVeg = !vegOnly || item.is_veg;
    return matchesSearch && matchesCategory && matchesVeg;
  });

  const getItemQuantity = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    return item?.quantity || 0;
  };

  const handleAddToCart = (item: MenuItem) => {
    if (!item.is_available) {
      toast.error('This item is currently unavailable');
      return;
    }

    const success = addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image_url,
      restaurantId: restaurant!.id,
      restaurantName: restaurant!.name,
      isVeg: item.is_veg,
    });

    if (!success) {
      toast.error(
        'Your cart contains items from another restaurant. Clear cart to add from here.',
        {
          action: {
            label: 'Clear Cart',
            onClick: () => {
              clearCart();
              handleAddToCart(item);
            },
          },
        }
      );
      return;
    }

    toast.success(`Added ${item.name} to cart`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20">
          <Skeleton className="h-64 w-full" />
          <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-8 w-64 mb-4" />
            <Skeleton className="h-4 w-48 mb-8" />
            <div className="grid md:grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Restaurant not found</h1>
          <Link to="/restaurants">
            <Button>Browse Restaurants</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-16 md:pt-20">
        {/* Hero Image */}
        <div className="relative h-64 md:h-80 overflow-hidden">
          <img
            src={restaurant.image_url}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="container mx-auto">
              <Link to="/restaurants" className="inline-flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground mb-4">
                <ArrowLeft className="w-4 h-4" />
                Back to restaurants
              </Link>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-2">
                {restaurant.name}
              </h1>
              <p className="text-primary-foreground/80 mb-3">{restaurant.cuisines.join(' • ')}</p>
              <div className="flex flex-wrap items-center gap-4 text-primary-foreground/90">
                <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-primary-foreground/20">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-semibold">{restaurant.rating}</span>
                  <span className="text-sm">({restaurant.review_count}+ reviews)</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{restaurant.delivery_time_min}-{restaurant.delivery_time_max} min</span>
                </div>
                {restaurant.discount_text && (
                  <Badge className="bg-accent text-accent-foreground">
                    {restaurant.discount_text}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="sticky top-16 md:top-20 z-30 glass-nav py-4">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search for dishes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Veg Toggle */}
              <Button
                variant={vegOnly ? 'default' : 'outline'}
                onClick={() => setVegOnly(!vegOnly)}
                className="gap-2"
              >
                <Leaf className="w-4 h-4" />
                Veg Only
              </Button>
            </div>

            {/* Categories */}
            <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="whitespace-nowrap"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="container mx-auto px-4 py-8">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No items found matching your criteria</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredItems.map((item, index) => {
                const quantity = getItemQuantity(item.id);
                
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={`glass-card rounded-xl p-4 flex gap-4 ${!item.is_available ? 'opacity-60' : ''}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {item.is_veg ? (
                          <span className="w-4 h-4 border-2 border-green-600 flex items-center justify-center">
                            <span className="w-2 h-2 rounded-full bg-green-600" />
                          </span>
                        ) : (
                          <span className="w-4 h-4 border-2 border-red-600 flex items-center justify-center">
                            <span className="w-2 h-2 rounded-full bg-red-600" />
                          </span>
                        )}
                        {item.is_bestseller && (
                          <Badge variant="secondary" className="text-xs">⭐ Bestseller</Badge>
                        )}
                      </div>
                      <h3 className="font-semibold mb-1">{item.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {item.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">₹{item.price}</span>
                        {item.rating && (
                          <span className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {item.rating}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="relative w-28 h-28 flex-shrink-0">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-full rounded-xl object-cover"
                      />
                      {!item.is_available ? (
                        <div className="absolute inset-0 bg-background/80 rounded-xl flex items-center justify-center">
                          <span className="text-xs font-medium text-muted-foreground">Unavailable</span>
                        </div>
                      ) : quantity > 0 ? (
                        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-primary text-primary-foreground rounded-lg px-2 py-1">
                          <button
                            onClick={() => updateQuantity(item.id, quantity - 1)}
                            className="p-1 hover:bg-primary-foreground/10 rounded"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-6 text-center font-semibold">{quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, quantity + 1)}
                            className="p-1 hover:bg-primary-foreground/10 rounded"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          className="absolute -bottom-3 left-1/2 -translate-x-1/2"
                          onClick={() => handleAddToCart(item)}
                        >
                          ADD
                        </Button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <CartDrawer />
    </div>
  );
};

export default RestaurantPage;
