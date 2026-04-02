const express = require('express');
const cors = require('cors');
const path = require('path'); 

const app = express();

app.use(cors()); 
app.use(express.json()); 

app.use(express.static(path.join(__dirname, '../publico')));

const clientesRoutes = require('./routes/clientes.routes');
const quejasRoutes = require('./routes/quejas.routes');


app.use('/api', clientesRoutes); 
app.use('/api/quejas', quejasRoutes);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor de Atlantic City activo en http://localhost:${PORT}`);
});

module.exports = app;