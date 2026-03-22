// src/scripts/cleanupCloudinary.ts
import cloudinary from "../lib/cloudinary";

/**
 * COMPLETELY resets Cloudinary storage to 0 usage.
 * Deletes all images, videos, and raw files, including derived assets and CDN invalidation.
 * 
 * WARNING: This action is destructive and cannot be undone.
 */
async function cleanCloudinary() {
  console.log("🚀 Starting COMPLETELY Cloudinary cleanup...");

  const resourceTypes = ["image", "video", "raw"];

  for (const type of resourceTypes) {
    console.log(`🧹 Deleting all resources of type: ${type}...`);
    try {
      // delete_all_resources is an Admin API method
      const result = await cloudinary.api.delete_all_resources({
        resource_type: type,
        invalidate: true,
        all_visual_assets: true, // For images/videos: deletes all derived assets too
      });
      console.log(`✅ ${type} cleanup result:`, result);
    } catch (err: any) {
      console.error(`❌ Error deleting ${type} resources:`, err.message || err);
    }
  }

  console.log("✨ Cloudinary storage reset attempt finished.");
}

// Check for a confirmation flag to prevent accidental execution in production
if (process.argv.includes("--confirm")) {
  cleanCloudinary();
} else {
  console.log("⚠️  Please run with --confirm to execute the cleanup script.");
  console.log("Example: npx ts-node src/scripts/cleanupCloudinary.ts --confirm");
}
