import asyncio
import sys
import os
import secrets
import getpass
import argparse
from sqlalchemy import select
from app.db.session import AsyncSessionLocal
from app.models.user import User
from app.models.profile import Profile
from app.core.security import get_password_hash


async def create_admin(email: str, password: str, full_name: str = "System Administrator"):
    normalized_email = email.lower().strip()
    async with AsyncSessionLocal() as session:
        # Check if user already exists
        result = await session.execute(select(User).where(User.email == normalized_email))
        existing_user = result.scalar_one_or_none()
        
        if existing_user:
            if existing_user.role != "admin":
                existing_user.role = "admin"
                await session.commit()
                print(f"[OK] Existing user '{normalized_email}' has been promoted to 'admin' role.")
            else:
                print(f"[INFO] User '{normalized_email}' is already an admin.")
            return existing_user.id

        # Create new admin user
        password_hash = get_password_hash(password)
        new_admin = User(
            email=normalized_email,
            password_hash=password_hash,
            role="admin",
            is_active=True
        )
        session.add(new_admin)
        await session.flush()

        # Seed profile
        admin_profile = Profile(
            user_id=new_admin.id,
            full_name=full_name,
            country="Pakistan",
            province="Islamabad Capital Territory",
            city="Islamabad",
            preferred_language="en"
        )
        session.add(admin_profile)
        await session.commit()
        print(f"[SUCCESS] Admin account created successfully!")
        print(f"  Email: {normalized_email}")
        print(f"  Role:  admin")
        print(f"  ID:    {new_admin.id}")
        return new_admin.id


def main():
    parser = argparse.ArgumentParser(description="AccessAI Admin Provisioning Utility")
    subparsers = parser.add_subparsers(dest="command")

    create_parser = subparsers.add_parser("create", help="Create or promote an administrator")
    create_parser.add_argument("--email", required=True, help="Admin email address")
    create_parser.add_argument("--password", required=False, default=None, help="Admin password (min 8 chars, or via ADMIN_INITIAL_PASSWORD env)")
    create_parser.add_argument("--name", default="System Administrator", help="Admin full name")

    args = parser.parse_args()

    if args.command == "create":
        password = args.password or os.getenv("ADMIN_INITIAL_PASSWORD")
        if not password:
            if sys.stdin.isatty():
                password = getpass.getpass("Enter admin password (min 8 chars): ").strip()
            else:
                password = secrets.token_urlsafe(16)
                print(f"[NOTICE] No password supplied. Generated secure random password: {password}")

        if len(password) < 8:
            print("[ERROR] Password must be at least 8 characters long.")
            sys.exit(1)

        asyncio.run(create_admin(args.email, password, args.name))
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
