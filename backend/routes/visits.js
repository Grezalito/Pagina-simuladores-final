const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');

const router = express.Router();

// Validation
const visitValidation = [
    body('full_name').trim().notEmpty().withMessage('Nombre requerido'),
    body('institution_type').isIn(['empresa', 'colegio']).withMessage('Tipo de institución requerido'),
    body('institution_name').trim().notEmpty().withMessage('Nombre de institución requerido'),
    body('dni').optional().trim(),
    body('email').optional().trim(),
    body('phone').optional().trim(),
    body('visit_objective').optional().trim(),
    body('observations').optional().trim(),
    body('signed').optional().isBoolean(),
];

// GET /api/visits - List all visits
router.get('/', async (req, res) => {
    try {
        const { limit = 100, offset = 0, search, institution_type } = req.query;

        let queryText = 'SELECT * FROM visits';
        let countQuery = 'SELECT COUNT(*) FROM visits';
        let conditions = [];
        let params = [];
        let paramIdx = 1;

        if (institution_type) {
            conditions.push(`institution_type = $${paramIdx}`);
            params.push(institution_type);
            paramIdx++;
        }
        if (search) {
            conditions.push(`(full_name ILIKE $${paramIdx} OR dni ILIKE $${paramIdx} OR institution_name ILIKE $${paramIdx})`);
            params.push(`%${search}%`);
            paramIdx++;
        }

        if (conditions.length > 0) {
            const where = ' WHERE ' + conditions.join(' AND ');
            queryText += where;
            countQuery += where;
        }

        queryText += ` ORDER BY created_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
        const queryParams = [...params, parseInt(limit), parseInt(offset)];

        const result = await db.query(queryText, queryParams);
        const countResult = await db.query(countQuery, params);

        res.json({
            visits: result.rows,
            total: parseInt(countResult.rows[0].count),
            limit: parseInt(limit),
            offset: parseInt(offset),
        });
    } catch (error) {
        console.error('Error fetching visits:', error);
        res.status(500).json({ error: 'Error al obtener las visitas' });
    }
});

// POST /api/visits - Register new visit
router.post('/', visitValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const {
            full_name, institution_type, institution_name, dni, email, phone,
            visit_objective, observations, signed
        } = req.body;

        const result = await db.query(
            `INSERT INTO visits (full_name, institution_type, institution_name, dni, email, phone, visit_objective, observations, signed)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING *`,
            [full_name, institution_type, institution_name,
                dni || null, email || null, phone || null,
                visit_objective || null, observations || null, signed || false]
        );

        res.status(201).json({
            message: 'Visita registrada exitosamente',
            visit: result.rows[0],
        });
    } catch (error) {
        console.error('Error creating visit:', error);
        res.status(500).json({ error: 'Error al registrar la visita' });
    }
});

// GET /api/visits/export - Export all visits as CSV
router.get('/export', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM visits ORDER BY created_at DESC');
        const visits = result.rows;

        const headers = [
            'ID', 'Nombre Completo', 'Tipo', 'Institución', 'DNI', 'Email', 'Teléfono',
            'Motivo de Visita', 'Observaciones', 'Firmó', 'Fecha Registro'
        ];

        const csvRows = [headers.join(',')];

        for (const v of visits) {
            const row = [
                v.id,
                `"${(v.full_name || '').replace(/"/g, '""')}"`,
                v.institution_type === 'empresa' ? 'Empresa' : 'Colegio',
                `"${(v.institution_name || '').replace(/"/g, '""')}"`,
                `"${(v.dni || '').replace(/"/g, '""')}"`,
                `"${(v.email || '').replace(/"/g, '""')}"`,
                `"${(v.phone || '').replace(/"/g, '""')}"`,
                `"${(v.visit_objective || '').replace(/"/g, '""')}"`,
                `"${(v.observations || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
                v.signed ? 'Sí' : 'No',
                `"${new Date(v.created_at).toLocaleString('es-AR')}"`
            ];
            csvRows.push(row.join(','));
        }

        const csv = '\uFEFF' + csvRows.join('\n');

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=registro_visitas_${new Date().toISOString().slice(0, 10)}.csv`);
        res.send(csv);
    } catch (error) {
        console.error('Error exporting visits:', error);
        res.status(500).json({ error: 'Error al exportar las visitas' });
    }
});

module.exports = router;
