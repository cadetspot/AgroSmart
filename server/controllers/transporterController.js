
import pool from "../config/db.js";

// Get deliveries assigned to the logged-in transporter
export const getAssignedDeliveries = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         d.id AS delivery_id,
         d.order_id,
         d.pickup_location,
         d.delivery_location,
         d.delivery_status,
         d.estimated_delivery,
         d.delivered_at,
         d.created_at,
         o.order_number,
         o.total_amount,
         buyer.full_name AS buyer_name,
         buyer.phone AS buyer_phone
       FROM deliveries d
       JOIN orders o ON o.id = d.order_id
       JOIN users buyer ON buyer.id = o.buyer_id
       JOIN transporter_profiles tp
         ON tp.id = d.transporter_id
       WHERE tp.user_id = $1
       ORDER BY d.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      deliveries: result.rows
    });

  } catch (error) {
    console.error("Get assigned deliveries error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve assigned deliveries."
    });
  }
};


// Update delivery progress

export const updateDeliveryStatus = async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { status } = req.body;

    const validTransitions = {
      assigned: "picked_up",
      picked_up: "in_transit",
      in_transit: "delivered"
    };

    if (!status || !Object.values(validTransitions).includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery status."
      });
    }

    // Verify delivery ownership
    const currentResult = await pool.query(
      `SELECT d.delivery_status
       FROM deliveries d
       JOIN transporter_profiles tp
         ON tp.id = d.transporter_id
       WHERE d.id = $1
         AND tp.user_id = $2`,
      [deliveryId, req.user.id]
    );

    if (currentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Assigned delivery not found."
      });
    }

    const currentStatus = currentResult.rows[0].delivery_status;

    if (validTransitions[currentStatus] !== status) {
      return res.status(400).json({
        success: false,
        message: `Cannot change delivery status from ${currentStatus} to ${status}.`
      });
    }

    // Update delivery status
    const result = await pool.query(
      `UPDATE deliveries d
       SET delivery_status = $1::varchar,
           delivered_at = CASE
             WHEN $1::varchar = 'delivered'
             THEN CURRENT_TIMESTAMP
             ELSE delivered_at
           END
       FROM transporter_profiles tp
       WHERE d.id = $2
         AND d.transporter_id = tp.id
         AND tp.user_id = $3
         AND d.delivery_status = $4
       RETURNING d.*`,
      [status, deliveryId, req.user.id, currentStatus]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: "Delivery status changed. Refresh and try again."
      });
    }

    res.json({
      success: true,
      message: "Delivery status updated successfully.",
      delivery: result.rows[0]
    });

  } catch (error) {
    console.error("Update delivery status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update delivery status."
    });
  }
};
