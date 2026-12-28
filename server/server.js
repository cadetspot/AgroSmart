
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import farmRoutes from "./routes/farmRoutes.js";
import cropRoutes from "./routes/cropRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import marketplaceRoutes from "./routes/marketplaceRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import sellerOrderRoutes from "./routes/sellerOrderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";
import transporterRoutes from "./routes/transporterRoutes.js";
dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({
    origin: "http://localhost:5173"
}));
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
    res.json({
        message: "AgroSmart API is running successfully!"
    });
});



app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        res.json({
            message: "PostgreSQL connected successfully!",
            time: result.rows[0].current_time
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/farms", farmRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/products", productRoutes);
app.use("/api/marketplace", marketplaceRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/seller/orders", sellerOrderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/deliveries", deliveryRoutes);
app.use("/api/transporter", transporterRoutes);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`AgroSmart server running on port ${PORT}`);
});
