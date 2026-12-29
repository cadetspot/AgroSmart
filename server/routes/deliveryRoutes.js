
import express from "express";

import {
  createDelivery,
  getFarmerDeliveries,
   getAvailableTransporters,
  assignTransporter,
  getConfirmedOrdersForDelivery
} from "../controllers/deliveryController.js";

import {
  authenticate,
  authorize
} from "../middleware/authMiddleware.js";


const router = express.Router();

// Farmer-only delivery management
router.use(authenticate, authorize("farmer"));

router.post("/", createDelivery);
router.get("/", getFarmerDeliveries);
router.get("/transporters", getAvailableTransporters);
router.patch("/:deliveryId/assign", assignTransporter);
router.get("/confirmed-orders", getConfirmedOrdersForDelivery);

export default router;
