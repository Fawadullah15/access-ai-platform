"""remove exact household income collection

Revision ID: e62a48b301c2
Revises: d151ec12665e
Create Date: 2026-11-21 22:15:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e62a48b301c2'
down_revision: Union[str, None] = 'd151ec12665e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Backfill income_bracket for any existing records where income_bracket is unset
    # and monthly_household_income is present.
    op.execute("""
        UPDATE profiles
        SET income_bracket = CASE
            WHEN monthly_household_income < 40000 THEN 'below_40k'
            WHEN monthly_household_income <= 80000 THEN '40k_to_80k'
            ELSE 'above_80k'
        END
        WHERE (income_bracket IS NULL OR income_bracket = 'below_50k')
          AND monthly_household_income IS NOT NULL
    """)

    # 2. Drop the exact numeric monthly_household_income column using batch operations
    with op.batch_alter_table('profiles', schema=None) as batch_op:
        batch_op.drop_column('monthly_household_income')


def downgrade() -> None:
    with op.batch_alter_table('profiles', schema=None) as batch_op:
        batch_op.add_column(sa.Column('monthly_household_income', sa.Integer(), nullable=True))
