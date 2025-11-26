const express = require("express");
const cors = require("cors");
const axios = require("axios");
const pool = require("./db_registro");
const app = express();
app.use(cors());
app.use(express.json());

async function obtenerUbicacion() {
  const url = "http://ip-api.com/json";
  const { data } = await axios.get(url);

  const { lat, lon, timezone, city, country } = data;

  return {
    latitud: lat,
    longitud: lon,
    timezone,
    ciudad: city,
    pais: country,
    raw: data,
  };
}

async function obtenerHoraPorTimezone(timezone) {
  const url = `https://timeapi.io/api/Time/current/zone?timeZone=${encodeURIComponent(
    timezone
  )}`;

  const { data } = await axios.get(url);

  const dateTimeISO = data.dateTime;
  const dateTimeMysql = dateTimeISO.substring(0, 19).replace("T", " ");

  return {
    dateTimeCompleto: dateTimeISO,
    dateTimeMysql,
    fecha: data.date,
    hora: data.time,
    timeZone: data.timeZone,
    raw: data,
  };
}

app.get("/ubicacion-hora", async (req, res) => {
  try {
    const ubicacion = await obtenerUbicacion();
    const hora = await obtenerHoraPorTimezone(ubicacion.timezone);

    return res.json({
      latitud: ubicacion.latitud,
      longitud: ubicacion.longitud,
      ciudad: ubicacion.ciudad,
      pais: ubicacion.pais,
      timezone: ubicacion.timezone,
      hora_local_datetime: hora.dateTimeCompleto,
      hora_local_fecha: hora.fecha,
      hora_local_hora: hora.hora,
    });
  } catch (error) {
    console.error("Error en GET /ubicacion-hora:", error.message);
    return res.status(500).json({ error: "Error al obtener ubicación y hora" });
  }
});

app.post("/ubicacion-hora", async (req, res) => {
  const conexion = await pool.getConnection();
  try {
    const ubicacion = await obtenerUbicacion();
    const hora = await obtenerHoraPorTimezone(ubicacion.timezone);

    const sql = `
      INSERT INTO horas (longitud, latitud, hora_local)
      VALUES (?, ?, ?)
    `;
    const valores = [
      ubicacion.longitud.toString(),
      ubicacion.latitud.toString(),
      hora.dateTimeMysql,
    ];

    const [resultado] = await conexion.query(sql, valores);

    return res.status(201).json({
      id: resultado.insertId,
      latitud: ubicacion.latitud,
      longitud: ubicacion.longitud,
      hora_local: hora.dateTimeMysql,
    });
  } catch (error) {
    console.error("Error en POST /ubicacion-hora:", error.message);
    return res.status(500).json({ error: "Error al guardar en la base de datos" });
  } finally {
    conexion.release();
  }
});

app.get("/horas", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM horas ORDER BY id DESC");
    return res.json(rows);
  } catch (error) {
    console.error("Error en GET /horas:", error.message);
    return res.status(500).json({ error: "Error al obtener los registros" });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Servidor Registro escuchando en http://localhost:${PORT}`);
});
