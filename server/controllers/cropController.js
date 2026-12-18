
import pool from "../config/db.js";

// Get available crops
export const getAvailableCrops = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, crop_name, crop_category, description
       FROM crops
       ORDER BY crop_name ASC`
    );

    res.json({
      success: true,
      crops: result.rows,
    });
  } catch (error) {
    console.error("Get crops error:", error);
    res.status(500).json({ message: "Could not load crops." });
  }
};

// Get crops belonging to the logged-in farmer
export const getMyCrops = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         fc.id,
         fc.farm_id,
         f.farm_name,
         c.crop_name,
         c.crop_category,
         fc.planting_date,
         fc.expected_harvest_date,
         fc.actual_harvest_date,
         fc.quantity_planted,
         fc.quantity_harvested,
         fc.unit,
         fc.status
       FROM farm_crops fc
       JOIN farms f ON fc.farm_id = f.id
       JOIN farmer_profiles fp ON f.farmer_id = fp.id
       JOIN crops c ON fc.crop_id = c.id
       WHERE fp.user_id = $1
       ORDER BY fc.id DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      crops: result.rows,
    });
  } catch (error) {
    console.error("Get farmer crops error:", error);
    res.status(500).json({ message: "Could not load your crops." });
  }
};

// Add a crop to one of the farmer's farms
export const addCropToFarm = async (req, res) => {
  try {
    const {
      farmId,
      cropId,
      plantingDate,
      expectedHarvestDate,
      quantityPlanted,
      unit,
      status,
    } = req.body;

    if (!farmId || !cropId) {
      return res.status(400).json({
        message: "Please select a farm and a crop.",
      });
    }

    const validStatuses = [
      "planned",
      "planted",
      "growing",
      "harvested",
      "failed",
    ];

    const cropStatus = status || "planted";

    if (!validStatuses.includes(cropStatus)) {
      return res.status(400).json({
        message: "Invalid crop status.",
      });
    }

    if (
      quantityPlanted !== undefined &&
      quantityPlanted !== "" &&
      (!Number.isFinite(Number(quantityPlanted)) ||
        Number(quantityPlanted) < 0)
    ) {
      return res.status(400).json({
        message: "Quantity planted must be a valid non-negative number.",
      });
    }

    if (
      plantingDate &&
      expectedHarvestDate &&
      expectedHarvestDate < plantingDate
    ) {
      return res.status(400).json({
        message: "Expected harvest date cannot be before planting date.",
      });
    }

    // Confirm that this farm belongs to the logged-in farmer
    const farm = await pool.query(
      `SELECT f.id
       FROM farms f
       JOIN farmer_profiles fp ON f.farmer_id = fp.id
       WHERE f.id = $1 AND fp.user_id = $2`,
      [farmId, req.user.id]
    );

    if (farm.rows.length === 0) {
      return res.status(404).json({
        message: "Farm not found or you do not own this farm.",
      });
    }

    // Confirm that the selected crop exists
    const crop = await pool.query(
      "SELECT id FROM crops WHERE id = $1",
      [cropId]
    );

    if (crop.rows.length === 0) {
      return res.status(404).json({
        message: "Selected crop does not exist.",
      });
    }

    const result = await pool.query(
      `INSERT INTO farm_crops
       (farm_id, crop_id, planting_date, expected_harvest_date,
        quantity_planted, unit, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        farmId,
        cropId,
        plantingDate || null,
        expectedHarvestDate || null,
        quantityPlanted === "" || quantityPlanted === undefined
          ? null
          : Number(quantityPlanted),
        unit || null,
        cropStatus,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Crop added to your farm successfully.",
      crop: result.rows[0],
    });
  } catch (error) {
    console.error("Add crop error:", error);
    res.status(500).json({
      message: "Failed to add crop to farm.",
    });
  }
};
