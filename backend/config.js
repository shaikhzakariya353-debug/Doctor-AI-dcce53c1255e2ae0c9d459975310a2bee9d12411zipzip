import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

// ============================================
// POSTGRES CONNECTION POOL
// ============================================

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
    throw new Error('Missing DATABASE_URL in environment. Provision a Replit PostgreSQL database.');
}

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
    console.error('Unexpected PG pool error:', err);
});

/**
 * Execute a parameterized query.
 * Returns the full pg result object ({ rows, rowCount, ... }).
 */
export async function query(text, params) {
    return pool.query(text, params);
}

// ============================================
// CONFIGURATION OBJECT
// ============================================

export const config = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 5000,
    host: process.env.HOST || '0.0.0.0',

    jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-this-in-production',
    jwtExpiry: process.env.JWT_EXPIRY || '7d',

    sessionSecret: process.env.SESSION_SECRET || 'your-session-secret-change-this',

    corsOrigin: process.env.CORS_ORIGIN || '*',
    allowedOrigins: (process.env.ALLOWED_ORIGINS || '*').split(','),

    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 1000,

    appName: process.env.APP_NAME || 'AI Doctor',
    appUrl: process.env.APP_URL || 'http://localhost:5000',
    appDebug: process.env.APP_DEBUG === 'true',

    features: {
        emailVerification: false,
        twoFactorAuth: false,
        socialLogin: false,
        paymentGateway: false
    },

    pricing: {
        defaultDeliveryCharge: 0,
        minOrderAmount: 100,
        maxOrderAmount: 50000
    }
};

// ============================================
// DATABASE TABLES
// ============================================

export const DB_TABLES = {
    USERS: 'users',
    ANALYSES: 'analyses',
    SYMPTOM_RECORDS: 'symptom_records',
    CART_ITEMS: 'cart_items',
    ORDERS: 'orders',
    ORDER_ITEMS: 'order_items',
    ORDER_ANALYSES: 'order_analyses',
    AUDIT_LOGS: 'audit_logs'
};

// ============================================
// MESSAGES & CONSTANTS
// ============================================

export const ERROR_MESSAGES = {
    INVALID_CREDENTIALS: 'Invalid username or password',
    USER_NOT_FOUND: 'User not found',
    USER_ALREADY_EXISTS: 'Username already exists',
    UNAUTHORIZED: 'Unauthorized access',
    INVALID_TOKEN: 'Invalid or expired token',
    MISSING_FIELDS: 'Missing required fields',
    INVALID_EMAIL: 'Invalid email format',
    WEAK_PASSWORD: 'Password must be at least 8 characters',
    INTERNAL_ERROR: 'Internal server error',
    DATABASE_ERROR: 'Database error occurred',
    INVALID_INPUT: 'Invalid input provided',
    NOT_FOUND: 'Resource not found',
    FORBIDDEN: 'Access forbidden'
};

export const SUCCESS_MESSAGES = {
    SIGNUP_SUCCESS: 'Registration successful',
    LOGIN_SUCCESS: 'Login successful',
    LOGOUT_SUCCESS: 'Logout successful',
    CART_UPDATED: 'Cart updated successfully',
    ORDER_PLACED: 'Order placed successfully',
    ANALYSIS_SAVED: 'Analysis saved successfully',
    USER_UPDATED: 'User profile updated successfully'
};

export const VALIDATION_RULES = {
    USERNAME: {
        minLength: 3,
        maxLength: 50,
        pattern: /^[a-zA-Z0-9_-]+$/,
        message: 'Username must be 3-50 characters, alphanumeric, underscore or hyphen only'
    },
    PASSWORD: {
        minLength: 8,
        maxLength: 128,
        pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
        message: 'Password must be 8+ characters with uppercase, lowercase, and number'
    },
    EMAIL: {
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: 'Invalid email format'
    },
    PHONE: {
        pattern: /^[0-9]{10}$/,
        message: 'Phone number must be 10 digits'
    },
    AGE: {
        minValue: 1,
        maxValue: 150,
        message: 'Age must be between 1 and 150'
    },
    QUANTITY: {
        minValue: 1,
        maxValue: 100,
        message: 'Quantity must be between 1 and 100'
    }
};

export const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INTERNAL_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
};

export default config;
