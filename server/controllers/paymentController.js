
import pool from "../config/db.js";

// Record a buyer payment
export const createPayment = async (req, res) => {
  const client = await pool.connect();

  try {
    const { orderId, paymentMethod, transactionReference } = req.body;
    const payerId = req.user.id;

  const allowedMethods = ["mpesa", "bank", "cash"];

    if (!orderId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Order ID and payment method are required."
      });
    }

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method."
      });
    }

    await client.query("BEGIN");

    // Verify that the order belongs to this buyer
    const orderResult = await client.query(
      `SELECT id, total_amount, status
       FROM orders
       WHERE id = $1 AND buyer_id = $2
       FOR UPDATE`,
      [orderId, payerId]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    const order = orderResult.rows[0];

    if (order.status === "cancelled") {
      await client.query("ROLLBACK");
      return res.status(400).json({
        success: false,
        message: "You cannot pay for a cancelled order."
      });
    }

    // Prevent duplicate pending or completed payments
    const existingPayment = await client.query(
      `SELECT id
       FROM payments
       WHERE order_id = $1
       AND status IN ('pending', 'completed')
       LIMIT 1`,
      [orderId]
    );

    if (existingPayment.rows.length > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        success: false,
        message: "A payment has already been recorded for this order."
      });
    }

    const result = await client.query(
      `INSERT INTO payments
       (order_id, payer_id, amount, payment_method,
        transaction_reference, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [
        orderId,
        payerId,
        order.total_amount,
        paymentMethod,
        transactionReference || null
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Payment recorded successfully. Awaiting confirmation.",
      payment: result.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create payment error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to record payment."
    });
  } finally {
    client.release();
  }
};

// Get buyer payment history

export const getMyPayments = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         o.id AS order_id,
         o.order_number,
         o.total_amount AS amount,
         o.created_at AS order_date,
         p.id AS payment_id,
         p.payment_method,
         p.transaction_reference,
         p.paid_at,
         p.created_at AS payment_date,
         CASE
           WHEN p.id IS NULL THEN 'unpaid'
           ELSE p.status
         END AS status
       FROM orders o
       LEFT JOIN LATERAL (
         SELECT *
         FROM payments
         WHERE order_id = o.id
           AND payer_id = o.buyer_id
         ORDER BY created_at DESC, id DESC
         LIMIT 1
       ) p ON true
       WHERE o.buyer_id = $1
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      payments: result.rows
    });

  } catch (error) {
    console.error("Get payments error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve payment history."
    });
  }
};

