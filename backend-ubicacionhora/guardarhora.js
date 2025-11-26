const axios = require('axios');
const pool = require('./db_registro');
async function obtenerUbicacion() {
  const url = 'http://ip-api.com/json';
  const { data } = await axios.get(url);
  const { lat, lon, timezone } = data;
  console.log('=== JSON de ubicación (IP-API) ===');
  console.log(data);
  return {
    latitud: lat,
    longitud: lon,
    timezone,
  };
}
async function obtenerHoraPorTimezone(timezone) {
  const url = `https://timeapi.io/api/Time/current/zone?timeZone=${encodeURIComponent(
    timezone
  )}`;
  const { data } = await axios.get(url);
  console.log('\n=== JSON de hora (timeapi.io) ===');
  console.log(data);
  const dateTimeISO = data.dateTime;
  const dateTimeMysql = dateTimeISO.substring(0, 19).replace('T', ' ');
  return {
    dateTimeCompleto: dateTimeISO,
    dateTimeMysql,
    soloFecha: data.date,
    soloHora: data.time,
    timeZone: data.timeZone,
  };
}
async function guardarHoraEnBD() {
  const conexion = await pool.getConnection();
  try {
    console.log('--- OBTENIENDO UBICACIÓN ---');
    const ubicacion = await obtenerUbicacion();
    console.log('\n--- OBTENIENDO HORA SEGÚN LA ZONA HORARIA (timeapi.io) ---');
    const hora = await obtenerHoraPorTimezone(ubicacion.timezone);
    console.log('\n=== DATOS A GUARDAR ===');
    console.table({
      latitud: ubicacion.latitud,
      longitud: ubicacion.longitud,
      timezone: ubicacion.timezone,
      hora_local_mysql: hora.dateTimeMysql,
    });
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
    console.log('\nRegistro insertado con id:', resultado.insertId);
  } catch (err) {
    console.error('Error al guardar en la base de datos:', err.message);
  } finally {
    conexion.release();
    process.exit(0);
  }
}
guardarHoraEnBD();
