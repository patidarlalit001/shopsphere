import { Router } from "express";
import {
  createCheckoutOrder,
  getMyOrders,
  getSellerOrders,
  updateFulfillmentStatus,
  getSellerAnalytics,
} from "../controllers/orderController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/checkout", protect, createCheckoutOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/seller/orders", protect, authorizeRoles("seller", "admin"), getSellerOrders);
router.get("/seller/analytics", protect, authorizeRoles("seller", "admin"), getSellerAnalytics);
router.patch(
  "/:orderId/items/:itemId/status",
  protect,
  authorizeRoles("seller", "admin"),
  updateFulfillmentStatus
);

export default router;
