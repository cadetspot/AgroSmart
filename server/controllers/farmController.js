
import pool from "../config/db.js";

// GET: Retrieve all farms belonging to the logged-in farmer
export const getMyFarms = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT f.*
       FROM farms f
       JOIN farmer_profiles fp ON f.farmer_id = fp.id
       WHERE fp.user_id = $1
       ORDER BY f.created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      farms: result.rows,
    });
  } catch (error) {
    console.error("Get farms error:", error);
    res.status(500).json({ message: "Failed to retrieve farms." });
  }
};

// POST: Register a new farm
export const createFarm = async (req, res) => {
  try {
    const {
      farmName,
      county,
      subCounty,
      ward,
      locationDescription,
      sizeAcres,
    } = req.body;

    if (!farmName || !county || !sizeAcres) {
      return res.status(400).json({
        message: "Farm name, county and farm size are required.",
      });
    }

    const acres = Number(sizeAcres);

    if (!Number.isFinite(acres) || acres <= 0) {
      return res.status(400).json({
        message: "Farm size must be a number greater than zero.",
      });
    }

    const profile = await pool.query(
      "SELECT id FROM farmer_profiles WHERE user_id = $1",
      [req.user.id]
    );

    if (profile.rows.length === 0) {
      return res.status(404).json({
        message: "Farmer profile not found.",
      });
    }

    const result = await pool.query(
      `INSERT INTO farms
       (farmer_id, farm_name, county, sub_county, ward,
        location_description, size_acres)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        profile.rows[0].id,
        farmName.trim(),
        county.trim(),
        subCounty || null,
        ward || null,
        locationDescription || null,
        acres,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Farm registered successfully.",
      farm: result.rows[0],
    });
  } catch (error) {
    console.error("Create farm error:", error);
    res.status(500).json({ message: "Failed to register farm." });
  }
};
