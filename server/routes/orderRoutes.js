
import express from "express";

import {
  createOrder,
  getMyOrders,
} from "../controllers/orderController.js";

import {
  authenticate,
  authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("buyer"));

router.post("/", createOrder);
router.get("/", getMyOrders);

export default router;
