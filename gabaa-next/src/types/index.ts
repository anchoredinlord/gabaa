export interface User {
  id: number
  email: string
  full_name: string
  phone?: string
  role: 'customer' | 'seller' | 'admin'
  is_active: boolean
  avatar_url?: string
  username?: string
  created_at: string
}

export interface Category {
  id: number
  name: string
  description?: string
}

export interface ProductImage {
  id: number
  image_url: string
}

export interface Product {
  id: number
  shop_id: number
  category_id?: number
  name: string
  description?: string
  price_cents: number
  price: number
  stock_quantity: number
  status: string
  available_colors?: string
  available_sizes?: string
  images: ProductImage[]
  avg_rating?: number
  review_count?: number
  created_at: string
}

export interface ProductListOut {
  total: number
  page: number
  page_size: number
  products: Product[]
}

export interface Shop {
  id: number
  name: string
  slug: string
  description?: string
  location?: string
  phone?: string
  logo_url?: string
  shop_type?: string
  avg_rating: number
  review_count: number
  is_active: boolean
}

export interface ShopPreview extends Shop {
  preview_images: string[]
  total_products: number
  is_new: boolean
}

export interface SellerProfile {
  id: number
  user_id: number
  status: 'pending' | 'approved' | 'rejected' | 'suspended'
  admin_note?: string
  reviewed_at?: string
  created_at: string
  shop: Shop
}

export interface CartItem {
  id: number
  product_id: number
  product_name: string
  product_price: number
  quantity: number
  subtotal: number
}

export interface Cart {
  id: number
  items: CartItem[]
  total: number
  item_count: number
}

export interface OrderItem {
  id: number
  product_id: number
  product_name: string
  quantity: number
  unit_price: number
  subtotal: number
}

export interface SellerOrder {
  id: number
  shop_id: number
  shop_name?: string
  status: string
  fulfillment_method: string
  subtotal_cents: number
  subtotal: number
  seller_note?: string
  items: OrderItem[]
  created_at: string
}

export interface Order {
  id: number
  reference: string
  status: string
  payment_status: string
  total_cents: number
  total: number
  customer_name: string
  customer_email?: string
  customer_phone?: string
  delivery_address?: string
  customer_note?: string
  seller_orders: SellerOrder[]
  created_at: string
}

export interface ReviewOut {
  id: number
  product_id: number
  customer_id: number
  customer_name: string
  rating: number
  comment?: string
  created_at: string
}

export interface ProductRatingSummary {
  average_rating: number
  total_reviews: number
  star_counts: Record<string, number>
  reviews: ReviewOut[]
}

export interface ShopType {
  value: string
  label: string
  icon: string
}
