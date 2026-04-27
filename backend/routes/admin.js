import express from 'express';
import { authenticateToken, requireAdmin } from '../utils/token.js';
import {
    listAllUsers,
    listAllOrders,
    listAllAnalyses,
    getAdminStats,
    setUserActive,
    updateOrderStatus,
    getOrderItems
} from '../utils/db.js';
import { HTTP_STATUS, ERROR_MESSAGES, SUCCESS_MESSAGES } from '../config.js';

const router = express.Router();

// All admin endpoints require authenticated admin user
router.use(authenticateToken, requireAdmin);

// GET /api/admin/stats — dashboard stats
router.get('/stats', async (req, res) => {
    try {
        const stats = await getAdminStats();
        res.status(HTTP_STATUS.OK).json({ stats });
    } catch (err) {
        console.error('Admin stats error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

// GET /api/admin/users — list all users
router.get('/users', async (req, res) => {
    try {
        const limit = Math.min(parseInt(req.query.limit) || 100, 500);
        const users = await listAllUsers(limit);
        res.status(HTTP_STATUS.OK).json({ users });
    } catch (err) {
        console.error('Admin list users error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

// PUT /api/admin/users/:id/active — enable/disable user
router.put('/users/:id/active', async (req, res) => {
    try {
        const { isActive } = req.body;
        if (typeof isActive !== 'boolean') {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'isActive (boolean) required' });
        }
        const updated = await setUserActive(req.params.id, isActive);
        if (!updated) {
            return res.status(HTTP_STATUS.NOT_FOUND).json({ error: ERROR_MESSAGES.USER_NOT_FOUND });
        }
        res.status(HTTP_STATUS.OK).json({ message: SUCCESS_MESSAGES.USER_UPDATED, user: updated });
    } catch (err) {
        console.error('Admin set active error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

// GET /api/admin/orders — list all orders
router.get('/orders', async (req, res) => {
    try {
        const limit = Math.min(parseInt(req.query.limit) || 100, 500);
        const orders = await listAllOrders(limit);
        res.status(HTTP_STATUS.OK).json({ orders });
    } catch (err) {
        console.error('Admin list orders error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

// GET /api/admin/orders/:id/items — items for an order
router.get('/orders/:id/items', async (req, res) => {
    try {
        const items = await getOrderItems(req.params.id);
        res.status(HTTP_STATUS.OK).json({ items });
    } catch (err) {
        console.error('Admin order items error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

// PUT /api/admin/orders/:id/status — change order status
router.put('/orders/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
        if (!allowed.includes(status)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                error: `Status must be one of: ${allowed.join(', ')}`
            });
        }
        const updated = await updateOrderStatus(req.params.id, status);
        if (!updated) {
            return res.status(HTTP_STATUS.NOT_FOUND).json({ error: ERROR_MESSAGES.NOT_FOUND });
        }
        res.status(HTTP_STATUS.OK).json({ order: updated });
    } catch (err) {
        console.error('Admin update order status error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

// GET /api/admin/analyses — list all analyses
router.get('/analyses', async (req, res) => {
    try {
        const limit = Math.min(parseInt(req.query.limit) || 100, 500);
        const analyses = await listAllAnalyses(limit);
        res.status(HTTP_STATUS.OK).json({ analyses });
    } catch (err) {
        console.error('Admin list analyses error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

export default router;
