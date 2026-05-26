// lib/cloudinary.ts
import { v2 as cloudinary } from 'cloudinary';

const cloudinaryUrl = process.env.CLOUDINARY_URL;

if (cloudinaryUrl) {
  // If CLOUDINARY_URL is available, it configures automatically from it
  cloudinary.config({
    secure: true
  });
} else {
  // Mock config fallback
  cloudinary.config({
    cloud_name: 'lifelink-mock',
    api_key: 'mock-key',
    api_secret: 'mock-secret'
  });
}

/**
 * Upload a base64 encoded document to Cloudinary (for Gate 2 Hospital validation)
 */
export async function uploadDocument(base64Data: string): Promise<string> {
  if (!cloudinaryUrl) {
    console.warn("CLOUDINARY_URL missing! Simulating image upload.");
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("https://res.cloudinary.com/lifelink-mock/image/upload/v1234567/mock_document.jpg");
      }, 1000);
    });
  }

  try {
    const uploadResult = await cloudinary.uploader.upload(base64Data, {
      folder: 'lifelink_medical_docs',
      resource_type: 'image'
    });
    return uploadResult.secure_url;
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    throw error;
  }
}

export default cloudinary;
