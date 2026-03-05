const express = require('express');
const { body, validationResult, query } = require('express-validator');
const db = require('../db');

const router = express.Router();

// Validation middleware
const reviewValidation = [
    body('company_name')
        .trim()
        .notEmpty()
        .withMessage('El nombre de la empresa es requerido')
        .isLength({ max: 255 })
        .withMessage('El nombre de la empresa es demasiado largo'),
    body('simulator_id')
        .trim()
        .notEmpty()
        .withMessage('El ID del simulador es requerido'),
    body('rating')
        .isInt({ min: 1, max: 5 })
        .withMessage('La calificación debe ser un número entre 1 y 5'),
    body('comment')
        .optional()
        .trim()
        .isLength({ max: 2000 })
        .withMessage('El comentario es demasiado largo'),
    body('visit_date')
        .optional()
        .isISO8601()
        .withMessage('Fecha de visita inválida'),
];

// GET /api/reviews - Get all reviews with optional filters
router.get('/', [
    query('simulator_id').optional().trim(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('offset').optional().isInt({ min: 0 }).toInt(),
], async (req, res) => {
    try {
        const { simulator_id, limit = 50, offset = 0 } = req.query;

        let queryText = 'SELECT * FROM reviews';
        let queryParams = [];

        if (simulator_id) {
            queryText += ' WHERE simulator_id = $1';
            queryParams.push(simulator_id);
            queryText += ' ORDER BY created_at DESC LIMIT $2 OFFSET $3';
            queryParams.push(limit, offset);
        } else {
            queryText += ' ORDER BY created_at DESC LIMIT $1 OFFSET $2';
            queryParams.push(limit, offset);
        }

        const result = await db.query(queryText, queryParams);

        // Get total count
        let countQuery = 'SELECT COUNT(*) FROM reviews';
        let countParams = [];
        if (simulator_id) {
            countQuery += ' WHERE simulator_id = $1';
            countParams.push(simulator_id);
        }
        const countResult = await db.query(countQuery, countParams);

        res.json({
            reviews: result.rows,
            total: parseInt(countResult.rows[0].count),
            limit,
            offset,
        });
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ error: 'Error al obtener las reseñas' });
    }
});

// GET /api/reviews/:id - Get single review
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('SELECT * FROM reviews WHERE id = $1', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Reseña no encontrada' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching review:', error);
        res.status(500).json({ error: 'Error al obtener la reseña' });
    }
});

// POST /api/reviews - Create new review
router.post('/', reviewValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { company_name, simulator_id, rating, comment, visit_date } = req.body;

        const result = await db.query(
            `INSERT INTO reviews (company_name, simulator_id, rating, comment, visit_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [company_name, simulator_id, rating, comment || null, visit_date || null]
        );

        res.status(201).json({
            message: 'Reseña creada exitosamente',
            review: result.rows[0],
        });
    } catch (error) {
        console.error('Error creating review:', error);
        res.status(500).json({ error: 'Error al crear la reseña' });
    }
});

// GET /api/reviews/stats/:simulator_id - Get statistics for a simulator
router.get('/stats/:simulator_id', async (req, res) => {
    try {
        const { simulator_id } = req.params;

        const result = await db.query(
            `SELECT 
        COUNT(*) as total_reviews,
        AVG(rating) as average_rating,
        COUNT(CASE WHEN rating = 5 THEN 1 END) as five_stars,
        COUNT(CASE WHEN rating = 4 THEN 1 END) as four_stars,
        COUNT(CASE WHEN rating = 3 THEN 1 END) as three_stars,
        COUNT(CASE WHEN rating = 2 THEN 1 END) as two_stars,
        COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
       FROM reviews
       WHERE simulator_id = $1`,
            [simulator_id]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
});

module.exports = router;
