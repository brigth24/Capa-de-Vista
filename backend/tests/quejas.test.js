const request = require('supertest');
const app = require('../server');

describe('API de Quejas e Incidencias', () => {

  it('Debe obtener todas las quejas registradas (GET /api/quejas)', async () => {
    const res = await request(app).get('/api/quejas');
    
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBeTruthy();
  });

});