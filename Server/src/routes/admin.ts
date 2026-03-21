// src/routes/admin.ts
import express from "express";
import adminController from "../controllers/adminController";
import { requireAuth } from "../middlewares/authMiddleware";
import { requireSuperAdmin } from "../middlewares/adminMiddleware";

const router = express.Router();

// All admin routes are protected + require super admin
router.get(
  "/products",
  requireAuth,
  requireSuperAdmin,
  adminController.getAllProducts
);
router.patch(
  "/products/:id/unpublish",
  requireAuth,
  requireSuperAdmin,
  adminController.unpublishProduct
);
router.delete(
  "/products/:id",
  requireAuth,
  requireSuperAdmin,
  adminController.deleteProduct
);

router.get(
  "/sellers",
  requireAuth,
  requireSuperAdmin,
  adminController.getAllSellers
);
router.patch(
  "/sellers/:id/block",
  requireAuth,
  requireSuperAdmin,
  adminController.blockSeller
);
router.patch(
  "/sellers/:id/unblock",
  requireAuth,
  requireSuperAdmin,
  adminController.unblockSeller
);

router.put(
  "/users/:id/role",
  requireAuth,
  requireSuperAdmin,
  adminController.updateUserRole
);

router.put(
  "/users/:id/password",
  requireAuth,
  requireSuperAdmin,
  adminController.resetUserPassword
);

// SSE stream for real-time admin updates.
router.get("/stream", adminController.adminStream);

export default router;
