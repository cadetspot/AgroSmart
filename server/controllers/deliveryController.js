
import pool from "../config/db.js";

// Get confirmed orders that do not yet have deliveries
export const getConfirmedOrdersForDelivery = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         o.id AS order_id,
         o.order_number,
         o.total_amount,
         o.delivery_address,
         o.created_at,
         buyer.full_name AS buyer_name,
         buyer.phone AS buyer_phone
       FROM orders o
       JOIN users buyer ON buyer.id = o.buyer_id
       WHERE o.status = 'confirmed'
         AND EXISTS (
           SELECT 1
           FROM order_items oi
           JOIN listings l ON l.id = oi.listing_id
           WHERE oi.order_id = o.id
             AND l.seller_id = $1
         )
         AND NOT EXISTS (
           SELECT 1
           FROM deliveries d
           WHERE d.order_id = o.id
         )
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      orders: result.rows
    });

  } catch (error) {
    console.error("Get confirmed orders for delivery error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve confirmed orders."
    });
  }
};

// Create delivery for a confirmed order
export const createDelivery = async (req, res) => {
  try {
    const { orderId, pickupLocation, deliveryLocation, estimatedDelivery } = req.body;

    if (!orderId || !pickupLocation || !deliveryLocation) {
      return res.status(400).json({
        success: false,
        message: "Order, pickup location and delivery location are required."
      });
    }

    const orderResult = await pool.query(
      `SELECT o.id, o.status
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       JOIN listings l ON l.id = oi.listing_id
       WHERE o.id = $1
         AND l.seller_id = $2
       GROUP BY o.id, o.status`,
      [orderId, req.user.id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found for this farmer."
      });
    }

    if (orderResult.rows[0].status !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Only confirmed orders can be scheduled for delivery."
      });
    }

    const existing = await pool.query(
      "SELECT id FROM deliveries WHERE order_id = $1",
      [orderId]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "A delivery already exists for this order."
      });
    }

    const result = await pool.query(
      `INSERT INTO deliveries
       (order_id, pickup_location, delivery_location,
        estimated_delivery, delivery_status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING *`,
      [
        orderId,
        pickupLocation,
        deliveryLocation,
        estimatedDelivery || null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Delivery created successfully.",
      delivery: result.rows[0]
    });

  } catch (error) {
    console.error("Create delivery error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create delivery."
    });
  }
};


// Get deliveries for farmer's orders
export const getFarmerDeliveries = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         d.*,
         o.order_number,
         o.total_amount,
         buyer.full_name AS buyer_name,
         buyer.phone AS buyer_phone
       FROM deliveries d
       JOIN orders o ON o.id = d.order_id
       JOIN users buyer ON buyer.id = o.buyer_id
       WHERE EXISTS (
         SELECT 1
         FROM order_items oi
         JOIN listings l ON l.id = oi.listing_id
         WHERE oi.order_id = o.id
           AND l.seller_id = $1
       )
       ORDER BY d.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      deliveries: result.rows
    });

  } catch (error) {
    console.error("Get farmer deliveries error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve deliveries."
    });
  }
};


// Get all registered transporters
export const getAvailableTransporters = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         tp.id AS transporter_id,
         tp.user_id,
         tp.company_name,
         tp.vehicle_type,
         tp.registration_number,
         u.full_name,
         u.phone,
         u.email
       FROM transporter_profiles tp
       JOIN users u ON u.id = tp.user_id
       WHERE u.is_active = true
       ORDER BY tp.company_name ASC`
    );

    res.json({
      success: true,
      transporters: result.rows
    });

  } catch (error) {
    console.error("Get transporters error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve transporters."
    });
  }
};


// Assign a transporter to a delivery
export const assignTransporter = async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { transporterId } = req.body;

    if (!transporterId) {
      return res.status(400).json({
        success: false,
        message: "Please select a transporter."
      });
    }

    // Confirm that the transporter exists
    const transporter = await pool.query(
      `SELECT id
       FROM transporter_profiles
       WHERE id = $1`,
      [transporterId]
    );

    if (transporter.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Transporter not found."
      });
    }

    // Assign only if the delivery belongs to this farmer
    // and has not already been assigned
    const result = await pool.query(
      `UPDATE deliveries d
       SET transporter_id = $1,
           delivery_status = 'assigned'
       WHERE d.id = $2
         AND d.transporter_id IS NULL
         AND d.delivery_status = 'pending'
         AND EXISTS (
           SELECT 1
           FROM orders o
           JOIN order_items oi ON oi.order_id = o.id
           JOIN listings l ON l.id = oi.listing_id
           WHERE o.id = d.order_id
             AND l.seller_id = $3
         )
       RETURNING d.*`,
      [transporterId, deliveryId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: "Delivery not found, already assigned, or not available for assignment."
      });
    }

    res.json({
      success: true,
      message: "Transporter assigned successfully.",
      delivery: result.rows[0]
    });

  } catch (error) {
    console.error("Assign transporter error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to assign transporter."
    });
  }
};
