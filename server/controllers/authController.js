
import pool from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const allowedRoles = [
    "farmer",
    "buyer",
    "supplier",
    "transporter",
    "expert"
];

export const register = async (req, res) => {
    const {
        fullName,
        email,
        phone,
        password,
        role,
        businessName,
        vehicleType,
        organizationName,
        companyName,
        registrationNumber
    } = req.body;

    if (!fullName || !email || !phone || !password || !role) {
        return res.status(400).json({
            message: "All required fields must be provided."
        });
    }

    if (!allowedRoles.includes(role)) {
        return res.status(400).json({
            message: "Invalid account role."
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must contain at least 8 characters."
        });
    }

    if (role === "supplier" && !businessName?.trim()) {
        return res.status(400).json({
            message: "Business name is required for suppliers."
        });
    }

    if (role === "transporter") {
    if (
        !companyName?.trim() ||
        !vehicleType?.trim() ||
        !registrationNumber?.trim()
    ) {
        return res.status(400).json({
            message: "Company name, vehicle type and registration number are required for transporters."
        });
    }
}

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await client.query(
            `SELECT id FROM users
             WHERE email = $1 OR phone = $2`,
            [normalizedEmail, phone.trim()]
        );

        if (existingUser.rows.length > 0) {
            await client.query("ROLLBACK");

            return res.status(409).json({
                message: "Email or phone number is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const userResult = await client.query(
            `INSERT INTO users
             (full_name, email, phone, password_hash)
             VALUES ($1, $2, $3, $4)
             RETURNING id, full_name, email, phone`,
            [
                fullName.trim(),
                normalizedEmail,
                phone.trim(),
                hashedPassword
            ]
        );

        const user = userResult.rows[0];

        const roleResult = await client.query(
            "SELECT id FROM roles WHERE name = $1",
            [role]
        );

        if (roleResult.rows.length === 0) {
            throw new Error("Selected role does not exist.");
        }

        await client.query(
            `INSERT INTO user_roles (user_id, role_id)
             VALUES ($1, $2)`,
            [user.id, roleResult.rows[0].id]
        );

        // Create role-specific profiles.
        if (role === "farmer") {
            await client.query(
                `INSERT INTO farmer_profiles (user_id)
                 VALUES ($1)`,
                [user.id]
            );
        }

        if (role === "buyer") {
            await client.query(
                `INSERT INTO buyer_profiles
                 (user_id, organization_name)
                 VALUES ($1, $2)`,
                [user.id, organizationName || null]
            );
        }

        if (role === "supplier") {
            await client.query(
                `INSERT INTO supplier_profiles
                 (user_id, business_name)
                 VALUES ($1, $2)`,
                [user.id, businessName.trim()]
            );
        }

        if (role === "transporter") {
    await client.query(
        `INSERT INTO transporter_profiles
         (user_id, company_name, vehicle_type, registration_number)
         VALUES ($1, $2, $3, $4)`,
        [
            user.id,
            companyName.trim(),
            vehicleType.trim(),
            registrationNumber.trim().toUpperCase()
        ]
    );
}

        await client.query("COMMIT");

        return res.status(201).json({
            message: "Account registered successfully.",
            user
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Registration failed."
        });

    } finally {
        client.release();
    }
};


// USER LOGIN
export const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required."
        });
    }

    try {
        const result = await pool.query(
            `SELECT
                u.id,
                u.full_name,
                u.email,
                u.phone,
                u.password_hash,
                u.is_active,
                COALESCE(
                    ARRAY_AGG(r.name) FILTER (WHERE r.name IS NOT NULL),
                    ARRAY[]::VARCHAR[]
                ) AS roles
             FROM users u
             LEFT JOIN user_roles ur ON u.id = ur.user_id
             LEFT JOIN roles r ON ur.role_id = r.id
             WHERE u.email = $1
             GROUP BY u.id`,
            [email.trim().toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = result.rows[0];

        if (!user.is_active) {
            return res.status(403).json({
                message: "This account has been deactivated."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured.");
        }

        const token = jwt.sign(
            {
                email: user.email,
                roles: user.roles
            },
            process.env.JWT_SECRET,
            {
                subject: String(user.id),
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        return res.json({
            message: "Login successful.",
            token,
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email,
                phone: user.phone,
                roles: user.roles
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Login failed."
        });
    }
};
