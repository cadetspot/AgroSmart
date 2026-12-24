
import pool from "../config/db.js";
import crypto from "crypto";

export const createOrder = async (req, res) => {
  const client = await pool.connect();

  try {
    const { listingId, quantity, deliveryAddress } = req.body;

    const buyerId = req.user.id;
    const requestedQuantity = Number(quantity);
    const requestedListingId = Number(listingId);

    if (
      !Number.isInteger(requestedListingId) ||
      requestedListingId <= 0 ||
      !Number.isFinite(requestedQuantity) ||
      requestedQuantity <= 0
    ) {
      return res.status(400).json({
        message: "Enter a valid product and quantity."
      });
    }

    if (
      deliveryAddress !== undefined &&
      (typeof deliveryAddress !== "string" || deliveryAddress.trim().length === 0)
    ) {
      return res.status(400).json({
        message: "Delivery address must be valid."
      });
    }

    await client.query("BEGIN");

    // Verify buyer profile
    const buyer = await client.query(
      `SELECT id
       FROM buyer_profiles
       WHERE user_id = $1`,
      [buyerId]
    );

    if (buyer.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        message: "Buyer profile not found."
      });
    }

    // Lock listing to prevent simultaneous overselling
    const listingResult = await client.query(
      `SELECT id, seller_id, quantity_available, price_per_unit, status
       FROM listings
       WHERE id = $1
       FOR UPDATE`,
      [requestedListingId]
    );

    if (listingResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Product listing not found."
      });
    }

    const listing = listingResult.rows[0];

    if (listing.status !== "active") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: "This product is no longer available."
      });
    }

    if (String(listing.seller_id) === String(buyerId)) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: "You cannot order your own product."
      });
    }

    if (requestedQuantity > Number(listing.quantity_available)) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: "Requested quantity exceeds available stock."
      });
    }

    const unitPrice = Number(listing.price_per_unit);
    const subtotal = Number(
      (unitPrice * requestedQuantity).toFixed(2)
    );

    const orderNumber = `AGR-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    // Create order
    const orderResult = await client.query(
      `INSERT INTO orders
       (buyer_id, order_number, total_amount, status, delivery_address)
       VALUES ($1, $2, $3, 'pending', $4)
       RETURNING *`,
      [
        buyerId,
        orderNumber,
        subtotal,
        deliveryAddress?.trim() || null
      ]
    );

    const order = orderResult.rows[0];

    // Create order item
    const itemResult = await client.query(
      `INSERT INTO order_items
       (order_id, listing_id, quantity, unit_price, subtotal)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        order.id,
        requestedListingId,
        requestedQuantity,
        unitPrice,
        subtotal
      ]
    );

    // Reduce available stock
    await client.query(
      `UPDATE listings
       SET quantity_available = quantity_available - $1,
           status = CASE
             WHEN quantity_available - $1 = 0 THEN 'sold'
             ELSE status
           END,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [requestedQuantity, requestedListingId]
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
      item: itemResult.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create order error:", error);

    res.status(500).json({
      message: "Failed to place order."
    });

  } finally {
    client.release();
  }
};


export const getMyOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         o.id,
         o.order_number,
         o.total_amount,
         o.status,
         o.delivery_address,
         o.created_at,

         COALESCE(
           json_agg(
             json_build_object(
               'order_item_id', oi.id,
               'listing_id', oi.listing_id,
               'product_name', p.product_name,
               'quantity', oi.quantity,
               'unit_price', oi.unit_price,
               'subtotal', oi.subtotal,
               'unit', p.unit,
               'seller_name', u.full_name
             )
             ORDER BY oi.id
           ) FILTER (WHERE oi.id IS NOT NULL),
           '[]'::json
         ) AS items

       FROM orders o

       LEFT JOIN order_items oi
         ON o.id = oi.order_id

       LEFT JOIN listings l
         ON oi.listing_id = l.id

       LEFT JOIN products p
         ON l.product_id = p.id

       LEFT JOIN users u
         ON l.seller_id = u.id

       WHERE o.buyer_id = $1

       GROUP BY o.id

       ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      orders: result.rows,
    });

  } catch (error) {
    console.error("Get my orders error:", error);

    res.status(500).json({
      message: "Failed to retrieve your orders.",
    });
  }
};

 