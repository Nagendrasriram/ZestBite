import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { User, MapPin, Package, Heart, Settings, LogOut, Edit, Loader2, Save, X, Crown, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';

interface Profile {
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
}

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

const ProfilePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, signOut } = useAuthStore();
  const [profile, setProfile] = useState<Profile>({ full_name: null, phone: null, avatar_url: null });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Profile>({ full_name: null, phone: null, avatar_url: null });
  const [subscription, setSubscription] = useState<{ subscribed: boolean; subscription_end: string | null }>({ subscribed: false, subscription_end: null });
  const [isLoadingSubscription, setIsLoadingSubscription] = useState(true);
  const [isSubscribing, setIsSubscribing] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth', { replace: true });
      return;
    }

    fetchProfile();
    fetchAddresses();
    checkSubscription();

    // Check for subscription success/cancelled from URL params
    const subscriptionParam = searchParams.get('subscription');
    if (subscriptionParam === 'success') {
      toast.success('Welcome to ZestBites Premium! Enjoy your benefits.');
      checkSubscription();
    } else if (subscriptionParam === 'cancelled') {
      toast.info('Subscription cancelled');
    }
  }, [user, navigate, searchParams]);

  const fetchProfile = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, phone, avatar_url')
      .eq('user_id', user!.id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching profile:', error);
    } else if (data) {
      setProfile(data);
      setEditedProfile(data);
    }
    setIsLoading(false);
  };

  const checkSubscription = async () => {
    setIsLoadingSubscription(true);
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription');
      if (error) {
        console.error('Error checking subscription:', error);
      } else if (data) {
        setSubscription({
          subscribed: data.subscribed,
          subscription_end: data.subscription_end,
        });
      }
    } catch (err) {
      console.error('Error checking subscription:', err);
    } finally {
      setIsLoadingSubscription(false);
    }
  };

  const handleSubscribe = async () => {
    setIsSubscribing(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-subscription');
      if (error || !data?.url) {
        throw new Error(error?.message || 'Failed to create subscription');
      }
      window.location.href = data.url;
    } catch (err) {
      console.error('Error creating subscription:', err);
      toast.error('Failed to start subscription. Please try again.');
      setIsSubscribing(false);
    }
  };

  const handleManageSubscription = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');
      if (error || !data?.url) {
        throw new Error(error?.message || 'Failed to open subscription portal');
      }
      window.location.href = data.url;
    } catch (err) {
      console.error('Error opening portal:', err);
      toast.error('Failed to open subscription management. Please try again.');
    }
  };

  const fetchAddresses = async () => {
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user!.id)
      .order('is_default', { ascending: false });

    if (error) {
      console.error('Error fetching addresses:', error);
    } else {
      setAddresses(data || []);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: editedProfile.full_name,
        phone: editedProfile.phone,
      })
      .eq('user_id', user!.id);

    if (error) {
      toast.error('Failed to update profile');
    } else {
      setProfile(editedProfile);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    }
    setIsSaving(false);
  };

  const handleSetDefaultAddress = async (addressId: string) => {
    // First, unset all defaults
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', user!.id);

    // Then set the new default
    const { error } = await supabase
      .from('addresses')
      .update({ is_default: true })
      .eq('id', addressId);

    if (error) {
      toast.error('Failed to update default address');
    } else {
      fetchAddresses();
      toast.success('Default address updated');
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', addressId);

    if (error) {
      toast.error('Failed to delete address');
    } else {
      setAddresses(addresses.filter(a => a.id !== addressId));
      toast.success('Address deleted');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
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
      
      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-6 mb-8"
          >
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center relative">
                <User className="w-10 h-10 text-primary" />
                {subscription.subscribed && (
                  <div className="absolute -top-1 -right-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full p-1">
                    <Crown className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl font-bold">
                    {profile.full_name || 'Your Profile'}
                  </h1>
                  {subscription.subscribed && (
                    <span className="text-xs px-2 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium">
                      Premium
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground">{user?.email}</p>
                {profile.phone && (
                  <p className="text-sm text-muted-foreground">{profile.phone}</p>
                )}
              </div>
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </motion.div>

          {/* Tabs */}
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile" className="gap-2">
                <User className="w-4 h-4" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="membership" className="gap-2">
                <Crown className="w-4 h-4" />
                Membership
              </TabsTrigger>
              <TabsTrigger value="addresses" className="gap-2">
                <MapPin className="w-4 h-4" />
                Addresses
              </TabsTrigger>
              <TabsTrigger value="settings" className="gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-lg">Personal Information</h2>
                  {!isEditing ? (
                    <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSaveProfile} disabled={isSaving}>
                        {isSaving ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Save
                          </>
                        )}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => {
                        setIsEditing(false);
                        setEditedProfile(profile);
                      }}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Full Name</Label>
                    {isEditing ? (
                      <Input
                        value={editedProfile.full_name || ''}
                        onChange={(e) => setEditedProfile({ ...editedProfile, full_name: e.target.value })}
                        placeholder="Enter your full name"
                      />
                    ) : (
                      <p className="mt-1">{profile.full_name || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <Label>Email</Label>
                    <p className="mt-1">{user?.email}</p>
                  </div>
                  <div>
                    <Label>Phone</Label>
                    {isEditing ? (
                      <Input
                        value={editedProfile.phone || ''}
                        onChange={(e) => setEditedProfile({ ...editedProfile, phone: e.target.value })}
                        placeholder="Enter your phone number"
                      />
                    ) : (
                      <p className="mt-1">{profile.phone || 'Not set'}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            </TabsContent>

            {/* Membership Tab */}
            <TabsContent value="membership">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6"
              >
                <h2 className="font-semibold text-lg mb-6">ZestBites Premium Membership</h2>
                
                {isLoadingSubscription ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : subscription.subscribed ? (
                  <div className="space-y-6">
                    <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500">
                          <Crown className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">Premium Member</h3>
                          <p className="text-sm text-muted-foreground">
                            {subscription.subscription_end && 
                              `Renews on ${new Date(subscription.subscription_end).toLocaleDateString()}`
                            }
                          </p>
                        </div>
                      </div>
                      <ul className="space-y-2 mb-6">
                        <li className="flex items-center gap-2 text-sm">
                          <span className="text-green-500">✓</span> Free delivery on all orders
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                          <span className="text-green-500">✓</span> Exclusive discounts up to 20%
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                          <span className="text-green-500">✓</span> Priority customer support
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                          <span className="text-green-500">✓</span> Early access to new restaurants
                        </li>
                      </ul>
                      <Button variant="outline" onClick={handleManageSubscription}>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Manage Subscription
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="p-6 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-full bg-primary/10">
                          <Crown className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">Upgrade to Premium</h3>
                          <p className="text-2xl font-bold text-primary">₹499<span className="text-sm font-normal text-muted-foreground">/month</span></p>
                        </div>
                      </div>
                      <ul className="space-y-2 mb-6">
                        <li className="flex items-center gap-2 text-sm">
                          <span className="text-primary">✓</span> Free delivery on all orders
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                          <span className="text-primary">✓</span> Exclusive discounts up to 20%
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                          <span className="text-primary">✓</span> Priority customer support
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                          <span className="text-primary">✓</span> Early access to new restaurants
                        </li>
                      </ul>
                      <Button 
                        variant="hero" 
                        className="w-full"
                        onClick={handleSubscribe}
                        disabled={isSubscribing}
                      >
                        {isSubscribing ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            <Crown className="w-5 h-5 mr-2" />
                            Subscribe Now
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </motion.div>
            </TabsContent>

            {/* Addresses Tab */}
            <TabsContent value="addresses">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-lg">Saved Addresses</h2>
                  <Button variant="outline" size="sm" onClick={() => navigate('/checkout')}>
                    Add New
                  </Button>
                </div>

                {addresses.length === 0 ? (
                  <div className="text-center py-8">
                    <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No saved addresses</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        className="flex items-start justify-between p-4 rounded-xl bg-muted/50"
                      >
                        <div>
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
                        <div className="flex gap-2">
                          {!address.is_default && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSetDefaultAddress(address.id)}
                            >
                              Set Default
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive"
                            onClick={() => handleDeleteAddress(address.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6"
              >
                <h2 className="font-semibold text-lg mb-6">Account Settings</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-muted-foreground">
                        Receive order updates and promotions
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      Manage
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                    <div>
                      <p className="font-medium">Delete Account</p>
                      <p className="text-sm text-muted-foreground">
                        Permanently delete your account and data
                      </p>
                    </div>
                    <Button variant="outline" size="sm" className="text-destructive">
                      Delete
                    </Button>
                  </div>
                </div>
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <CartDrawer />
    </div>
  );
};

export default ProfilePage;
