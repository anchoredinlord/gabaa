"""
Seed script to create demo users for Gabaa marketplace.

Creates:
- Admin: you (damozemotumaguyasa@gmail.com)
- Buyer: Chala (chala@example.com)
- Seller: Boka with a shop (boka@example.com)
"""

import sys
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.shop import SellerProfile, Shop, SellerStatus, ShopType

# Use the production Supabase database
DATABASE_URL = "postgresql+psycopg2://postgres.jqurgygqfsruszxdtyrx:anch0red%40507cj@aws-0-eu-west-1.pooler.supabase.com:5432/postgres"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

try:
    print("🗑️  Cleaning database...")
    
    # Delete all data in reverse dependency order
    db.execute(text("DELETE FROM reviews"))
    db.execute(text("DELETE FROM order_items"))
    db.execute(text("DELETE FROM seller_orders"))
    db.execute(text("DELETE FROM orders"))
    db.execute(text("DELETE FROM cart_items"))
    db.execute(text("DELETE FROM carts"))
    db.execute(text("DELETE FROM product_images"))
    db.execute(text("DELETE FROM products"))
    db.execute(text("DELETE FROM shops"))
    db.execute(text("DELETE FROM seller_profiles"))
    db.execute(text("DELETE FROM users"))
    db.execute(text("DELETE FROM categories"))
    
    db.commit()
    print("✅ Database cleaned")
    
    print("\n👥 Creating demo users...")
    
    # 1. Admin user (you)
    admin = User(
        email="damozemotumaguyasa@gmail.com",
        username="damoze",
        password_hash=hash_password("admin1234"),
        full_name="Damoze Motuma",
        phone="+251911234567",
        role=UserRole.admin,
        is_active=True,
    )
    db.add(admin)
    
    # 2. Customer (Chala)
    customer = User(
        email="chala@example.com",
        username="chala",
        password_hash=hash_password("chala1234"),
        full_name="Chala Bekele",
        phone="+251922345678",
        role=UserRole.customer,
        is_active=True,
    )
    db.add(customer)
    
    # 3. Seller (Boka)
    seller = User(
        email="boka@example.com",
        username="boka",
        password_hash=hash_password("boka1234"),
        full_name="Boka Tadesse",
        phone="+251933456789",
        role=UserRole.seller,
        is_active=True,
    )
    db.add(seller)
    
    db.commit()
    db.refresh(admin)
    db.refresh(customer)
    db.refresh(seller)
    
    print(f"✅ Admin created: {admin.email} (ID: {admin.id})")
    print(f"✅ Customer created: {customer.email} (ID: {customer.id})")
    print(f"✅ Seller created: {seller.email} (ID: {seller.id})")
    
    print("\n🏪 Creating Boka's shop...")
    
    # Create seller profile for Boka (just status — no business fields here)
    seller_profile = SellerProfile(
        user_id=seller.id,
        status=SellerStatus.approved,  # Pre-approved so Boka can sell immediately
        admin_note="Demo seller — pre-approved by admin",
        reviewed_by=admin.id,
    )
    db.add(seller_profile)
    db.commit()
    db.refresh(seller_profile)

    # Create shop (business details go here)
    shop = Shop(
        seller_id=seller_profile.id,
        name="Boka's Traditional Clothing",
        slug="bokas-traditional-clothing",
        description="Authentic Ethiopian traditional clothing - Habesha kemis, netela, and more.",
        phone="+251933456789",
        location="Merkato, Addis Ababa",
        shop_type=ShopType.clothing_fashion,
        is_active=True,
    )
    db.add(shop)
    db.commit()
    db.refresh(shop)
    
    print(f"✅ Shop created: {shop.name} (ID: {shop.id}, Slug: {shop.slug})")
    
    print("\n📦 Creating product categories...")
    
    # Add categories
    categories = [
        ("Traditional Clothing", "Ethiopian traditional clothing and accessories"),
        ("Shoes", "Shoes and footwear"),
        ("Electronics", "Electronics and gadgets"),
        ("Books", "Books and educational materials"),
        ("Home & Kitchen", "Home and kitchen items"),
    ]
    
    from app.models.product import Category
    for name, desc in categories:
        cat = Category(
            name=name,
            slug=name.lower().replace(" ", "-").replace("&", "and"),
            description=desc,
            is_active=True,
        )
        db.add(cat)
    
    db.commit()
    print("✅ 5 categories created")
    
    print("\n" + "="*60)
    print("✅ Demo data seeded successfully!")
    print("="*60)
    print("\n📋 Login credentials:")
    print("\n1️⃣  Admin (you):")
    print(f"   Email: damozemotumaguyasa@gmail.com")
    print(f"   Password: admin1234")
    print(f"   Role: Admin")
    
    print("\n2️⃣  Customer (Chala):")
    print(f"   Email: chala@example.com")
    print(f"   Password: chala1234")
    print(f"   Role: Customer")
    
    print("\n3️⃣  Seller (Boka):")
    print(f"   Email: boka@example.com")
    print(f"   Password: boka1234")
    print(f"   Role: Seller (shop already approved)")
    print(f"   Shop: Boka's Traditional Clothing")
    print("="*60)
    
except Exception as e:
    print(f"❌ Error: {e}")
    db.rollback()
    sys.exit(1)
finally:
    db.close()
