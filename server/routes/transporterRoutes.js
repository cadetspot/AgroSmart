
import express from "express";
import {
  getAssignedDeliveries,
  updateDeliveryStatus
} from "../controllers/transporterController.js";

import {
  authenticate,
  authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("transporter"));

router.get("/deliveries", getAssignedDeliveries);
router.patch("/deliveries/:deliveryId/status", updateDeliveryStatus);

export default router;
