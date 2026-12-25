
import express from "express";

import {
  getSellerOrders,
  updateSellerOrderStatus,
} from "../controllers/orderController.js";

import {
  authenticate,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("farmer"));

router.get("/", getSellerOrders);

router.patch("/:orderId/status", updateSellerOrderStatus);

export default router;
