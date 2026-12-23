
import pool from "../config/db.js";

// GET: Retrieve product categories
export const getCategories = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, description
       FROM categories
       ORDER BY name ASC`
    );

    res.status(200).json({
      success: true,
      categories: result.rows,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({
      message: "Failed to retrieve product categories.",
    });
  }
};

// GET: Retrieve listings belonging to the logged-in farmer
export const getMyListings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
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
         f.farm_name
       FROM listings l
       JOIN products p ON l.product_id = p.id
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN farms f ON l.farm_id = f.id
       WHERE l.seller_id = $1
       ORDER BY l.created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      listings: result.rows,
    });
  } catch (error) {
    console.error("Get listings error:", error);
    res.status(500).json({
      message: "Failed to retrieve your product listings.",
    });
  }
};

// POST: Create a product and publish its listing
export const createProductListing = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      productName,
      categoryId,
      description,
      unit,
      farmId,
      quantityAvailable,
      pricePerUnit,
      county,
      imageUrl,
    } = req.body;

    if (
      !productName?.trim() ||
      !unit?.trim() ||
      !county?.trim() ||
      quantityAvailable === undefined ||
      pricePerUnit === undefined
    ) {
      return res.status(400).json({
        message: "Product name, unit, county, quantity and price are required.",
      });
    }

    const quantity = Number(quantityAvailable);
    const price = Number(pricePerUnit);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be greater than zero.",
      });
    }

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        message: "Price must be greater than zero.",
      });
    }

    // Confirm farm ownership if a farm was selected
    if (farmId) {
      const farm = await client.query(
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
    }

    await client.query("BEGIN");

    // Save product information
    const productResult = await client.query(
      `INSERT INTO products
       (category_id, product_name, description, unit)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        categoryId || null,
        productName.trim(),
        description?.trim() || null,
        unit.trim(),
      ]
    );

    const product = productResult.rows[0];

    // Publish product listing
    const listingResult = await client.query(
      `INSERT INTO listings
       (seller_id, product_id, farm_id, quantity_available,
        price_per_unit, county, image_url, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'active')
       RETURNING *`,
      [
        req.user.id,
        product.id,
        farmId || null,
        quantity,
        price,
        county.trim(),
        imageUrl?.trim() || null,
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Product successfully published to the marketplace.",
      product,
      listing: listingResult.rows[0],
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create product listing error:", error);

    res.status(500).json({
      message: "Failed to publish product listing.",
    });
  } finally {
    client.release();
  }
};
