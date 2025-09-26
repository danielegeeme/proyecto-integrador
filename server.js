const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Archivos estáticos de la raíz (style.css, imágenes, etc.)
app.use(express.static(__dirname));

// Index.html en la raíz
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Carpetas de prácticas estáticas
app.use("/practica1", express.static(path.join(__dirname, "Practica1")));
app.use("/practica2", express.static(path.join(__dirname, "practica2")));
app.use("/practica3", express.static(path.join(__dirname, "practica3")));
app.use("/practica4", express.static(path.join(__dirname, "practica4")));
app.use("/practica5", express.static(path.join(__dirname, "practica5")));
app.use("/practica6", express.static(path.join(__dirname, "practica6")));
app.use("/practica7", express.static(path.join(__dirname, "practica7")));
app.use("/practica8", express.static(path.join(__dirname, "practica8")));

// Inicio del servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📱 Proyecto Integrador - Prácticas disponibles`);
  console.log(`🔗 Accede a: http://localhost:${PORT}`);
});