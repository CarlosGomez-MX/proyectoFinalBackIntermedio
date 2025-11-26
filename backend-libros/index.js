const pool = require('./db');

async function obtenerTodosLosLibros() {
  const [rows] = await pool.query(
    `SELECT l.id_libro, l.titulo, l.paginas, l.fecha_publicacion, l.editorial,
            a.nombre, a.apellidos
     FROM Libros l
     LEFT JOIN Autores a ON l.id_autor = a.id_autor`
  );
  console.log("Lista completa de libros:");
  console.table(rows);
}

async function obtenerLibroPorId(id) {
  const [rows] = await pool.query(
    `SELECT l.id_libro, l.titulo, l.paginas, l.fecha_publicacion, l.editorial,
            a.nombre, a.apellidos
     FROM Libros l
     LEFT JOIN Autores a ON l.id_autor = a.id_autor
     WHERE l.id_libro = ?`,
    [id]
  );
  console.log("📘 Libro encontrado:");
  console.table(rows);
}

async function main() {
  try {
    console.log("=== CONSULTA GENERAL ===");
    await obtenerTodosLosLibros();

    console.log("\n=== CONSULTA INDIVIDUAL ===");
    await obtenerLibroPorId(1);
  } catch (error) {
    console.error("Error:", error);
  } finally {
    process.exit(0);
  }
}

main();
