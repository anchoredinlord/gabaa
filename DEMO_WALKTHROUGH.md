# Gabaa Marketplace — Full Demo Walkthrough

This guide walks you through the complete user journey for all three roles: **Admin**, **Customer (Chala)**, and **Seller (Boka)**.

---

## 🔐 Login Credentials

| Role | Email | Password | Purpose |
|---|---|---|---|
| **Admin** | damozemotumaguyasa@gmail.com | `admin1234` | Approve sellers, manage categories |
| **Customer** | chala@example.com | `chala1234` | Browse and buy products |
| **Seller** | boka@example.com | `boka1234` | Sell products (shop already approved) |

---

## 🏪 Part 1 — Seller Journey (Boka)

Boka owns "Boka's Traditional Clothing" and wants to sell Ethiopian traditional clothing online.

### Step 1: Login as Boka
1. Go to **https://gabaa.vercel.app**
2. Click **Login**
3. Enter:
   - Email: `boka@example.com`
   - Password: `boka1234`
4. Click **Login**

You're now logged in as a seller. Your shop is already approved and ready to sell.

---

### Step 2: Add Your First Product
1. Navigate to **Seller Dashboard** (or **My Products**)
2. Click **Add New Product**
3. Fill in the product details:

   **Example Product 1 — Habesha Kemis**
   ```
   Product Name:     Habesha Kemis - White with Gold Embroidery
   Description:      Traditional Ethiopian dress (kemis) for special occasions. 
                     Hand-woven cotton with beautiful gold shimena embroidery. 
                     Perfect for weddings and holidays.
   Price:            3500 (Ethiopian Birr)
   Stock:            10
   Category:         Traditional Clothing
   Available Sizes:  S, M, L, XL
   Available Colors: White, Cream
   ```

4. Click **Create Product**

The product is created but status is **"draft"** — it's not visible to customers yet.

---

### Step 3: Upload Product Images
1. Find the product you just created in your product list
2. Click **Upload Images** (or **Add Photos**)
3. Select 1-5 images of the Habesha Kemis
   - If you don't have real images, use placeholder images or skip for now
4. The first image becomes the **cover photo**
5. Images are uploaded to **Cloudinary** (not stored locally)

---

### Step 4: Publish the Product
1. Find the product in your list
2. Click **Edit**
3. Change **Status** from `draft` to `active`
4. Click **Save**

The product is now **live** — customers can see and buy it!

---

### Step 5: Add More Products (Repeat for 2-3 items)

**Example Product 2 — Netela**
```
Product Name:     Ethiopian Netela - White Cotton Shawl
Description:      Traditional Ethiopian shawl (netela) made from pure cotton. 
                  Lightweight and perfect for church or formal events.
Price:            800
Stock:            25
Category:         Traditional Clothing
Available Sizes:  One Size
Available Colors: White, Beige
Status:           Active (make it live immediately)
```

**Example Product 3 — Men's Shirt**
```
Product Name:     Ethiopian Men's Traditional Shirt (Kuta)
Description:      Handmade traditional Ethiopian shirt with embroidered collar.
Price:            1200
Stock:            15
Category:         Traditional Clothing
Available Sizes:  M, L, XL, XXL
Available Colors: White, Cream, Light Blue
Status:           Active
```

---

## 🛒 Part 2 — Customer Journey (Chala)

Chala wants to buy traditional clothing for an upcoming wedding.

### Step 1: Browse Products as a Guest
1. Open a **new browser** or **incognito window**
2. Go to **https://gabaa.vercel.app**
3. You can see the products Boka listed (no login needed to browse)

---

### Step 2: Register as a Customer
1. Click **Register** (or **Sign Up**)
2. Fill in:
   ```
   Full Name:  Chala Bekele
   Email:      chala@example.com
   Password:   chala1234
   Phone:      +251922345678
   ```
3. Click **Register**
4. You're automatically logged in

---

### Step 3: Add Products to Cart
1. Browse the products
2. Click on **"Habesha Kemis - White with Gold Embroidery"**
3. Select:
   - Size: M
   - Color: White
4. Click **Add to Cart**
5. Click **Continue Shopping** (or go back to browse more)
6. Add the **Netela** to your cart as well

---

### Step 4: View Cart and Checkout
1. Click the **Cart** icon (top right)
2. Review your items:
   - Habesha Kemis: 3,500 ETB
   - Netela: 800 ETB
   - **Total: 4,300 ETB**
3. Click **Proceed to Checkout**

---

### Step 5: Place Order
1. Fill in delivery details:
   ```
   Delivery Address:  Bole, Addis Ababa, Ethiopia
   Phone:             +251922345678
   Delivery Method:   Home Delivery (or Pickup from Shop)
   Payment Method:    Cash on Delivery
   ```
2. Click **Place Order**

You'll see:
- **Order Confirmation** with an order reference number (e.g., `ORD-ABC123`)
- **Order Status**: Pending

---

### Step 6: Track Your Order
1. Go to **My Orders** (in your profile menu)
2. Click on the order you just placed
3. You'll see the order timeline:
   ```
   ✅ Pending      → waiting for seller to confirm
   ⏳ Confirmed    → seller confirmed it's available
   ⏳ Preparing    → seller is packing it
   ⏳ Ready        → ready for pickup/delivery
   ⏳ Completed    → order received by customer
   ```

---

## 👨‍💼 Part 3 — Seller Order Management (Boka)

Boka receives Chala's order and needs to fulfill it.

### Step 1: View Incoming Orders
1. Login as **Boka** (boka@example.com / boka1234)
2. Go to **Seller Dashboard** → **Orders**
3. You'll see **Chala's order** listed:
   ```
   Order #ORD-ABC123
   Customer: Chala Bekele
   Items: 2 products (Habesha Kemis, Netela)
   Total: 4,300 ETB
   Status: Pending
   ```

---

### Step 2: Confirm the Order
1. Click on the order
2. Check if the items are in stock
3. Click **Confirm Order**
4. Optionally add a message:
   ```
   "Thank you for your order! We will prepare it today."
   ```
5. Click **Update Status** → **Confirmed**

Chala receives a notification (if implemented) that the order is confirmed.

---

### Step 3: Update Order Progress
1. After packing the items, update status to **Preparing**
2. Add message: `"Your order is being packed."`
3. When ready for delivery, update to **Ready**
4. Add message: `"Your order is ready for pickup at our shop in Merkato!"`

---

### Step 4: Mark as Completed
1. After Chala picks up the order (or delivery is done), update to **Completed**
2. Add message: `"Thank you for shopping with us!"`

---

## ⭐ Part 4 — Customer Review (Chala)

After receiving the order, Chala can leave a review.

### Step 1: Leave a Review
1. Login as **Chala**
2. Go to **My Orders** → Click on the completed order
3. Click **Leave Review** next to the Habesha Kemis
4. Fill in:
   ```
   Rating:     5 stars ⭐⭐⭐⭐⭐
   Comment:    "Beautiful kemis! The embroidery is stunning and the fabric 
                is high quality. Perfect for my sister's wedding. Fast delivery 
                from Boka's shop. Highly recommend!"
   ```
5. Click **Submit Review**

---

### Step 2: Review Appears on Product Page
1. Logout or open an incognito window
2. Go to the **Habesha Kemis** product page
3. Scroll down — you'll see **Chala's 5-star review**
4. Only **verified buyers** (customers who purchased and received the product) can review

---

## 👑 Part 5 — Admin Role (You)

As admin, you approve sellers, manage categories, and monitor the platform.

### Step 1: View All Sellers
1. Login as **Admin** (damozemotumaguyasa@gmail.com / admin1234)
2. Go to **Admin Dashboard** → **Sellers**
3. You'll see:
   - Boka's shop (Status: Approved)
   - If a new seller registers, they appear here as "Pending"

---

### Step 2: Approve/Reject New Sellers
1. When a new seller registers, they appear with **Status: Pending**
2. Click **Review**
3. Options:
   - **Approve** → seller can start selling
   - **Reject** → seller cannot sell (add a reason in admin note)
   - **Suspend** → temporarily disable an approved seller

---

### Step 3: Manage Categories
1. Go to **Admin Dashboard** → **Categories**
2. Current categories:
   - Traditional Clothing
   - Shoes
   - Electronics
   - Books
   - Home & Kitchen
3. Click **Add Category** to create new ones (e.g., "Sports & Fitness")
4. Click **Delete** to remove unused categories

---

### Step 4: Monitor Orders (Optional Future Feature)
Admins could see all orders across all sellers for dispute resolution and analytics. This feature can be added later.

---

## 🎯 Key Takeaways from This Demo

| Feature | Status | Notes |
|---|---|---|
| **User Registration** | ✅ Works | Email + password, role-based (customer/seller/admin) |
| **JWT Authentication** | ✅ Works | Tokens stored in localStorage, auto-expires |
| **Product Management** | ✅ Works | CRUD operations, draft/active status |
| **Image Upload** | ✅ Works | Stored on Cloudinary (survives deploys) |
| **Shopping Cart** | ✅ Works | Add/remove items, persists per user |
| **Checkout & Orders** | ✅ Works | Multi-step order flow with status tracking |
| **Seller Order Dashboard** | ✅ Works | Sellers see only their own orders |
| **Order Status Updates** | ✅ Works | 5-stage progress (Pending → Completed) |
| **Reviews** | ✅ Works | Only verified buyers can review |
| **Admin Approval** | ✅ Works | Approve/reject/suspend sellers |
| **Categories** | ✅ Works | Filter products by category |
| **Search & Filters** | ✅ Works | Search by name, filter by price/category |

---

## 📌 Next Steps (Optional Enhancements)

1. **Email Notifications** — send emails on order updates
2. **SMS Notifications** — notify via SMS (Twilio or Africa's Talking)
3. **Payment Integration** — Telebirr, Chapa, or Stripe
4. **Delivery Tracking** — integrate with delivery services
5. **Seller Analytics** — revenue charts, top products
6. **Customer Wishlist** — save products for later
7. **Shop Ratings** — rate entire shops (not just products)
8. **Bulk Product Upload** — CSV import for sellers with many items

---

## 🚀 Live URLs

- **Frontend**: https://gabaa.vercel.app
- **Backend API**: https://zenbil-backend.onrender.com
- **API Docs**: https://zenbil-backend.onrender.com/api/docs (if DEBUG=True)

---

**Happy testing!** 🎉
