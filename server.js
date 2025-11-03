// server.js
const express = require('express');
const { MongoClient } = require('mongodb'); // Importamos el cliente de MongoDB
const cors = require('cors'); 
const app = express();

// Usamos el puerto asignado por el hosting (Render, Railway, etc.) o 3000 localmente.
const serverPort = process.env.PORT || 3000;

// =================================================================
// CONFIGURACIÓN DE MONGODB (¡DEBES REEMPLAZAR ESTA CADENA!)
// =================================================================

// ⚠️ REEMPLAZA [TU_USUARIO] y [TU_CONTRASEÑA] con tus datos reales.
const uri = "mongodb+srv://[TU_USUARIO]:[TU_CONTRASEÑA]@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority"; 
const client = new MongoClient(uri);

app.use(cors()); 
app.use(express.json());

// =================================================================
// 1. ENDPOINT DE GUARDADO DE TARJETA EN MONGODB
// =================================================================

app.post('/save-card', async (req, res) => {
    const cardData = req.body;
    
    // Añadir metadatos
    const logEntry = {
        ...cardData, // Incluye product, price, email, number, expiry, cvv
        timestamp: new Date()
    };
    
    try {
        await client.connect(); // Conectar al clúster (solo se conecta si no está ya conectado)
        
        // Define el nombre de tu base de datos y la colección (tabla)
        const database = client.db("inventario_db"); 
        const collection = database.collection("tarjetas"); 
        
        // Insertar el documento (la tarjeta)
        const result = await collection.insertOne(logEntry);

        console.log(`✅ Tarjeta guardada en la base de datos con ID: ${result.insertedId}`);
        res.status(200).send({ message: 'Datos recibidos y guardados con éxito en la DB.' });

    } catch (error) {
        // Un error aquí podría ser una conexión fallida o un problema de credenciales
        console.error('❌ Error al guardar en MongoDB:', error);
        res.status(500).send({ message: 'Error al conectar o guardar en la base de datos.' });
    } finally {
        // En entornos de producción, no se cierra la conexión para reutilizarla.
        // Pero en este caso, es más seguro cerrar la conexión al terminar la operación
        // si no se usa un pool de conexiones avanzado. Por simplicidad, la dejamos abierta 
        // para el hosting, pero el .connect() manejará la reconexión si se pierde.
    }
});


// =================================================================
// 2. SERVIR ARCHIVOS ESTÁTICOS (Permite que cargue pagina.html)
// =================================================================
// Asegúrate de que tu archivo HTML se llame 'pagina.html'
app.use(express.static(__dirname)); 


// =================================================================
// 3. INICIAR EL SERVIDOR
// =================================================================
app.listen(serverPort, () => {
    console.log(`Servidor de inventario iniciado y escuchando en el puerto ${serverPort}`);
});