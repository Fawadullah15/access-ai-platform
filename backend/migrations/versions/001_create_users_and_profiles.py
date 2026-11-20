"""create_users_and_profiles

Revision ID: 001_initial
Revises: 
Create Date: 2026-11-20 23:30:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from app.models.user import GUID

# revision identifiers, used by Alembic.
revision: str = '001_initial'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Create users table
    op.create_table(
        'users',
        sa.Column('id', GUID(), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('password_hash', sa.String(length=255), nullable=False),
        sa.Column('role', sa.String(length=50), nullable=False, server_default='user'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('idx_users_email', 'users', ['email'], unique=True)

    # 2. Create profiles table
    op.create_table(
        'profiles',
        sa.Column('id', GUID(), nullable=False),
        sa.Column('user_id', GUID(), nullable=False),
        sa.Column('full_name', sa.String(length=255), nullable=False),
        sa.Column('age', sa.Integer(), nullable=True),
        sa.Column('country', sa.String(length=100), nullable=True, server_default='Pakistan'),
        sa.Column('province', sa.String(length=100), nullable=True),
        sa.Column('city', sa.String(length=100), nullable=True),
        sa.Column('institution', sa.String(length=255), nullable=True),
        sa.Column('education_level', sa.String(length=100), nullable=True),
        sa.Column('field_of_study', sa.String(length=255), nullable=True),
        sa.Column('graduation_year', sa.Integer(), nullable=True),
        sa.Column('cgpa', sa.Numeric(precision=3, scale=2), nullable=True),
        sa.Column('skills', sa.JSON(), nullable=True),
        sa.Column('interests', sa.JSON(), nullable=True),
        sa.Column('preferred_language', sa.String(length=20), nullable=False, server_default='en'),
        sa.Column('monthly_household_income', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id')
    )
    op.create_index('idx_profiles_user_id', 'profiles', ['user_id'], unique=True)
    op.create_index('idx_profiles_province', 'profiles', ['province'], unique=False)
    op.create_index('idx_profiles_education', 'profiles', ['education_level'], unique=False)


def downgrade() -> None:
    op.drop_index('idx_profiles_education', table_name='profiles')
    op.drop_index('idx_profiles_province', table_name='profiles')
    op.drop_index('idx_profiles_user_id', table_name='profiles')
    op.drop_table('profiles')
    op.drop_index('idx_users_email', table_name='users')
    op.drop_table('users')
