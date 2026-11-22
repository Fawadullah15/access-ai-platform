import os
import asyncio
from pathlib import Path
from app.db.session import AsyncSessionLocal
from app.services.ingestion_service import OpportunityIngestionService
from app.cli.admin import create_admin


async def run_seed():
    seed_path = Path(__file__).resolve().parent.parent.parent.parent / "data" / "seed" / "opportunities.json"
    print(f"Reading seed data from: {seed_path}")
    async with AsyncSessionLocal() as session:
        res = await OpportunityIngestionService.import_seed_file(session, seed_path)
        print(f"[SEED RESULT] Imported: {res['imported']}, Skipped (Existing): {res['skipped']}, Errors: {len(res['errors'])}")
        for err in res["errors"]:
            print(f"  Error: {err}")

    # If ADMIN_INITIAL_PASSWORD is provided in environment, provision initial administrator safely
    admin_password = os.getenv("ADMIN_INITIAL_PASSWORD")
    if admin_password and len(admin_password) >= 8:
        admin_email = os.getenv("ADMIN_INITIAL_EMAIL", "admin@accessai.pk")
        print(f"Provisioning initial administrator ({admin_email}) from environment credentials...")
        await create_admin(admin_email, admin_password, "System Administrator")


if __name__ == "__main__":
    asyncio.run(run_seed())
