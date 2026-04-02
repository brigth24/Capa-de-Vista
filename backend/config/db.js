const sql = require('mssql');

const dbConfig = {
    user: 'sa', 
    password: '123456', // <--- La clave que acabamos de forzar
    server: '127.0.0.1',           
    port: 1433,                    
    database: 'AtlanticCityDB',
    options: {
        encrypt: false,
        trustServerCertificate: true 
    }
};

const poolPromise = new sql.ConnectionPool(dbConfig)
    .connect()
    .then(pool => {
        console.log('✅ ¡CONEXIÓN EXITOSA A SQL SERVER!');
        return pool;
    })
    .catch(err => {
        console.error('❌ ERROR CRÍTICO DE CONEXIÓN:', err.message);
        process.exit(1);
    });

module.exports = { sql, poolPromise };