import express from "express";

import {
  getMyActivities,
  createActivity,
} from "../controllers/activityController.js";

import {
  authenticate,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("farmer"));

router.get("/", getMyActivities);
router.post("/", createActivity);

export default router;