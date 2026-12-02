"""rename_product_images_filename_to_image_url

Revision ID: 1f0f7cf0a525
Revises: bd6910fb4290
Create Date: 2026-12-02 20:37:43.496318

Renames product_images.filename → image_url and widens the column to
500 chars to accommodate full Cloudinary CDN URLs.

Using ALTER COLUMN RENAME rather than drop+add so any existing rows
are preserved during the migration.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '1f0f7cf0a525'
down_revision: Union[str, Sequence[str], None] = 'bd6910fb4290'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Rename filename → image_url
    op.alter_column('product_images', 'filename', new_column_name='image_url')
    # Widen to 500 chars for full Cloudinary URLs
    op.alter_column(
        'product_images',
        'image_url',
        type_=sa.String(length=500),
        existing_type=sa.String(length=255),
        existing_nullable=False,
    )


def downgrade() -> None:
    # Narrow back to 255 and rename back
    op.alter_column(
        'product_images',
        'image_url',
        type_=sa.String(length=255),
        existing_type=sa.String(length=500),
        existing_nullable=False,
    )
    op.alter_column('product_images', 'image_url', new_column_name='filename')
