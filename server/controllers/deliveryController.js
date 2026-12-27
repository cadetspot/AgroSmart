
import pool from "../config/db.js";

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
