// UBICACIÓN: src/index.js
import app from './app.js';       // Importamos la app configurada
import { connectDB } from './db.js';

console.log('Iniciando servidor...');
connectDB();

const port = process.env.PORT || 4000;

app.listen(port, () => {
    console.log(`Servidor corriendo en el puerto: ${port}`);
});