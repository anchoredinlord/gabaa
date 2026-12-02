"""
app/core/cloudinary_client.py
──────────────────────────────
Configures the Cloudinary SDK once at import time using settings from .env.
Import `upload_image` and `delete_image` anywhere in the app.

Why centralise here?
- One place to configure credentials — no duplication across services.
- Both product images and user avatars use the same two functions.
- Swapping storage providers in future only requires editing this file.
"""

import cloudinary
import cloudinary.uploader
from app.core.config import settings

# Configure SDK — runs once when the module is first imported
cloudinary.config(
    cloud_name=settings.CLOUDINARY_CLOUD_NAME,
    api_key=settings.CLOUDINARY_API_KEY,
    api_secret=settings.CLOUDINARY_API_SECRET,
    secure=True,  # Always use HTTPS URLs
)


def upload_image(file_bytes: bytes, folder: str, public_id: str) -> str:
    """
    Upload raw image bytes to Cloudinary and return the permanent public URL.

    Args:
        file_bytes:  Raw file content (from await file.read())
        folder:      Cloudinary folder name e.g. "zenbil/products" or "zenbil/avatars"
        public_id:   Unique filename without extension e.g. "abc123uuid"

    Returns:
        A permanent HTTPS URL to the uploaded image.

    Cloudinary automatically:
    - Detects the image format
    - Optimises file size
    - Serves via global CDN
    """
    result = cloudinary.uploader.upload(
        file_bytes,
        folder=folder,
        public_id=public_id,
        overwrite=True,
        resource_type="image",
    )
    return result["secure_url"]


def delete_image(public_id: str) -> None:
    """
    Delete an image from Cloudinary by its full public_id (folder/filename).
    Called when a product image or avatar is replaced or deleted.
    Silently ignores errors — a failed delete should never crash the main request.
    """
    try:
        cloudinary.uploader.destroy(public_id, resource_type="image")
    except Exception:
        pass  # Log in production; never raise — deletion is best-effort


def url_to_public_id(cloudinary_url: str) -> str | None:
    """
    Extract the Cloudinary public_id from a full secure_url so we can delete it.

    Example:
      Input:  "https://res.cloudinary.com/dybyiblgk/image/upload/v1234/zenbil/products/abc123"
      Output: "zenbil/products/abc123"

    Returns None if the URL doesn't look like a Cloudinary URL.
    """
    if not cloudinary_url or "res.cloudinary.com" not in cloudinary_url:
        return None
    try:
        # URL structure: .../image/upload/v<version>/<public_id>
        # Split on "/upload/" and take everything after the version segment
        after_upload = cloudinary_url.split("/upload/")[1]
        # Drop the leading version token (v1234567890/)
        parts = after_upload.split("/", 1)
        if parts[0].startswith("v") and parts[0][1:].isdigit():
            return parts[1]
        return after_upload
    except (IndexError, AttributeError):
        return None
