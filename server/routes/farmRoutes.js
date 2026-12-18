import express from "express";

import {
  getMyFarms,
  createFarm
} from "../controllers/farmController.js";

import {
  authenticate,
  authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("farmer"));

router.get("/", getMyFarms);
router.post("/", createFarm);

export default router;