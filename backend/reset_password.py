"""
Script to reset a user's password directly in the database.
Usage: python reset_password.py <email> <new_password>
"""
import sys
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import hash_password
from app.models.user import User

def reset_password(email: str, new_password: str):
    """Reset a user's password by email."""
    # Use the migration URL since it uses the direct connection (port 5432)
    engine = create_engine(settings.DATABASE_MIGRATION_URL)
    
    with Session(engine) as db:
        user = db.query(User).filter(User.email == email).first()
        
        if not user:
            print(f"❌ User with email '{email}' not found")
            return False
        
        # Hash the new password and update
        user.hashed_password = hash_password(new_password)
        db.commit()
        
        print(f"✅ Password reset successfully for:")
        print(f"   Email: {user.email}")
        print(f"   Name: {user.full_name}")
        print(f"   Username: {user.username or '(none)'}")
        print(f"   New password: {new_password}")
        return True

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python reset_password.py <email> <new_password>")
        print("Example: python reset_password.py boka.seller@zenbil.com boka1234")
        sys.exit(1)
    
    email = sys.argv[1]
    password = sys.argv[2]
    
    success = reset_password(email, password)
    sys.exit(0 if success else 1)
