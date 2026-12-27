
import express from "express";

import {
  createPayment,
  getMyPayments
} from "../controllers/paymentController.js";

import {
  authenticate,
  authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("buyer"));

router.post("/", createPayment);
router.get("/", getMyPayments);

export default router;
