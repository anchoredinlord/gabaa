"""
seed_gabaa.py
─────────────
Wipes all existing data (except admin accounts) and seeds the Gabaa
database with realistic Ethiopian marketplace test data.

Sellers:  Amenti, Boka, Tola, Chala, Mekdes, Girma
Buyers:   Hana, Lemi, Yusuf, Fatuma, Tesfaye
Admin:    admin@gabaa.et

Common password for ALL accounts: Gabaa@2024

Run from backend/ directory:
  python seed_gabaa.py
"""

import sys, os, re
from datetime import datetime, timezone

# ── Make sure we can import the app ──────────────────────────────────────────
sys.path.insert(0, os.path.dirname(__file__))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
import bcrypt as _bcrypt

from app.db.base import Base
from app.models.user import User, UserRole
from app.models.shop import SellerProfile, Shop, SellerStatus, ShopType
from app.models.product import Category, Product, ProductImage, ProductStatus
from app.models.order import Cart, CartItem, Order, OrderItem, SellerOrder
from app.models.review import Review

# ── DB connection ─────────────────────────────────────────────────────────────
DATABASE_URL = os.getenv("DATABASE_MIGRATION_URL") or os.getenv("DATABASE_URL")
engine  = create_engine(DATABASE_URL, echo=False)
Session = sessionmaker(bind=engine)
db      = Session()

COMMON_PASSWORD = "Gabaa@2024"

def hash_pw(p):
    return _bcrypt.hashpw(p.encode("utf-8"), _bcrypt.gensalt()).decode("utf-8")
def slug(name): return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
def now(): return datetime.now(timezone.utc)

print("=" * 60)
print("  Gabaa Database Seed Script")
print("=" * 60)

# ════════════════════════════════════════════════════════════════
# STEP 1 — WIPE existing data (preserve admin)
# ════════════════════════════════════════════════════════════════
print("\n[1/6] Wiping existing data...")

try:
    # Delete in dependency order
    db.query(Review).delete()
    db.query(CartItem).delete()
    db.query(Cart).delete()
    db.query(OrderItem).delete()
    db.query(SellerOrder).delete()
    db.query(Order).delete()
    db.query(ProductImage).delete()
    db.query(Product).delete()
    db.query(Shop).delete()
    db.query(SellerProfile).delete()
    # Delete all users except those with admin role
    db.query(User).filter(User.role != UserRole.admin).delete()
    db.commit()
    print("   ✓ All previous sellers, buyers, shops, products cleared")
except Exception as e:
    db.rollback()
    print(f"   ✗ Wipe failed: {e}")
    sys.exit(1)

# ════════════════════════════════════════════════════════════════
# STEP 2 — Ensure admin account exists
# ════════════════════════════════════════════════════════════════
print("\n[2/6] Ensuring admin account...")

admin = db.query(User).filter(User.email == "admin@gabaa.et").first()
if not admin:
    admin = User(
        email="admin@gabaa.et", username="admin",
        password_hash=hash_pw(COMMON_PASSWORD),
        full_name="Gabaa Admin", role=UserRole.admin, is_active=True,
        created_at=now(), updated_at=now(),
    )
    db.add(admin); db.commit(); db.refresh(admin)
    print(f"   ✓ Created admin@gabaa.et")
else:
    print(f"   ✓ Admin already exists (id={admin.id})")

# ════════════════════════════════════════════════════════════════
# STEP 3 — Create categories (keep existing, add missing)
# ════════════════════════════════════════════════════════════════
print("\n[3/6] Ensuring categories...")

CATS = [
    ("Traditional Clothing", "traditional-clothing", "Ethiopian traditional garments"),
    ("Shoes",                "shoes",                "All types of footwear"),
    ("Electronics",          "electronics",          "Phones, laptops and gadgets"),
    ("Books",                "books",                "Educational and leisure books"),
    ("Home & Kitchen",       "home-kitchen",         "Furniture and kitchen items"),
    ("Bags & Leather",       "bags-leather",         "Bags, belts and leather goods"),
    ("Jewellery",            "jewellery",            "Gold, silver and traditional jewellery"),
    ("Sports & Fitness",     "sports-fitness",       "Sportswear and gym equipment"),
    ("Men's Fashion",        "mens-fashion",         "Shirts, trousers and suits"),
    ("Baby's Fashion",       "babys-fashion",        "Clothes and accessories for babies"),
]

cat_map = {}   # name → Category object
for name, sl, desc in CATS:
    cat = db.query(Category).filter(Category.name == name).first()
    if not cat:
        cat = Category(name=name, slug=sl, description=desc, is_active=True, created_at=now())
        db.add(cat); db.flush()
    cat_map[name] = cat

db.commit()
print(f"   ✓ {len(cat_map)} categories ready")

# ════════════════════════════════════════════════════════════════
# STEP 4 — Create sellers + shops
# ════════════════════════════════════════════════════════════════
print("\n[4/6] Creating sellers and shops...")

SELLERS = [
    # (full_name, username, email, shop_name, shop_type, description, phone, top_store)
    ("Amenti Hassen",  "amenti",  "amenti@gabaa.et",
     "Amenti Traditional Wear", ShopType.clothing_fashion,
     "Authentic Ethiopian habesha kemis, netela and gabi handwoven in Gedo.",
     "0912345601", True),

    ("Boka Gemechu",   "boka",    "boka@gabaa.et",
     "Boka Leather House",      ShopType.shoes_footwear,
     "Premium hand-stitched leather shoes, sandals and belts from Gedo craftsmen.",
     "0912345602", True),

    ("Tola Beyene",    "tola",    "tola@gabaa.et",
     "Tola Electronics",        ShopType.electronics,
     "Samsung, Tecno and Itel phones, earphones and phone accessories.",
     "0912345603", False),

    ("Chala Wakjira",  "chala",   "chala@gabaa.et",
     "Chala Books & Supplies",  ShopType.books_education,
     "University textbooks, Afaan Oromo literature and school supplies.",
     "0912345604", False),

    ("Mekdes Alemu",   "mekdes",  "mekdes@gabaa.et",
     "Mekdes Home & Living",    ShopType.home_living,
     "Modern and traditional household items, kitchenware and decorations.",
     "0912345605", False),

    ("Girma Tadesse",  "girma",   "girma@gabaa.et",
     "Girma Jewels",            ShopType.jewelry_accessories,
     "Ethiopian gold and silver jewellery, traditional wedding jewellery sets.",
     "0912345606", False),
]

seller_shops = {}   # username → (User, SellerProfile, Shop)

for full_name, username, email, shop_name, shop_type, desc, phone, is_top in SELLERS:
    user = User(
        email=email, username=username,
        password_hash=hash_pw(COMMON_PASSWORD),
        full_name=full_name, role=UserRole.seller,
        phone=phone, is_active=True,
        created_at=now(), updated_at=now(),
    )
    db.add(user); db.flush()

    profile = SellerProfile(
        user_id=user.id,
        status=SellerStatus.approved,
        reviewed_by=admin.id,
        reviewed_at=now(),
        created_at=now(), updated_at=now(),
    )
    db.add(profile); db.flush()

    shop = Shop(
        seller_id=profile.id,
        name=shop_name,
        slug=slug(shop_name),
        description=desc,
        phone=phone,
        location="Gedo, Ethiopia",
        shop_type=shop_type,
        is_active=True,
        created_at=now(), updated_at=now(),
    )
    db.add(shop); db.flush()
    seller_shops[username] = (user, profile, shop)
    print(f"   ✓ {full_name} → {shop_name} ({'⭐ TOP STORE' if is_top else 'regular'})")

db.commit()

# ════════════════════════════════════════════════════════════════
# STEP 5 — Create products for each shop
# ════════════════════════════════════════════════════════════════
print("\n[5/6] Adding products...")

# Real Cloudinary-style Unsplash image URLs — one per product
PRODUCTS = {
    "amenti": [
        # Traditional Clothing
        ("Habesha Kemis — White Cotton", cat_map["Traditional Clothing"], 85000, 15,
         "Hand-woven white cotton habesha kemis with traditional Tilet border embroidery. Perfect for weddings and ceremonies.",
         "White, Cream", "XS, S, M, L, XL",
         "https://images.unsplash.com/photo-1594938298603-c8148c4b4357?w=600&q=80"),
        ("Netela Shawl — Blue Border", cat_map["Traditional Clothing"], 32000, 30,
         "Lightweight cotton netela with hand-stitched blue and gold border. Used daily and during ceremonies.",
         "White with Blue, White with Gold", "One Size",
         "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80"),
        ("Gabi Blanket — Thick Weave", cat_map["Traditional Clothing"], 55000, 20,
         "Thick double-layered cotton gabi for cold evenings. Handwoven in Gedo by local artisans.",
         "White, Off-White", "Standard",
         "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&q=80"),
        ("Men's Habesha Suit", cat_map["Men's Fashion"], 120000, 10,
         "Complete men's traditional suit — shirt and trouser set with embroidery on collar and sleeves.",
         "White, Beige", "S, M, L, XL, XXL",
         "https://images.unsplash.com/photo-1592878940526-0214b0f374f6?w=600&q=80"),
    ],
    "boka": [
        # Shoes
        ("Hand-stitched Leather Sandals", cat_map["Shoes"], 42000, 25,
         "Genuine Ethiopian leather sandals stitched by hand. Comfortable for daily wear in all seasons.",
         "Brown, Black, Tan", "38, 39, 40, 41, 42, 43, 44, 45",
         "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80"),
        ("Classic Leather Oxford Shoes", cat_map["Shoes"], 78000, 18,
         "Polished leather oxford shoes for formal occasions. Hand-crafted with genuine cowhide leather.",
         "Black, Dark Brown", "39, 40, 41, 42, 43, 44, 45",
         "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80"),
        ("Women's Leather Flats", cat_map["Shoes"], 56000, 22,
         "Elegant flat shoes in soft genuine leather. Cushioned insole for all-day comfort.",
         "Black, Brown, Beige", "36, 37, 38, 39, 40, 41",
         "https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=600&q=80"),
        ("Leather Belt — Handmade", cat_map["Bags & Leather"], 18000, 40,
         "Thick genuine leather belt with traditional brass buckle. Lasts for years.",
         "Brown, Black", "S (28-32), M (32-36), L (36-40), XL (40-44)",
         "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80"),
    ],
    "tola": [
        # Electronics
        ("Tecno Spark 20 — 128GB", cat_map["Electronics"], 450000, 12,
         "Tecno Spark 20 smartphone, 6.6\" display, 8GB RAM, 128GB storage, 5000mAh battery. Brand new sealed.",
         "Black, Blue, Silver", None,
         "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&q=80"),
        ("Samsung Galaxy A15 — 4G", cat_map["Electronics"], 520000, 8,
         "Samsung Galaxy A15, 6.5\" Super AMOLED, 4GB RAM, 128GB, 50MP camera. Genuine Samsung warranty.",
         "Black, Blue, Yellow", None,
         "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80"),
        ("Wireless Earbuds — Bluetooth 5.0", cat_map["Electronics"], 65000, 30,
         "True wireless earbuds with noise isolation, 6hrs playback + charging case. Compatible with all phones.",
         "White, Black", None,
         "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=600&q=80"),
        ("Power Bank — 20000mAh", cat_map["Electronics"], 85000, 20,
         "High-capacity power bank with dual USB output and LED indicator. Charges phones 4-5 times.",
         "Black, White", None,
         "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&q=80"),
        ("USB-C Charging Cable — 2m", cat_map["Electronics"], 12000, 60,
         "Durable 2-metre USB-C fast-charging cable. Compatible with all Android phones and tablets.",
         "Black, White", None,
         "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80"),
    ],
    "chala": [
        # Books
        ("Afaan Oromo–English Dictionary", cat_map["Books"], 28000, 35,
         "Comprehensive Afaan Oromo to English dictionary with 15,000 entries. Essential for students and teachers.",
         None, None,
         "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80"),
        ("Ethiopian History — Grade 10 Textbook", cat_map["Books"], 18000, 50,
         "Official Grade 10 Ethiopian History textbook. New edition, clean and unmarked.",
         None, None,
         "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80"),
        ("Mathematics Workbook — University Entrance", cat_map["Books"], 22000, 45,
         "Past exam questions and worked solutions for the Ethiopian University Entrance Exam (Math).",
         None, None,
         "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&q=80"),
        ("A4 Notebook — 200 Pages", cat_map["Books"], 8500, 100,
         "Hard-cover A4 notebook with 200 ruled pages. Perfect for university note-taking.",
         "Blue, Red, Green, Black", None,
         "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&q=80"),
    ],
    "mekdes": [
        # Home & Kitchen
        ("Jebena Coffee Pot — Clay", cat_map["Home & Kitchen"], 35000, 20,
         "Traditional Ethiopian clay jebena for brewing coffee during the coffee ceremony. Handmade in Gedo.",
         "Natural Clay", None,
         "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80"),
        ("Injera Mitad — Electric", cat_map["Home & Kitchen"], 180000, 8,
         "Electric injera cooking plate (mitad), 50cm diameter, non-stick surface, 1800W. Cooks perfect injera every time.",
         "Black", None,
         "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80"),
        ("Mesob — Woven Basket Table", cat_map["Home & Kitchen"], 55000, 15,
         "Handwoven Ethiopian mesob (food basket). Used for serving injera and storing traditional foods.",
         "Natural, Coloured", "Small, Medium, Large",
         "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80"),
        ("Stainless Steel Cookware Set", cat_map["Home & Kitchen"], 240000, 6,
         "5-piece stainless steel cookware set: 2 pots, 1 frying pan, 2 lids. Suitable for all stoves.",
         "Silver", "5-piece set",
         "https://images.unsplash.com/photo-1584731247836-cd8ad5a4c0c8?w=600&q=80"),
    ],
    "girma": [
        # Jewellery
        ("Gold-Plated Necklace — Crescent", cat_map["Jewellery"], 95000, 15,
         "Ethiopian-style gold-plated necklace with crescent moon pendant. Popular for weddings and ceremonies.",
         "Gold", None,
         "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80"),
        ("Silver Bridal Earrings Set", cat_map["Jewellery"], 120000, 10,
         "Complete silver earring set with traditional Ethiopian designs. Includes studs and drop earrings.",
         "Silver", None,
         "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80"),
        ("Tibeb Bead Bracelet", cat_map["Jewellery"], 22000, 30,
         "Handmade bracelet with traditional Ethiopian tibeb beads in red, green and yellow. One size fits most.",
         "Red/Green/Yellow, Blue/White, Mixed", "One Size",
         "https://images.unsplash.com/photo-1573408301185-9519f94816b8?w=600&q=80"),
        ("Men's Silver Ring — Traditional", cat_map["Jewellery"], 48000, 20,
         "Sterling silver ring with hand-engraved traditional Ethiopian geometric pattern.",
         "Silver", "Size 9, 10, 11, 12",
         "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80"),
    ],
}

created_products = []
for username, items in PRODUCTS.items():
    _, _, shop = seller_shops[username]
    for name, cat, price_cents, stock, desc, colors, sizes, img_url in items:
        p = Product(
            shop_id=shop.id, category_id=cat.id,
            name=name, description=desc,
            price_cents=price_cents, stock_quantity=stock,
            status=ProductStatus.active,
            available_colors=colors, available_sizes=sizes,
            created_at=now(), updated_at=now(),
        )
        db.add(p); db.flush()

        img = ProductImage(
            product_id=p.id, image_url=img_url,
            display_order=0, uploaded_at=now(),
        )
        db.add(img)
        created_products.append(p)
        print(f"   ✓ [{shop.name}] {name} — {price_cents//100} ETB")

db.commit()

# ════════════════════════════════════════════════════════════════
# STEP 6 — Create buyer accounts
# ════════════════════════════════════════════════════════════════
print("\n[6/6] Creating buyer accounts...")

BUYERS = [
    ("Hana Gemechu",   "hana",    "hana@gabaa.et",    "0922001001"),
    ("Lemi Wakjira",   "lemi",    "lemi@gabaa.et",    "0922001002"),
    ("Yusuf Ahmed",    "yusuf",   "yusuf@gabaa.et",   "0922001003"),
    ("Fatuma Ali",     "fatuma",  "fatuma@gabaa.et",  "0922001004"),
    ("Tesfaye Negash", "tesfaye", "tesfaye@gabaa.et", "0922001005"),
]

for full_name, username, email, phone in BUYERS:
    buyer = User(
        email=email, username=username,
        password_hash=hash_pw(COMMON_PASSWORD),
        full_name=full_name, role=UserRole.customer,
        phone=phone, is_active=True,
        created_at=now(), updated_at=now(),
    )
    db.add(buyer)
    print(f"   ✓ {full_name} ({email})")

db.commit()

# ════════════════════════════════════════════════════════════════
# DONE — Print summary
# ════════════════════════════════════════════════════════════════
print("\n" + "=" * 60)
print("  ✅ SEED COMPLETE")
print("=" * 60)
print(f"\n  Common password for ALL accounts: {COMMON_PASSWORD}")
print()
print("  SELLERS (approved, location: Gedo):")
for username, (user, _, shop) in seller_shops.items():
    is_top = any(s[0] == user.full_name and s[7] for s in SELLERS)
    top = " ⭐ TOP STORE" if is_top else ""
    print(f"    {user.full_name:20s}  {user.email:25s}  → {shop.name}{top}")
print()
print("  BUYERS:")
for name, username, email, _ in BUYERS:
    print(f"    {name:20s}  {email}")
print()
print("  ADMIN:")
print(f"    Gabaa Admin              admin@gabaa.et")
print()
print(f"  Products created: {len(created_products)}")
print(f"  Shops:  {len(seller_shops)}  (Amenti + Boka marked as Top Stores)")
print("=" * 60)
