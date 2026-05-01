import request from 'supertest';
import createApp from '../app';
import models from '../models';

describe('Users API', () => {
  let app;

  beforeEach(() => {
    models.resetModels();
    app = createApp();
  });

  describe('GET /users', () => {
    it('should return all users with default pagination', async () => {
      const res = await request(app).get('/users');
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(2);
      expect(res.body.pagination).toEqual({
        page: 1,
        pageSize: 10,
        totalItems: 2,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      });
    });

    it('should support pagination', async () => {
      const res = await request(app)
        .get('/users')
        .query({ page: 1, pageSize: 1 });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.pagination).toEqual({
        page: 1,
        pageSize: 1,
        totalItems: 2,
        totalPages: 2,
        hasNextPage: true,
        hasPrevPage: false,
      });
    });

    it('should return second page correctly', async () => {
      const res = await request(app)
        .get('/users')
        .query({ page: 2, pageSize: 1 });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.pagination.page).toBe(2);
      expect(res.body.pagination.hasNextPage).toBe(false);
      expect(res.body.pagination.hasPrevPage).toBe(true);
    });

    it('should support search by username', async () => {
      const res = await request(app)
        .get('/users')
        .query({ search: 'Robin' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].username).toBe('Robin Wieruch');
    });

    it('should return empty items when search does not match', async () => {
      const res = await request(app)
        .get('/users')
        .query({ search: 'Nonexistent' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(0);
    });

    it('should support sorting by username ascending', async () => {
      const res = await request(app)
        .get('/users')
        .query({ sortBy: 'username', sortOrder: 'asc' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items[0].username).toBe('Dave Davids');
      expect(res.body.items[1].username).toBe('Robin Wieruch');
    });

    it('should support sorting by username descending', async () => {
      const res = await request(app)
        .get('/users')
        .query({ sortBy: 'username', sortOrder: 'desc' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items[0].username).toBe('Robin Wieruch');
      expect(res.body.items[1].username).toBe('Dave Davids');
    });

    it('should validate invalid page parameter', async () => {
      const res = await request(app)
        .get('/users')
        .query({ page: 0 });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Validation error');
    });

    it('should validate invalid pageSize parameter', async () => {
      const res = await request(app)
        .get('/users')
        .query({ pageSize: 101 });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Validation error');
    });

    it('should validate invalid sortOrder parameter', async () => {
      const res = await request(app)
        .get('/users')
        .query({ sortOrder: 'invalid' });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Validation error');
    });

    it('should validate invalid sortBy parameter', async () => {
      const res = await request(app)
        .get('/users')
        .query({ sortBy: 'invalidField' });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Validation error');
    });

    it('should combine search and pagination', async () => {
      const res = await request(app)
        .get('/users')
        .query({ search: 'Robin', page: 1, pageSize: 10 });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].username).toBe('Robin Wieruch');
    });

    it('should combine sort and pagination', async () => {
      const res = await request(app)
        .get('/users')
        .query({ sortBy: 'username', sortOrder: 'desc', page: 1, pageSize: 1 });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].username).toBe('Robin Wieruch');
    });
  });
});
