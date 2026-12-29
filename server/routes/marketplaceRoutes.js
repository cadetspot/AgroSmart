
import express from "express";

import {
  getMarketplaceListings,
} from "../controllers/marketplaceController.js";

import {
  authenticate,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("buyer", "farmer"));


router.get("/", getMarketplaceListings);

export default router;
