export interface Category {
  id: string;
  name: string;
  icon: string;
  image: string;
  description: string;
}

export interface Restaurant {
  id: string;
  name: string;
  image: string;
  rating: number;
  reviewCount: number;
  cuisines: string[];
  deliveryTime: string;
  deliveryFee: number;
  minOrder: number;
  isPromoted: boolean;
  discount?: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isVeg: boolean;
  isBestseller: boolean;
  rating: number;
}

export const categories: Category[] = [
  {
    id: 'pizza',
    name: 'Pizza',
    icon: '🍕',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop',
    description: 'Cheesy delights',
  },
  {
    id: 'burgers',
    name: 'Burgers',
    icon: '🍔',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
    description: 'Juicy & stacked',
  },
  {
    id: 'sushi',
    name: 'Sushi',
    icon: '🍣',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop',
    description: 'Fresh & authentic',
  },
  {
    id: 'indian',
    name: 'Indian',
    icon: '🍛',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop',
    description: 'Spicy flavors',
  },
  {
    id: 'chinese',
    name: 'Chinese',
    icon: '🥡',
    image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop',
    description: 'Wok-tossed',
  },
  {
    id: 'desserts',
    name: 'Desserts',
    icon: '🍰',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&h=300&fit=crop',
    description: 'Sweet treats',
  },
  {
    id: 'healthy',
    name: 'Healthy',
    icon: '🥗',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
    description: 'Fresh & light',
  },
  {
    id: 'biryani',
    name: 'Biryani',
    icon: '🍚',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop',
    description: 'Aromatic rice',
  },
];

export const restaurants: Restaurant[] = [
  {
    id: 'r1',
    name: 'The Gourmet Kitchen',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop',
    rating: 4.8,
    reviewCount: 2340,
    cuisines: ['Italian', 'Continental', 'Pizza'],
    deliveryTime: '25-35 min',
    deliveryFee: 0,
    minOrder: 199,
    isPromoted: true,
    discount: '50% OFF up to ₹100',
  },
  {
    id: 'r2',
    name: 'Spice Symphony',
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&h=400&fit=crop',
    rating: 4.5,
    reviewCount: 1890,
    cuisines: ['Indian', 'Biryani', 'North Indian'],
    deliveryTime: '30-40 min',
    deliveryFee: 25,
    minOrder: 149,
    isPromoted: false,
    discount: '30% OFF up to ₹75',
  },
  {
    id: 'r3',
    name: 'Burger Barn',
    image: 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=600&h=400&fit=crop',
    rating: 4.6,
    reviewCount: 3120,
    cuisines: ['American', 'Burgers', 'Fast Food'],
    deliveryTime: '20-30 min',
    deliveryFee: 15,
    minOrder: 99,
    isPromoted: true,
  },
  {
    id: 'r4',
    name: 'Sakura Sushi',
    image: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=600&h=400&fit=crop',
    rating: 4.9,
    reviewCount: 1560,
    cuisines: ['Japanese', 'Sushi', 'Asian'],
    deliveryTime: '35-45 min',
    deliveryFee: 40,
    minOrder: 299,
    isPromoted: false,
    discount: '20% OFF on orders above ₹500',
  },
  {
    id: 'r5',
    name: 'Dragon Wok',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&h=400&fit=crop',
    rating: 4.4,
    reviewCount: 2780,
    cuisines: ['Chinese', 'Thai', 'Asian'],
    deliveryTime: '25-35 min',
    deliveryFee: 20,
    minOrder: 179,
    isPromoted: true,
    discount: 'Free delivery on orders above ₹399',
  },
  {
    id: 'r6',
    name: 'Sweet Bliss',
    image: 'https://images.unsplash.com/photo-1514066558159-fc8c737ef259?w=600&h=400&fit=crop',
    rating: 4.7,
    reviewCount: 980,
    cuisines: ['Desserts', 'Bakery', 'Ice Cream'],
    deliveryTime: '20-30 min',
    deliveryFee: 30,
    minOrder: 149,
    isPromoted: false,
  },
];

export const menuItems: MenuItem[] = [
  {
    id: 'm1',
    restaurantId: 'r1',
    restaurantName: 'The Gourmet Kitchen',
    name: 'Margherita Pizza',
    description: 'Classic delight with fresh mozzarella, tomatoes, and basil on our signature crust',
    price: 299,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400&h=300&fit=crop',
    category: 'Pizza',
    isVeg: true,
    isBestseller: true,
    rating: 4.8,
  },
  {
    id: 'm2',
    restaurantId: 'r1',
    restaurantName: 'The Gourmet Kitchen',
    name: 'Pepperoni Supreme',
    description: 'Loaded with premium pepperoni, mozzarella, and our secret spice blend',
    price: 449,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&h=300&fit=crop',
    category: 'Pizza',
    isVeg: false,
    isBestseller: true,
    rating: 4.9,
  },
  {
    id: 'm3',
    restaurantId: 'r3',
    restaurantName: 'Burger Barn',
    name: 'Classic Smash Burger',
    description: 'Double patty with cheddar, pickles, onions, and our signature sauce',
    price: 249,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
    category: 'Burgers',
    isVeg: false,
    isBestseller: true,
    rating: 4.7,
  },
  {
    id: 'm4',
    restaurantId: 'r2',
    restaurantName: 'Spice Symphony',
    name: 'Hyderabadi Dum Biryani',
    description: 'Aromatic basmati rice layered with tender meat and exotic spices',
    price: 349,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop',
    category: 'Biryani',
    isVeg: false,
    isBestseller: true,
    rating: 4.9,
  },
  {
    id: 'm5',
    restaurantId: 'r4',
    restaurantName: 'Sakura Sushi',
    name: 'Salmon Nigiri Set',
    description: 'Fresh Norwegian salmon over perfectly seasoned sushi rice',
    price: 599,
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop',
    category: 'Sushi',
    isVeg: false,
    isBestseller: true,
    rating: 4.9,
  },
  {
    id: 'm6',
    restaurantId: 'r5',
    restaurantName: 'Dragon Wok',
    name: 'Kung Pao Chicken',
    description: 'Wok-tossed chicken with peanuts, dried chilies, and Sichuan peppercorns',
    price: 329,
    image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop',
    category: 'Chinese',
    isVeg: false,
    isBestseller: false,
    rating: 4.5,
  },
  {
    id: 'm7',
    restaurantId: 'r6',
    restaurantName: 'Sweet Bliss',
    name: 'Belgian Chocolate Cake',
    description: 'Rich, moist chocolate cake with ganache frosting',
    price: 199,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop',
    category: 'Desserts',
    isVeg: true,
    isBestseller: true,
    rating: 4.8,
  },
  {
    id: 'm8',
    restaurantId: 'r2',
    restaurantName: 'Spice Symphony',
    name: 'Butter Chicken',
    description: 'Tender chicken in creamy tomato gravy with aromatic spices',
    price: 299,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop',
    category: 'Indian',
    isVeg: false,
    isBestseller: true,
    rating: 4.7,
  },
];
