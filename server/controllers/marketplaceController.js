
import pool from "../config/db.js";

export const getMarketplaceListings = async (req, res) => {
  try {
    const { search, category, county } = req.query;

    let query = `
      SELECT
        l.id AS listing_id,
        l.product_id,
        l.farm_id,
        l.quantity_available,
        l.price_per_unit,
        l.county,
        l.image_url,
        l.status,
        l.created_at,

        p.product_name,
        p.description,
        p.unit,

        c.name AS category_name,

        f.farm_name,

        u.full_name AS seller_name,
        u.phone AS seller_phone

      FROM listings l

      JOIN products p
        ON l.product_id = p.id

      LEFT JOIN categories c
        ON p.category_id = c.id

      LEFT JOIN farms f
        ON l.farm_id = f.id

      JOIN users u
        ON l.seller_id = u.id

      WHERE l.status = 'active'
    `;

    const values = [];
    let parameterIndex = 1;

    if (search) {
      query += `
        AND (
          p.product_name ILIKE $${parameterIndex}
          OR p.description ILIKE $${parameterIndex}
        )
      `;
      values.push(`%${search}%`);
      parameterIndex++;
    }

    if (category) {
      query += ` AND c.id = $${parameterIndex}`;
      values.push(category);
      parameterIndex++;
    }

    if (county) {
      query += ` AND l.county ILIKE $${parameterIndex}`;
      values.push(`%${county}%`);
      parameterIndex++;
    }

    query += ` ORDER BY l.created_at DESC`;

    const result = await pool.query(query, values);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      listings: result.rows,
    });

  } catch (error) {
    console.error("Marketplace error:", error);

    res.status(500).json({
      message: "Failed to retrieve marketplace listings.",
    });
  }
};
