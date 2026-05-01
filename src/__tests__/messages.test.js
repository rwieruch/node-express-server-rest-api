import request from 'supertest';
import createApp from '../app';
import models from '../models';

describe('Messages API', () => {
  let app;

  beforeEach(() => {
    models.resetModels();
    app = createApp();
  });

  describe('GET /messages', () => {
    it('should return all messages with default pagination', async () => {
      const res = await request(app).get('/messages');
      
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
        .get('/messages')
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
        .get('/messages')
        .query({ page: 2, pageSize: 1 });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.pagination.page).toBe(2);
      expect(res.body.pagination.hasNextPage).toBe(false);
      expect(res.body.pagination.hasPrevPage).toBe(true);
    });

    it('should support search by text', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ search: 'Hello' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].text).toBe('Hello World');
    });

    it('should return empty items when search does not match', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ search: 'NonexistentMessage' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(0);
    });

    it('should support sorting by text ascending', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ sortBy: 'text', sortOrder: 'asc' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items[0].text).toBe('By World');
      expect(res.body.items[1].text).toBe('Hello World');
    });

    it('should support sorting by text descending', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ sortBy: 'text', sortOrder: 'desc' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items[0].text).toBe('Hello World');
      expect(res.body.items[1].text).toBe('By World');
    });

    it('should support sorting by userId', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ sortBy: 'userId', sortOrder: 'asc' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items[0].userId).toBe('1');
      expect(res.body.items[1].userId).toBe('2');
    });

    it('should validate invalid page parameter', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ page: -1 });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Validation error');
    });

    it('should validate invalid pageSize parameter', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ pageSize: 0 });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Validation error');
    });

    it('should validate invalid sortOrder parameter', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ sortOrder: 'ascending' });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Validation error');
    });

    it('should validate invalid sortBy parameter', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ sortBy: 'nonexistent' });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Validation error');
    });

    it('should combine search and pagination', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ search: 'Hello', page: 1, pageSize: 10 });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].text).toBe('Hello World');
    });

    it('should combine sort and pagination', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ sortBy: 'text', sortOrder: 'asc', page: 1, pageSize: 1 });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].text).toBe('By World');
    });

    it('should combine search, sort and pagination', async () => {
      const res = await request(app)
        .get('/messages')
        .query({ search: 'World', sortBy: 'text', sortOrder: 'asc', page: 1, pageSize: 10 });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.items).toHaveLength(2);
      expect(res.body.items[0].text).toBe('By World');
      expect(res.body.items[1].text).toBe('Hello World');
    });
  });
});
