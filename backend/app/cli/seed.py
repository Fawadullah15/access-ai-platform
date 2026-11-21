import asyncio
from pathlib import Path
from app.db.session import AsyncSessionLocal
from app.services.ingestion_service import OpportunityIngestionService


async def run_seed():
    seed_path = Path(__file__).resolve().parent.parent.parent.parent / "data" / "seed" / "opportunities.json"
    print(f"Reading seed data from: {seed_path}")
    async with AsyncSessionLocal() as session:
        res = await OpportunityIngestionService.import_seed_file(session, seed_path)
        print(f"[SEED RESULT] Imported: {res['imported']}, Skipped (Existing): {res['skipped']}, Errors: {len(res['errors'])}")
        for err in res["errors"]:
            print(f"  Error: {err}")


if __name__ == "__main__":
    asyncio.run(run_seed())
