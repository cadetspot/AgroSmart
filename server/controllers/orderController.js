
import pool from "../config/db.js";
import crypto from "crypto";

export const createOrder = async (req, res) => {
  const client = await pool.connect();

  try {
    const { listingId,
       quantity, 
       deliveryAddress,
       paymentMethod,
       transactionReference 
      } = req.body;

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

    const allowedPaymentMethods = ["mpesa", "bank", "cash"];

if (!allowedPaymentMethods.includes(paymentMethod)) {
  return res.status(400).json({
    message: "Select a valid payment method."
  });
}

if (
  transactionReference !== undefined &&
  typeof transactionReference !== "string"
) {
  return res.status(400).json({
    message: "Transaction reference must be valid."
  });
}

    await client.query("BEGIN");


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

    // Create pending payment automatically
   const paymentResult = await client.query(
  `INSERT INTO payments
   (order_id, payer_id, amount, payment_method,
    transaction_reference, status)
   VALUES ($1, $2, $3, $4, $5, 'pending')
   RETURNING *`,
  [
    order.id,
    buyerId,
    subtotal,
    paymentMethod,
    transactionReference?.trim() || null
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
  message: "Order and payment recorded successfully.",
  order,
  item: itemResult.rows[0],
  payment: paymentResult.rows[0]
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

         (
  SELECT p.payment_method
  FROM payments p
  WHERE p.order_id = o.id
    AND p.payer_id = o.buyer_id
  ORDER BY p.created_at DESC, p.id DESC
  LIMIT 1
) AS payment_method,

(
  SELECT p.transaction_reference
  FROM payments p
  WHERE p.order_id = o.id
    AND p.payer_id = o.buyer_id
  ORDER BY p.created_at DESC, p.id DESC
  LIMIT 1
) AS transaction_reference,

(
  SELECT p.status
  FROM payments p
  WHERE p.order_id = o.id
    AND p.payer_id = o.buyer_id
  ORDER BY p.created_at DESC, p.id DESC
  LIMIT 1
) AS payment_status,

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


export const getSellerOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         o.id,
         o.order_number,
         o.total_amount,
         o.status,
         o.delivery_address,
         o.created_at,

         buyer.full_name AS buyer_name,
         buyer.phone AS buyer_phone,

         COALESCE(
           json_agg(
             json_build_object(
               'order_item_id', oi.id,
               'listing_id', l.id,
               'product_name', p.product_name,
               'quantity', oi.quantity,
               'unit_price', oi.unit_price,
               'subtotal', oi.subtotal,
               'unit', p.unit
             )
             ORDER BY oi.id
           ) FILTER (WHERE oi.id IS NOT NULL),
           '[]'::json
         ) AS items

       FROM orders o

       JOIN users buyer
         ON o.buyer_id = buyer.id

       JOIN order_items oi
         ON o.id = oi.order_id

       JOIN listings l
         ON oi.listing_id = l.id

       JOIN products p
         ON l.product_id = p.id

       WHERE l.seller_id = $1

       GROUP BY o.id, buyer.full_name, buyer.phone

       ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      orders: result.rows,
    });

  } catch (error) {
    console.error("Get seller orders error:", error);

    res.status(500).json({
      message: "Failed to retrieve incoming orders.",
    });
  }
};



export const updateSellerOrderStatus = async (req, res) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const orderId = Number(req.params.orderId);
    const status = req.body?.status?.trim().toLowerCase();

    const allowedStatuses = [
      "confirmed",
      "processing",
      "completed",
      "cancelled",
    ];

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status.",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    // Lock the order while processing the update.
    const orderResult = await client.query(
      `SELECT id, status
       FROM orders
       WHERE id = $1
       FOR UPDATE`,
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        message: "Order not found.",
      });
    }

    const order = orderResult.rows[0];
    const currentStatus = order.status.toLowerCase();

    // Retrieve and lock all listings belonging to this order.
    const itemsResult = await client.query(
      `SELECT
         oi.id AS order_item_id,
         oi.quantity,
         l.id AS listing_id,
         l.seller_id
       FROM order_items oi
       JOIN listings l ON oi.listing_id = l.id
       WHERE oi.order_id = $1
       ORDER BY l.id
       FOR UPDATE OF l`,
      [orderId]
    );

    const items = itemsResult.rows;

    // Only the seller of every item can update the whole order.
    if (
      items.length === 0 ||
      items.some(
        (item) => String(item.seller_id) !== String(req.user.id)
      )
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(403).json({
        message: "You are not authorized to update this order.",
      });
    }

    // Validate the status transition.
    const validTransition =
      (currentStatus === "pending" &&
        ["confirmed", "cancelled"].includes(status)) ||
      (currentStatus === "confirmed" &&
        ["processing", "cancelled"].includes(status)) ||
      (currentStatus === "processing" &&
        status === "completed");

    if (!validTransition) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        message: `Cannot change order from ${currentStatus} to ${status}.`,
      });
    }

    // Restore stock when a cancellable order is cancelled.
    if (status === "cancelled") {
      for (const item of items) {
        await client.query(
          `UPDATE listings
           SET quantity_available = quantity_available + $1,
               status = 'active',
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $2`,
          [item.quantity, item.listing_id]
        );
      }
    }

    const updatedOrder = await client.query(
      `UPDATE orders
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, orderId]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    res.status(200).json({
      success: true,
      message:
        status === "cancelled"
          ? "Order cancelled and product stock restored."
          : `Order status updated to ${status}.`,
      order: updatedOrder.rows[0],
    });

 } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("ORDER STATUS ERROR:", error.message);
    console.error(error.stack);

    res.status(500).json({
      message: "Failed to update order status.",
      error: error.message,
    });

  } finally {
    client.release();
  }
};
