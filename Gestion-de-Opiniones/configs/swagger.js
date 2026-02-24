import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Gestion de Opiniones',
      version: '1.0.0',
      description: 'API REST para gestion de opiniones y comentarios con autenticacion',
      contact: {
        name: 'Braulio Echeverria',
      },
    },
    servers: [
      {
        url: 'http://localhost:3005/api/v1',
        description: 'Servidor de desarrollo',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Opinion: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string', maxLength: 150 },
            category: { type: 'string', maxLength: 50 },
            content: { type: 'string', maxLength: 2000 },
            authorId: { type: 'string' },
            authorName: { type: 'string' },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Comment: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            opinionId: { type: 'string' },
            content: { type: 'string', maxLength: 500 },
            authorId: { type: 'string' },
            authorName: { type: 'string' },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  },
  apis: ['./src/**/*.routes.js'],
};

const swaggerSpec = swaggerJsdoc(options);

export const setupSwagger = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  console.log('📚 Documentacion Swagger: http://localhost:3005/api-docs');
};
