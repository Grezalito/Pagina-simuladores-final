const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const ExcelJS = require('exceljs');

const router = express.Router();

// Validation
const visitValidation = [
    body('full_name').trim().notEmpty().withMessage('Nombre requerido'),
    body('institution_type').isIn(['empresa', 'colegio', 'gubernamental', 'camaras', 'privado', 'educacion', 'sindicato', 'instituciones']).withMessage('Tipo de institución requerido'),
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

// GET /api/visits/export - Export all visits as Excel
router.get('/export', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM visits ORDER BY created_at DESC');
        const visits = result.rows;

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Registros');

        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Nombre Completo', key: 'full_name', width: 25 },
            { header: 'Tipo', key: 'type', width: 30 },
            { header: 'Institución', key: 'institution', width: 25 },
            { header: 'DNI', key: 'dni', width: 15 },
            { header: 'Email', key: 'email', width: 25 },
            { header: 'Teléfono', key: 'phone', width: 20 },
            { header: 'Motivo de Visita', key: 'objective', width: 30 },
            { header: 'Observaciones', key: 'observations', width: 40 },
            { header: 'Firmó', key: 'signed', width: 10 },
            { header: 'Fecha Registro', key: 'date', width: 20 },
        ];

        worksheet.getRow(1).font = { bold: true };

        const getTypeLabel = (type) => {
            const types = {
                'empresa': 'Empresa Privada',
                'colegio': 'Colegio',
                'gubernamental': 'Gubernamental y Político',
                'camaras': 'Cámaras y Consorcios',
                'privado': 'Sector Privado',
                'educacion': 'Educación y Formación',
                'sindicato': 'Sindicato o Gremio',
                'instituciones': 'Instituciones y Otros'
            };
            return types[type] || type;
        };

        for (const v of visits) {
            worksheet.addRow({
                id: v.id,
                full_name: v.full_name || '',
                type: getTypeLabel(v.institution_type),
                institution: v.institution_name || '',
                dni: v.dni || '',
                email: v.email || '',
                phone: v.phone || '',
                objective: v.visit_objective || '',
                observations: v.observations || '',
                signed: v.signed ? 'Sí' : 'No',
                date: new Date(v.created_at).toLocaleString('es-AR')
            });
        }

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=registro_visitas_${new Date().toISOString().slice(0, 10)}.xlsx`);
        
        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        console.error('Error exporting visits:', error);
        res.status(500).json({ error: 'Error al exportar las visitas' });
    }
});

module.exports = router;
