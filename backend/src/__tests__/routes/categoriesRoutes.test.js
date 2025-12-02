import request from 'supertest';
import express from 'express';

// Import the categories routes (no mocking needed for this simple route)
const { default: categoriesRoutes } = await import('../../routes/categoriesRoutes.js');

describe('Categories Routes', () => {
  let app;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/api/categories', categoriesRoutes);
  });

  describe('GET /api/categories', () => {
    it('should return list of categories', async () => {
      const response = await request(app)
        .get('/api/categories')
        .expect(200);

      expect(response.body.categories).toBeDefined();
      expect(Array.isArray(response.body.categories)).toBe(true);
      expect(response.body.categories.length).toBeGreaterThan(0);
    });

    it('should return categories with required fields', async () => {
      const response = await request(app)
        .get('/api/categories')
        .expect(200);

      const firstCategory = response.body.categories[0];
      expect(firstCategory).toHaveProperty('id');
      expect(firstCategory).toHaveProperty('name');
      expect(firstCategory).toHaveProperty('description');
      expect(firstCategory).toHaveProperty('icon');
    });

    it('should include standard categories', async () => {
      const response = await request(app)
        .get('/api/categories')
        .expect(200);

      const categoryNames = response.body.categories.map(c => c.name);
      expect(categoryNames).toContain('Science');
      expect(categoryNames).toContain('History');
      expect(categoryNames).toContain('Geography');
    });

    it('should return valid category structure', async () => {
      const response = await request(app)
        .get('/api/categories')
        .expect(200);

      response.body.categories.forEach(category => {
        expect(typeof category.id).toBe('string');
        expect(typeof category.name).toBe('string');
        expect(typeof category.description).toBe('string');
        expect(typeof category.icon).toBe('string');
        expect(category.name.length).toBeGreaterThan(0);
      });
    });
  });

  describe('GET /api/categories/:id', () => {
    it('should return a specific category by id', async () => {
      const response = await request(app)
        .get('/api/categories/science')
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.id).toBe('science');
      expect(response.body.name).toBe('Science');
    });

    it('should return 404 for non-existent category', async () => {
      const response = await request(app)
        .get('/api/categories/non-existent-category')
        .expect(404);

      expect(response.body.error).toBeDefined();
    });

    it('should handle multiple valid category requests', async () => {
      const categoryIds = ['science', 'history', 'geography'];
      
      for (const id of categoryIds) {
        const response = await request(app)
          .get(`/api/categories/${id}`)
          .expect(200);
        
        expect(response.body.id).toBe(id);
      }
    });
  });
});
