
import express from "express";

import {
  getCategories,
  getMyListings,
  createProductListing,
} from "../controllers/productController.js";

import {
  authenticate,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("farmer"));

router.get("/categories", getCategories);
router.get("/my-listings", getMyListings);
router.post("/", createProductListing);

export default router;
