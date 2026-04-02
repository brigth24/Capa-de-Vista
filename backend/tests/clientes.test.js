const request = require('supertest');
const app = require('../server'); 

describe('API de Clientes - Atlantic City', () => {

  it('Debe obtener la lista de todos los clientes (GET /api/clientes)', async () => {
    const res = await request(app).get('/api/clientes');
    
    // Verificamos que la respuesta sea 200 (OK)
    expect(res.statusCode).toEqual(200);
    
    // Verificamos que lo que devuelva sea un arreglo (la lista de la base de datos)
    expect(Array.isArray(res.body)).toBeTruthy();
  });

  it('Debe dar error 401 si el login es incorrecto (POST /api/login)', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({
        dni: 'usuarioFalso',
        contrasena: 'claveIncorrecta'
      });
      
    // Verificamos que rechace el acceso
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('error');
  });

});