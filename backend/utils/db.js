import { query } from '../config.js';

// Helper: build "INSERT ... RETURNING *" from a plain object
function buildInsert(table, obj) {
    const keys = Object.keys(obj);
    const values = keys.map(k => obj[k]);
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
    const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders}) RETURNING *`;
    return { sql, values };
}

// Helper: build "UPDATE ... SET ... WHERE id = $N RETURNING *"
function buildUpdate(table, obj, idColumn = 'id') {
    const keys = Object.keys(obj).filter(k => obj[k] !== undefined);
    const values = keys.map(k => obj[k]);
    const setClause = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
    const sql = `UPDATE ${table} SET ${setClause} WHERE ${idColumn} = $${keys.length + 1} RETURNING *`;
    return { sql, values };
}

// ============================================
// USER OPERATIONS
// ============================================

export async function getUserByUsername(username) {
    const { rows } = await query(
        'SELECT * FROM users WHERE username = $1 LIMIT 1',
        [username]
    );
    return rows[0] || null;
}

export async function getUserByEmail(email) {
    const { rows } = await query(
        'SELECT * FROM users WHERE email = $1 LIMIT 1',
        [email.toLowerCase()]
    );
    return rows[0] || null;
}

export async function getUserById(userId) {
    const { rows } = await query(
        'SELECT * FROM users WHERE id = $1 LIMIT 1',
        [userId]
    );
    return rows[0] || null;
}

export async function createUser(userData) {
    const { sql, values } = buildInsert('users', userData);
    const { rows } = await query(sql, values);
    return rows[0];
}

export async function updateUser(userId, updateData) {
    const { sql, values } = buildUpdate('users', updateData);
    const { rows } = await query(sql, [...values, userId]);
    return rows[0];
}

// ============================================
// ANALYSIS OPERATIONS
// ============================================

export async function saveAnalysis(analysisData) {
    // JSONB columns need to be stringified for parameterized queries
    const data = { ...analysisData };
    for (const k of ['symptoms', 'diagnosis_results', 'recommended_medicines', 'home_remedies']) {
        if (data[k] !== undefined && data[k] !== null && typeof data[k] !== 'string') {
            data[k] = JSON.stringify(data[k]);
        }
    }
    const { sql, values } = buildInsert('analyses', data);
    const { rows } = await query(sql, values);
    return rows[0];
}

export async function getUserAnalyses(userId, limit = 10) {
    const { rows } = await query(
        'SELECT * FROM analyses WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
        [userId, limit]
    );
    return rows;
}

export async function getAnalysisByIdForUser(analysisId, userId) {
    const { rows } = await query(
        'SELECT * FROM analyses WHERE id = $1 AND user_id = $2 LIMIT 1',
        [analysisId, userId]
    );
    return rows[0] || null;
}

// ============================================
// CART OPERATIONS
// ============================================

export async function getCartItems(userId) {
    const { rows } = await query(
        'SELECT * FROM cart_items WHERE user_id = $1 ORDER BY added_at DESC',
        [userId]
    );
    return rows;
}

export async function addToCart(cartItem) {
    const { sql, values } = buildInsert('cart_items', cartItem);
    const { rows } = await query(sql, values);
    return rows[0];
}

export async function updateCartItem(cartItemId, updateData) {
    const { sql, values } = buildUpdate('cart_items', updateData);
    const { rows } = await query(sql, [...values, cartItemId]);
    return rows[0];
}

export async function removeCartItem(cartItemId) {
    await query('DELETE FROM cart_items WHERE id = $1', [cartItemId]);
    return true;
}

export async function clearCart(userId) {
    await query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
    return true;
}

export async function getCartTotal(userId) {
    const items = await getCartItems(userId);
    return items.reduce((total, item) => total + Number(item.quantity) * Number(item.price_per_unit), 0);
}

// ============================================
// ORDER OPERATIONS
// ============================================

export async function createOrder(orderData) {
    const { sql, values } = buildInsert('orders', orderData);
    const { rows } = await query(sql, values);
    return rows[0];
}

export async function getUserOrders(userId, limit = 20) {
    const { rows } = await query(
        'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
        [userId, limit]
    );
    return rows;
}

export async function getOrderById(orderId) {
    const { rows } = await query(
        'SELECT * FROM orders WHERE id = $1 LIMIT 1',
        [orderId]
    );
    return rows[0] || null;
}

export async function getOrderItems(orderId) {
    const { rows } = await query(
        'SELECT * FROM order_items WHERE order_id = $1',
        [orderId]
    );
    return rows;
}

export async function createOrderItems(orderItems) {
    if (!orderItems || orderItems.length === 0) return [];
    const created = [];
    for (const item of orderItems) {
        const { sql, values } = buildInsert('order_items', item);
        const { rows } = await query(sql, values);
        created.push(rows[0]);
    }
    return created;
}

export async function updateOrderStatus(orderId, status) {
    const { rows } = await query(
        'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
        [status, orderId]
    );
    return rows[0];
}

// ============================================
// AUDIT LOG OPERATIONS
// ============================================

export async function logAuditEvent(auditData) {
    const data = { ...auditData };
    for (const k of ['old_values', 'new_values']) {
        if (data[k] !== undefined && data[k] !== null && typeof data[k] !== 'string') {
            data[k] = JSON.stringify(data[k]);
        }
    }
    const { sql, values } = buildInsert('audit_logs', data);
    await query(sql, values);
    return true;
}

export default {
    getUserByUsername,
    getUserByEmail,
    getUserById,
    createUser,
    updateUser,
    saveAnalysis,
    getUserAnalyses,
    getAnalysisByIdForUser,
    getCartItems,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    getCartTotal,
    createOrder,
    getUserOrders,
    getOrderById,
    getOrderItems,
    createOrderItems,
    updateOrderStatus,
    logAuditEvent
};
