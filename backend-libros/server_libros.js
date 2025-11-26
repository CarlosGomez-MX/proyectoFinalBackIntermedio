const express = require("express");
const cors = require("cors");
const pool = require("./db"); 
const app = express();
app.use(cors());
app.get("/libros", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT l.id_libro, l.titulo, l.paginas, l.fecha_publicacion, l.editorial,
             a.nombre AS autor, a.apellidos AS apellido
      FROM libros l
      LEFT JOIN autores a ON l.id_autor = a.id_autor
    `);
    res.json(rows);
  } catch (error) {
    console.error("Error en /libros:", error.message);
    res.status(500).json({ error: "Error al obtener los libros" });
  }
});
app.get("/libros/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const [rows] = await pool.query(
      "SELECT * FROM libros WHERE id_libro = ?",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Libro no encontrado" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error("Error en /libros/:id:", error.message);
    res.status(500).json({ error: "Error al obtener el libro" });
  }
});
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Servidor Libros escuchando en http://localhost:${PORT}`);
});
