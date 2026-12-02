import { Router } from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  getSellerProducts,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", getProducts);
router.get("/seller/mine", protect, authorizeRoles("seller", "admin"), getSellerProducts);
router.get("/:id", getProductById);
router.post("/", protect, authorizeRoles("seller", "admin"), upload.array("images", 5), createProduct);
router.patch("/:id", protect, authorizeRoles("seller", "admin"), updateProduct);
router.delete("/:id", protect, authorizeRoles("seller", "admin"), deleteProduct);

export default router;
