/**
 * src/utils/api.ts
 * ─────────────────
 * Axios instance for all API calls to the FastAPI backend.
 * - Attaches JWT from localStorage on every request
 * - On 401, clears stored credentials and redirects to /login
 */

import axios from 'axios'

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor — attach JWT ──────────────────────────────────────
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('gabaa_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Response interceptor — handle 401 ────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('gabaa_token')
      localStorage.removeItem('gabaa_user')
      const path = window.location.pathname
      const isPublic =
        path === '/' ||
        path.startsWith('/products') ||
        path.startsWith('/shops') ||
        path.startsWith('/login') ||
        path.startsWith('/register')
      if (!isPublic) window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// ── Typed API modules ─────────────────────────────────────────────────────

export const authAPI = {
  register:      (data: object) => api.post('/auth/register', data),
  login:         (data: object) => api.post('/auth/login', data),
  me:            ()             => api.get('/auth/me'),
  updateProfile: (data: object) => api.put('/auth/me', data),
  uploadAvatar:  (file: File)   => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/auth/me/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

export const productsAPI = {
  list:        (params?: object)       => api.get('/products/', { params }),
  get:         (id: number | string)   => api.get(`/products/${id}`),
  categories:  ()                      => api.get('/products/categories'),
  myProducts:  ()                      => api.get('/products/my/products'),
  create:      (data: object)          => api.post('/products/', data),
  update:      (id: number | string, data: object) => api.put(`/products/${id}`, data),
  delete:      (id: number | string)   => api.delete(`/products/${id}`),
  uploadImage: (id: number | string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/products/${id}/images`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  deleteImage: (productId: number | string, imageId: number | string) =>
    api.delete(`/products/${productId}/images/${imageId}`),
}

export const cartAPI = {
  get:    ()                   => api.get('/orders/cart'),
  add:    (data: object)       => api.post('/orders/cart/items', data),
  remove: (itemId: number | string) => api.delete(`/orders/cart/items/${itemId}`),
}

export const ordersAPI = {
  checkout:          (data: object)              => api.post('/orders/checkout', data),
  myOrders:          ()                          => api.get('/orders/my'),
  getOrder:          (reference: string)         => api.get(`/orders/my/${reference}`),
  sellerOrders:      ()                          => api.get('/orders/seller'),
  updateOrderStatus: (id: number | string, data: object) =>
    api.put(`/orders/seller/${id}/status`, data),
}

export const sellersAPI = {
  register:   (data: object)   => api.post('/sellers/register', data),
  myProfile:  ()               => api.get('/sellers/me'),
  updateShop: (data: object)   => api.put('/sellers/me/shop', data),
  publicShop: (slug: string)   => api.get(`/sellers/shops/${slug}`),
  shopTypes:  ()               => api.get('/sellers/shop-types'),
  byType:     (shopType: string) => api.get(`/sellers/by-type/${shopType}`),
  allShops:   ()               => api.get('/sellers/public/all'),
}

export const reviewsAPI = {
  getProductReviews: (productId: number | string) =>
    api.get(`/reviews/products/${productId}`),
  canReview: (productId: number | string) =>
    api.get(`/reviews/products/${productId}/can-review`),
  submitReview: (productId: number | string, data: object) =>
    api.post(`/reviews/products/${productId}`, data),
  deleteReview: (reviewId: number | string) =>
    api.delete(`/reviews/${reviewId}`),
}

export const adminAPI = {
  sellers:        (params?: object) => api.get('/sellers/admin/all', { params }),
  reviewSeller:   (id: number | string, data: object) =>
    api.put(`/sellers/admin/${id}/review`, data),
  users:          ()               => api.get('/auth/admin/users'),
  orders:         ()               => api.get('/orders/admin/all'),
  categories:     ()               => api.get('/products/categories'),
  addCategory:    (data: object)   => api.post('/products/categories', data),
  deleteCategory: (id: number | string) => api.delete(`/products/categories/${id}`),
  products:       (params?: object) => api.get('/products/', { params }),
}
