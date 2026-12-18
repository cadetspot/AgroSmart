
import express from "express";

import {
  getAvailableCrops,
  getMyCrops,
  addCropToFarm,
} from "../controllers/cropController.js";

import {
  authenticate,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("farmer"));

router.get("/", getAvailableCrops);
router.get("/my-crops", getMyCrops);
router.post("/farm", addCropToFarm);

export default router;
