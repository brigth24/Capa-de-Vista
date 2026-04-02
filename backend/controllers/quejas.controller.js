const { sql, poolPromise } = require('../config/db');

const obtenerQuejas = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM Quejas ORDER BY fecha DESC');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const crearQueja = async (req, res) => {
    try {
        const { nombre, tipo, descripcion } = req.body;
        const pool = await poolPromise;
        
        await pool.request()
            .input('nombre', sql.VarChar, nombre)
            .input('tipo', sql.VarChar, tipo)
            .input('descripcion', sql.Text, descripcion)
            .query('INSERT INTO Quejas (nombre, tipo, descripcion) VALUES (@nombre, @tipo, @descripcion)');
        
        res.json({ message: "Queja enviada correctamente" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const eliminarQueja = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Quejas WHERE id = @id');
        res.json({ message: "Incidencia eliminada" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { obtenerQuejas, crearQueja, eliminarQueja };