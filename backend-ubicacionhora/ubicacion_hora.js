const axios = require('axios');
async function obtenerUbicacion() {
  const url = 'http://ip-api.com/json';
  const { data } = await axios.get(url);
  console.log('=== JSON de ubicación ===');
  console.log(data);
  const { lat, lon, timezone } = data;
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
  return {
    dateTime: data.dateTime,
    date: data.date,
    time: data.time,
    timeZone: data.timeZone,
    raw: data,
  };
}
async function main() {
  try {
    console.log('--- CONSULTA DE UBICACIÓN ---');
    const ubicacion = await obtenerUbicacion();
    console.log('\n--- CONSULTA DE HORA (timeapi.io) ---');
    const hora = await obtenerHoraPorTimezone(ubicacion.timezone);
    console.log('\n=== RESULTADO FINAL ===');
    console.table({
      latitud: ubicacion.latitud,
      longitud: ubicacion.longitud,
      timezone: ubicacion.timezone,
      hora_local_datetime: hora.dateTime,
      hora_local_fecha: hora.date,
      hora_local_hora: hora.time,
    });
  } catch (error) {
    console.error('Error en el proceso:', error.message);
  }
}
main();