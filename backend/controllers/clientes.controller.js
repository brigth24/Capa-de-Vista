const { sql, poolPromise } = require('../config/db');

const obtenerClientes = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM Clientes');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const registrarCliente = async (req, res) => {
    try {
        const { dni, nombre, edad, correo, contrasena, telefono } = req.body;
        const pool = await poolPromise;
        
        await pool.request()
            .input('dni', sql.VarChar, dni)
            .input('nombre', sql.VarChar, nombre)
            .input('edad', sql.Int, edad)
            .input('correo', sql.VarChar, correo)
            .input('contrasena', sql.VarChar, contrasena)
            .input('telefono', sql.VarChar, telefono)
            .query('INSERT INTO Clientes (dni, nombre, edad, correo, contrasena, telefono) VALUES (@dni, @nombre, @edad, @correo, @contrasena, @telefono)');
        
        res.json({ message: "Usuario registrado con éxito" });
    } catch (err) {
        res.status(500).json({ error: "Error al registrar: " + err.message });
    }
};

const loginCliente = async (req, res) => {
    try {
        const { dni, contrasena } = req.body;
        const pool = await poolPromise;
        
        const result = await pool.request()
            .input('usuarioIdentificador', sql.VarChar, dni)
            .input('contrasena', sql.VarChar, contrasena)
            .query('SELECT * FROM Clientes WHERE (dni = @usuarioIdentificador OR correo = @usuarioIdentificador) AND contrasena = @contrasena');
        
        if (result.recordset.length > 0) {
            res.json({ message: "Login exitoso", user: result.recordset[0] });
        } else {
            res.status(401).json({ error: "Usuario o contraseña incorrectos" });
        }
    } catch (err) {
        res.status(500).json({ error: "Error de servidor: " + err.message });
    }
};

const actualizarCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, edad, telefono, correo } = req.body;
        const pool = await poolPromise;

        await pool.request()
            .input('id', sql.Int, id)
            .input('nombre', sql.VarChar, nombre)
            .input('edad', sql.Int, edad)
            .input('telefono', sql.VarChar, telefono)
            .input('correo', sql.VarChar, correo)
            .query('UPDATE Clientes SET nombre = @nombre, edad = @edad, telefono = @telefono, correo = @correo WHERE id = @id');

        res.json({ message: "Cliente actualizado correctamente" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const eliminarCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Clientes WHERE id = @id');
        res.json({ message: "Cliente eliminado de la base de datos" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { obtenerClientes, registrarCliente, loginCliente, actualizarCliente, eliminarCliente };