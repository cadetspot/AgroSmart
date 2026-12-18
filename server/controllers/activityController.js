import pool from "../config/db.js";

// GET: Retrieve activities belonging to the logged-in farmer
export const getMyActivities = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         a.id,
         a.farm_id,
         a.farm_crop_id,
         a.activity_type,
         a.description,
         a.activity_date,
         a.expense_amount,
         a.created_at,
         f.farm_name,
         c.crop_name
       FROM farming_activities a
       JOIN farms f ON a.farm_id = f.id
       JOIN farmer_profiles fp ON f.farmer_id = fp.id
       LEFT JOIN farm_crops fc ON a.farm_crop_id = fc.id
       LEFT JOIN crops c ON fc.crop_id = c.id
       WHERE fp.user_id = $1
       ORDER BY a.activity_date DESC, a.id DESC`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      activities: result.rows,
    });
  } catch (error) {
    console.error("Get activities error:", error);
    res.status(500).json({
      message: "Failed to retrieve farming activities.",
    });
  }
};

// POST: Record a new farming activity
export const createActivity = async (req, res) => {
  try {
    const {
      farmId,
      farmCropId,
      activityType,
      description,
      activityDate,
      expenseAmount,
    } = req.body;

    if (!farmId || !activityType || !activityDate) {
      return res.status(400).json({
        message: "Farm, activity type and activity date are required.",
      });
    }

    const expense =
      expenseAmount === "" || expenseAmount === undefined ||
      expenseAmount === null
        ? 0
        : Number(expenseAmount);

    if (!Number.isFinite(expense) || expense < 0) {
      return res.status(400).json({
        message: "Expense must be a valid non-negative amount.",
      });
    }

    // Confirm that the farm belongs to the logged-in farmer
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

    // If a crop was selected, confirm it belongs to this farm
    if (farmCropId) {
      const crop = await pool.query(
        `SELECT id
         FROM farm_crops
         WHERE id = $1 AND farm_id = $2`,
        [farmCropId, farmId]
      );

      if (crop.rows.length === 0) {
        return res.status(400).json({
          message: "The selected crop does not belong to this farm.",
        });
      }
    }

    const result = await pool.query(
      `INSERT INTO farming_activities
       (farm_crop_id, farm_id, activity_type, description,
        activity_date, expense_amount)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        farmCropId || null,
        farmId,
        activityType.trim(),
        description || null,
        activityDate,
        expense,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Farming activity recorded successfully.",
      activity: result.rows[0],
    });
  } catch (error) {
    console.error("Create activity error:", error);
    res.status(500).json({
      message: "Failed to record farming activity.",
    });
  }
};