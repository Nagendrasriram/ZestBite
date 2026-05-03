import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { CheckCircle, MapPin, Clock, Package, ChefHat, Truck, Home, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/Navbar';

interface Order {
  id: string;
  status: string;
  payment_status: string;
  subtotal: number;
  tax_amount: number;
  delivery_fee: number;
  platform_fee: number;
  discount_amount: number;
  total_amount: number;
  created_at: string;
  estimated_delivery_time: string;
  delivery_instructions: string | null;
  restaurants: {
    name: string;
    image_url: string;
  } | null;
  addresses: {
    label: string;
    address_line1: string;
    city: string;
    state: string;
    postal_code: string;
  } | null;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

const orderStatuses = [
  { key: 'confirmed', label: 'Order Confirmed', icon: CheckCircle },
  { key: 'preparing', label: 'Preparing', icon: ChefHat },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Home },
];

const OrderConfirmationPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth', { replace: true });
      return;
    }

    fetchOrder();
    
    // Subscribe to order updates
    const channel = supabase
      .channel(`order-${id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${id}`,
        },
        (payload) => {
          setOrder(prev => prev ? { ...prev, ...payload.new } : null);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, user, navigate]);

  const fetchOrder = async () => {
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        restaurants (name, image_url),
        addresses (label, address_line1, city, state, postal_code)
      `)
      .eq('id', id)
      .maybeSingle();

    if (orderError || !orderData) {
      navigate('/orders', { replace: true });
      return;
    }

    setOrder(orderData);

    const { data: itemsData } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', id);

    setOrderItems(itemsData || []);
    setIsLoading(false);
  };

  const getCurrentStatusIndex = () => {
    return orderStatuses.findIndex(s => s.key === order?.status);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Order not found</h1>
          <Link to="/orders">
            <Button>View All Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentStatusIndex = getCurrentStatusIndex();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Success Header */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4"
            >
              <CheckCircle className="w-10 h-10 text-green-600" />
            </motion.div>
            <h1 className="font-display text-2xl md:text-3xl font-bold mb-2">
              Order Confirmed!
            </h1>
            <p className="text-muted-foreground">
              Your order has been placed successfully
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Order ID: {order.id.slice(0, 8).toUpperCase()}
            </p>
          </motion.div>

          {/* Order Status Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card rounded-2xl p-6 mb-6"
          >
            <h2 className="font-semibold text-lg mb-6">Order Status</h2>
            <div className="relative">
              {/* Progress Line */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
              <div 
                className="absolute left-6 top-0 w-0.5 bg-primary transition-all duration-500"
                style={{ height: `${(currentStatusIndex / (orderStatuses.length - 1)) * 100}%` }}
              />

              {/* Status Items */}
              <div className="space-y-6">
                {orderStatuses.map((status, index) => {
                  const Icon = status.icon;
                  const isCompleted = index <= currentStatusIndex;
                  const isCurrent = index === currentStatusIndex;

                  return (
                    <div key={status.key} className="flex items-center gap-4">
                      <div
                        className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                          isCompleted
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className={`font-medium ${isCompleted ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {status.label}
                        </p>
                        {isCurrent && (
                          <p className="text-sm text-primary">In progress...</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Estimated Time */}
            <div className="mt-6 pt-6 border-t border-border flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-primary" />
              <span>
                Estimated delivery by{' '}
                {new Date(order.estimated_delivery_time).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </motion.div>

          {/* Delivery Address */}
          {order.addresses && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card rounded-2xl p-6 mb-6"
            >
              <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Delivery Address
              </h2>
              <p className="text-muted-foreground">
                {order.addresses.address_line1}, {order.addresses.city}, {order.addresses.state} - {order.addresses.postal_code}
              </p>
              {order.delivery_instructions && (
                <p className="text-sm text-muted-foreground mt-2">
                  Instructions: {order.delivery_instructions}
                </p>
              )}
            </motion.div>
          )}

          {/* Order Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card rounded-2xl p-6 mb-6"
          >
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              Order Details
            </h2>
            
            {order.restaurants && (
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
                <img
                  src={order.restaurants.image_url}
                  alt={order.restaurants.name}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <span className="font-medium">{order.restaurants.name}</span>
              </div>
            )}

            <div className="space-y-2 mb-4 pb-4 border-b border-border">
              {orderItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.name}</span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>₹{order.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>₹{order.tax_amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span className={Number(order.delivery_fee) === 0 ? 'text-green-600' : ''}>
                  {Number(order.delivery_fee) === 0 ? 'FREE' : `₹${order.delivery_fee}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Platform Fee</span>
                <span>₹{order.platform_fee}</span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{order.discount_amount}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-lg pt-2 border-t border-border">
                <span>Total Paid</span>
                <span>₹{order.total_amount}</span>
              </div>
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link to="/orders" className="flex-1">
              <Button variant="outline" className="w-full">
                View All Orders
              </Button>
            </Link>
            <Link to="/restaurants" className="flex-1">
              <Button variant="hero" className="w-full">
                Order More
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default OrderConfirmationPage;
