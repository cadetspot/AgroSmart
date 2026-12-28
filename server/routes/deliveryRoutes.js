
import express from "express";

import {
  createDelivery,
  getFarmerDeliveries
} from "../controllers/deliveryController.js";

import {
  authenticate,
  authorize
} from "../middleware/authMiddleware.js";

import {
  getAvailableTransporters,
  assignTransporter
} from "../controllers/deliveryController.js";

const router = express.Router();

// Farmer-only delivery management
router.use(authenticate, authorize("farmer"));

router.post("/", createDelivery);
router.get("/", getFarmerDeliveries);
router.get("/transporters", getAvailableTransporters);
router.patch("/:deliveryId/assign", assignTransporter);

export default router;
