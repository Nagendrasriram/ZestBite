import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Trash2, MapPin, Plus, CreditCard, Clock, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import Navbar from '@/components/Navbar';

interface Address {
  id: string;
  label: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  is_default: boolean;
}

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { 
    items, 
    restaurantName, 
    getSubtotal, 
    getTax, 
    getDeliveryFee, 
    getPlatformFee, 
    getTotalPrice,
    clearCart 
  } = useCartStore();
  
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
  });

  useEffect(() => {
    if (!user) {
      navigate('/auth', { replace: true });
      return;
    }

    if (items.length === 0) {
      navigate('/', { replace: true });
      return;
    }

    fetchAddresses();
  }, [user, items, navigate]);

  const fetchAddresses = async () => {
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user!.id)
      .order('is_default', { ascending: false });

    if (error) {
      toast.error('Failed to load addresses');
    } else {
      setAddresses(data || []);
      const defaultAddress = data?.find(a => a.is_default);
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      } else if (data && data.length > 0) {
        setSelectedAddressId(data[0].id);
      }
    }
    setIsLoading(false);
  };

  const handleAddAddress = async () => {
    if (!newAddress.address_line1 || !newAddress.city || !newAddress.state || !newAddress.postal_code) {
      toast.error('Please fill in all required fields');
      return;
    }

    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_id: user!.id,
        ...newAddress,
        is_default: addresses.length === 0,
      })
      .select()
      .single();

    if (error) {
      toast.error('Failed to add address');
    } else {
      setAddresses([...addresses, data]);
      setSelectedAddressId(data.id);
      setIsAddingAddress(false);
      setNewAddress({
        label: 'Home',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
      });
      toast.success('Address added successfully');
    }
  };

  const handleApplyPromo = async () => {
    if (!promoCode) return;

    const { data, error } = await supabase
      .from('promo_codes')
      .select('*')
      .eq('code', promoCode.toUpperCase())
      .eq('is_active', true)
      .maybeSingle();

    if (error || !data) {
      toast.error('Invalid promo code');
      return;
    }

    const subtotal = getSubtotal();
    if (subtotal < data.min_order_value) {
      toast.error(`Minimum order value is ₹${data.min_order_value}`);
      return;
    }

    let discount = 0;
    if (data.discount_type === 'percentage') {
      discount = Math.min(subtotal * (data.discount_value / 100), data.max_discount || Infinity);
    } else {
      discount = data.discount_value;
    }

    setPromoDiscount(discount);
    toast.success(`Promo applied! You saved ₹${discount}`);
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Please select a delivery address');
      return;
    }

    setIsPlacingOrder(true);

    try {
      // Get restaurant ID from first cart item
      const restaurantId = items[0]?.restaurantId;

      // First create the order in pending state
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user!.id,
          restaurant_id: restaurantId,
          address_id: selectedAddressId,
          status: 'pending',
          payment_status: 'pending',
          subtotal: getSubtotal(),
          tax_amount: getTax(),
          delivery_fee: getDeliveryFee(),
          platform_fee: getPlatformFee(),
          discount_amount: promoDiscount,
          total_amount: getTotalPrice() - promoDiscount,
          promo_code: promoCode || null,
          delivery_instructions: deliveryInstructions || null,
          estimated_delivery_time: new Date(Date.now() + 35 * 60 * 1000).toISOString(),
        })
        .select()
        .single();

      if (orderError) {
        throw orderError;
      }

      // Create order items
      const orderItems = items.map(item => ({
        order_id: order.id,
        menu_item_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        throw itemsError;
      }

      // Create Stripe checkout session
      const line_items = items.map(item => ({
        price_data: {
          currency: 'inr',
          product_data: {
            name: item.name,
          },
          unit_amount: Math.round(item.price * 100), // Stripe uses paise
        },
        quantity: item.quantity,
      }));

      // Add tax, delivery fee, and platform fee as line items
      const taxAmount = getTax();
      const deliveryFee = getDeliveryFee();
      const platformFee = getPlatformFee();

      if (taxAmount > 0) {
        line_items.push({
          price_data: {
            currency: 'inr',
            product_data: { name: 'GST (5%)' },
            unit_amount: Math.round(taxAmount * 100),
          },
          quantity: 1,
        });
      }

      if (deliveryFee > 0) {
        line_items.push({
          price_data: {
            currency: 'inr',
            product_data: { name: 'Delivery Fee' },
            unit_amount: Math.round(deliveryFee * 100),
          },
          quantity: 1,
        });
      }

      if (platformFee > 0) {
        line_items.push({
          price_data: {
            currency: 'inr',
            product_data: { name: 'Platform Fee' },
            unit_amount: Math.round(platformFee * 100),
          },
          quantity: 1,
        });
      }

      const { data: checkoutData, error: checkoutError } = await supabase.functions.invoke('create-checkout', {
        body: {
          line_items,
          order_details: {
            order_id: order.id,
            restaurant_name: restaurantName,
          },
          success_url: `${window.location.origin}/order-confirmation/${order.id}`,
          cancel_url: `${window.location.origin}/checkout`,
        },
      });

      if (checkoutError || !checkoutData?.url) {
        throw new Error(checkoutError?.message || 'Failed to create checkout session');
      }

      // Clear cart before redirecting to Stripe
      clearCart();
      
      // Open Stripe checkout in a new tab (iframe blocks top-level navigation)
      window.open(checkoutData.url, '_blank');
      
    } catch (error) {
      console.error('Order error:', error);
      toast.error('Failed to place order. Please try again.');
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-20 pb-32">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold">Checkout</h1>
              <p className="text-muted-foreground">Order from {restaurantName}</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Address & Instructions */}
            <div className="lg:col-span-2 space-y-6">
              {/* Delivery Address */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-lg flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    Delivery Address
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAddingAddress(true)}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add New
                  </Button>
                </div>

                {addresses.length === 0 && !isAddingAddress ? (
                  <div className="text-center py-8">
                    <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">No saved addresses</p>
                    <Button onClick={() => setIsAddingAddress(true)}>
                      Add Address
                    </Button>
                  </div>
                ) : (
                  <RadioGroup
                    value={selectedAddressId}
                    onValueChange={setSelectedAddressId}
                    className="space-y-3"
                  >
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                          selectedAddressId === address.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedAddressId(address.id)}
                      >
                        <RadioGroupItem value={address.id} id={address.id} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{address.label}</span>
                            {address.is_default && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {address.address_line1}
                            {address.address_line2 && `, ${address.address_line2}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {address.city}, {address.state} - {address.postal_code}
                          </p>
                        </div>
                      </div>
                    ))}
                  </RadioGroup>
                )}

                {/* Add Address Form */}
                {isAddingAddress && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 p-4 rounded-xl bg-muted/50 space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <Label>Label</Label>
                        <Input
                          value={newAddress.label}
                          onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                          placeholder="Home, Work, etc."
                        />
                      </div>
                      <div className="col-span-2">
                        <Label>Address Line 1 *</Label>
                        <Input
                          value={newAddress.address_line1}
                          onChange={(e) => setNewAddress({ ...newAddress, address_line1: e.target.value })}
                          placeholder="Street address"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label>Address Line 2</Label>
                        <Input
                          value={newAddress.address_line2}
                          onChange={(e) => setNewAddress({ ...newAddress, address_line2: e.target.value })}
                          placeholder="Apartment, floor, etc."
                        />
                      </div>
                      <div>
                        <Label>City *</Label>
                        <Input
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                          placeholder="City"
                        />
                      </div>
                      <div>
                        <Label>State *</Label>
                        <Input
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                          placeholder="State"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label>Postal Code *</Label>
                        <Input
                          value={newAddress.postal_code}
                          onChange={(e) => setNewAddress({ ...newAddress, postal_code: e.target.value })}
                          placeholder="Postal code"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleAddAddress}>Save Address</Button>
                      <Button variant="ghost" onClick={() => setIsAddingAddress(false)}>
                        Cancel
                      </Button>
                    </div>
                  </motion.div>
                )}
              </motion.div>

              {/* Delivery Instructions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card rounded-2xl p-6"
              >
                <h2 className="font-semibold text-lg mb-4">Delivery Instructions</h2>
                <Textarea
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Any special instructions for delivery (e.g., ring the bell, leave at door)"
                  rows={3}
                />
              </motion.div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card rounded-2xl p-6 sticky top-24"
              >
                <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
                
                {/* Items */}
                <div className="space-y-3 mb-4 pb-4 border-b border-border">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}x {item.name}
                      </span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* Promo Code */}
                <div className="flex gap-2 mb-4">
                  <Input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Promo code"
                    className="flex-1"
                  />
                  <Button variant="outline" onClick={handleApplyPromo}>
                    Apply
                  </Button>
                </div>

                {/* Bill Details */}
                <div className="space-y-2 text-sm mb-6">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{getSubtotal()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST (5%)</span>
                    <span>₹{getTax()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery Fee</span>
                    <span className={getDeliveryFee() === 0 ? 'text-green-600' : ''}>
                      {getDeliveryFee() === 0 ? 'FREE' : `₹${getDeliveryFee()}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Platform Fee</span>
                    <span>₹{getPlatformFee()}</span>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Promo Discount</span>
                      <span>-₹{promoDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-lg pt-2 border-t border-border">
                    <span>Total</span>
                    <span>₹{getTotalPrice() - promoDiscount}</span>
                  </div>
                </div>

                {/* Estimated Time */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6 p-3 rounded-xl bg-muted/50">
                  <Clock className="w-4 h-4" />
                  <span>Estimated delivery: 30-40 minutes</span>
                </div>

                {/* Place Order Button */}
                <Button
                  variant="hero"
                  size="lg"
                  className="w-full"
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder || !selectedAddressId}
                >
                  {isPlacingOrder ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Pay ₹{getTotalPrice() - promoDiscount}
                    </>
                  )}
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CheckoutPage;
