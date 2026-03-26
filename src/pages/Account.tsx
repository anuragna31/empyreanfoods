import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { User, Package, Heart, Settings, Trash2, Eye, EyeOff } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import api from '@/lib/api';

interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

interface Order {
  id: string;
  total_amount: number;
  status: string;
  created_at: string;
  delivery_method?: string;
  shipping_address?: {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
    address_line_1?: string;
    address_line_2?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
  order_items: {
    id: string;
    quantity: number;
    price: number;
    product: {
      name: string;
      image_url: string;
    };
  }[];
}

interface WishlistItem {
  id: string;
  product: {
    id: string;
    name: string;
    price: number;
    image_url: string;
    in_stock: boolean;
  };
}

const Account = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';

  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Australia'
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetchAccountData();
  }, [user, navigate]);

  const fetchAccountData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const [profileRes, ordersRes, wishlistRes] = await Promise.allSettled([
        api.getProfile(),
        api.getOrders(),
        api.getWishlist()
      ]);

      if (profileRes.status === 'fulfilled' && profileRes.value) {
        const profileData = profileRes.value;
        setProfile(profileData);
        setProfileForm({
          firstName: profileData.first_name || '',
          lastName: profileData.last_name || '',
          email: profileData.email || user.email || '',
          phone: profileData.phone || '',
          addressLine1: profileData.address_line_1 || '',
          addressLine2: profileData.address_line_2 || '',
          city: profileData.city || '',
          state: profileData.state || '',
          postalCode: profileData.postal_code || '',
          country: profileData.country || 'Australia'
        });
      } else {
        setProfileForm(prev => ({ ...prev, email: user.email || '' }));
      }

      if (ordersRes.status === 'fulfilled') {
        const orderList = ordersRes.value?.orders || [];
        const normalizedOrders = orderList.map((order: any) => ({
          id: String(order.id),
          total_amount: Number(order.total_amount ?? 0),
          status: order.status,
          created_at: order.created_at,
          delivery_method: order.metadata || 'standard',
          shipping_address: order.shipping_address || order.shippingAddress || {
            first_name: order.first_name || '',
            last_name: order.last_name || '',
            email: order.email || '',
            phone: order.phone || '',
            address_line_1: order.address_line_1 || '',
            address_line_2: order.address_line_2 || '',
            city: order.city || '',
            state: order.state || '',
            postal_code: order.postal_code || '',
            country: order.country || ''
          },
          order_items: (order.order_items || order.orderItems || []).map((item: any) => ({
            id: item.id,
            quantity: item.quantity,
            price: Number(item.price ?? item.unit_price ?? 0),
            product: {
              name: item.product?.name || 'Product',
              image_url: item.product?.image || item.product?.image_url || '/placeholder.svg'
            }
          }))
        }));
        setOrders(normalizedOrders);
      } else {
        setOrders([]);
      }

      if (wishlistRes.status === 'fulfilled') {
        const wishlistData = wishlistRes.value?.wishlist || [];
        const normalizedWishlist = wishlistData.map((item: any) => ({
          id: String(item.id),
          product: {
            id: String(item.product?.id ?? ''),
            name: item.product?.name || 'Product',
            price: Number(item.product?.price ?? 0),
            image_url: item.product?.image || item.product?.image_url || '/placeholder.svg',
            in_stock: Boolean(item.product?.in_stock ?? true),
          }
        }));
        setWishlistItems(normalizedWishlist);
      } else {
        setWishlistItems([]);
      }
    } catch (error) {
      console.error('Error fetching account data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async () => {
    if (!user) return;

    setUpdating(true);
    try {
      await api.updateProfile({
        first_name: profileForm.firstName,
        last_name: profileForm.lastName,
        email: profileForm.email,
        phone: profileForm.phone,
        address_line_1: profileForm.addressLine1,
        address_line_2: profileForm.addressLine2,
        city: profileForm.city,
        state: profileForm.state,
        postal_code: profileForm.postalCode,
        country: profileForm.country
      });

      await fetchAccountData();
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully."
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUpdating(false);
    }
  };

  const removeFromWishlist = async (productId: string) => {
    if (!user) return;

    try {
      await api.removeFromWishlist(productId);

      setWishlistItems(prev => prev.filter(item => item.product.id !== productId));
      toast({
        title: "Removed from wishlist",
        description: "Item has been removed from your wishlist"
      });
    } catch (error) {
      console.error('Error removing from wishlist:', error);
    }
  };

  const updatePassword = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast({
        title: "Error",
        description: "Please fill in all password fields.",
        variant: "destructive"
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({
        title: "Error",
        description: "New passwords do not match.",
        variant: "destructive"
      });
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      toast({
        title: "Error",
        description: "Password must be at least 8 characters long.",
        variant: "destructive"
      });
      return;
    }

    setUpdatingPassword(true);
    try {
      await api.resetPassword({
        old_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword,
        confirm_password: passwordForm.confirmPassword,
      });

      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      toast({
        title: "Password updated",
        description: "Your password has been updated successfully."
      });
    } catch (error: any) {
      console.error('Error updating password:', error);
      toast({
        title: "Error",
        description: error?.data?.error || error?.message || "Failed to update password. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const deleteAccount = async () => {
    if (!user) return;

    setDeletingAccount(true);
    try {
      await api.deleteAccount();
      await signOut();
      navigate('/');

      toast({
        title: "Account deleted",
        description: "Your account and associated data have been removed."
      });
    } catch (error) {
      console.error('Error deleting account:', error);
      toast({
        title: "Error",
        description: "Failed to delete account. Please try again or contact support.",
        variant: "destructive"
      });
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading account...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Account</h1>
          <Button variant="outline" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={(value) => navigate(`/account?tab=${value}`)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Wishlist
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={profileForm.firstName}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, firstName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={profileForm.lastName}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, lastName: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="address1">Address Line 1</Label>
                  <Input
                    id="address1"
                    value={profileForm.addressLine1}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, addressLine1: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="address2">Address Line 2</Label>
                  <Input
                    id="address2"
                    value={profileForm.addressLine2}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, addressLine2: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, city: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={profileForm.state}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, state: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="postal">Postal Code</Label>
                    <Input
                      id="postal"
                      value={profileForm.postalCode}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, postalCode: e.target.value }))}
                    />
                  </div>
                </div>

                <Button onClick={updateProfile} disabled={updating}>
                  {updating ? 'Updating...' : 'Update Profile'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            {orders.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
                  <p className="text-muted-foreground mb-4">You haven't placed any orders yet.</p>
                  <Button onClick={() => navigate('/shop')}>Start Shopping</Button>
                </CardContent>
              </Card>
            ) : (
              orders.map((order) => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <CardTitle className="text-lg">Order #{order.id.slice(0, 8)}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                      <Badge variant={order.status === 'pending' ? 'secondary' : order.status === 'completed' ? 'default' : 'outline'}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Order Items */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-md">Order Items</h4>
                      {order.order_items.map((item) => (
                        <div key={item.id} className="flex items-center space-x-4 pb-4 border-b last:border-b-0 last:pb-0">
                          <img
                            src={item.product.image_url}
                            alt={item.product.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <p className="font-medium">{item.product.name}</p>
                            <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                            <p className="text-sm font-medium">${Number(item.price).toFixed(2)} each</p>
                          </div>
                          <p className="font-semibold whitespace-nowrap">${(Number(item.price) * item.quantity).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>

                    {/* Shipping Address */}
                    {order.shipping_address && (
                      <div className="space-y-2 pt-4 border-t">
                        <h4 className="font-semibold text-md">Shipping Address</h4>
                        <div className="text-sm space-y-1">
                          <p>
                            <span className="font-medium">Name:</span> {order.shipping_address.first_name} {order.shipping_address.last_name}
                          </p>
                          <p>
                            <span className="font-medium">Email:</span> {order.shipping_address.email}
                          </p>
                          <p>
                            <span className="font-medium">Phone:</span> {order.shipping_address.phone}
                          </p>
                          <p>
                            <span className="font-medium">Address:</span> {order.shipping_address.address_line_1}
                            {order.shipping_address.address_line_2 && <>, {order.shipping_address.address_line_2}</>}
                          </p>
                          <p>
                            <span className="font-medium">City:</span> {order.shipping_address.city}
                          </p>
                          <p>
                            <span className="font-medium">State:</span> {order.shipping_address.state}
                          </p>
                          <p>
                            <span className="font-medium">Postal Code:</span> {order.shipping_address.postal_code}
                          </p>
                          <p>
                            <span className="font-medium">Country:</span> {order.shipping_address.country}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Delivery Method */}
                    {order.delivery_method && (
                      <div className="space-y-2 pt-4 border-t">
                        <h4 className="font-semibold text-md">Delivery Method</h4>
                        <p className="text-sm capitalize">
                          {order.delivery_method === 'delivery' ? 'Home/Shop Delivery' :
                            order.delivery_method === 'pickup' ? 'Store Pickup' :
                              order.delivery_method}
                        </p>
                      </div>
                    )}

                    {/* Order Total */}
                    <div className="pt-4 border-t bg-muted/50 p-4 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">Order Total:</span>
                        <span className="text-2xl font-bold text-primary">${Number(order.total_amount).toFixed(2)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="wishlist" className="space-y-6">
            {wishlistItems.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Your wishlist is empty</h3>
                  <p className="text-muted-foreground mb-4">Add items to your wishlist to save them for later.</p>
                  <Button onClick={() => navigate('/shop')}>Browse Products</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlistItems.map((item) => (
                  <Card key={item.id} className="group">
                    <div className="relative">
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-full h-48 object-cover rounded-t-lg"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeFromWishlist(item.product.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2">{item.product.name}</h3>
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold">${item.product.price}</span>
                        <Button
                          size="sm"
                          onClick={() => navigate(`/product/${item.product.id}`)}
                          disabled={!item.product.in_stock}
                        >
                          {item.product.in_stock ? 'View' : 'Out of Stock'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                      placeholder="Enter current password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                      placeholder="Enter new password (min. 8 characters)"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Confirm new password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Button onClick={updatePassword} disabled={updatingPassword}>
                  {updatingPassword ? 'Updating...' : 'Update Password'}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Danger Zone</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2 text-destructive">Delete Account</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" disabled={deletingAccount}>
                        {deletingAccount ? 'Deleting...' : 'Delete Account'}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete your account
                          and remove all your data from our servers including orders, wishlist, and profile information.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={deleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Delete Account
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Account;