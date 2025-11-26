const axios = require('axios');
async function obtenerUbicacion() { 
  const url = 'http://ip-api.com/json';
  const { data } = await axios.get(url);
  console.log('=== JSON completo de ubicación ===');
  console.log(data);
  const { lat, lon, timezone } = data;
  console.log('\n=== Datos importantes ===');
  console.table({ latitud: lat, longitud: lon, timezone });
  return { latitud: lat, longitud: lon, timezone };
}
async function main() {
  try {
    await obtenerUbicacion();
  } catch (error) {
    console.error('Error al obtener ubicación:', error.message);
  }
}
main();