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
    describe('Basic Retrieval', () => {
      it('should return first page with default pagination (pageSize=10)', async () => {
        const res = await request(app).get('/messages');
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(10);
        expect(res.body.pagination).toEqual({
          page: 1,
          pageSize: 10,
          totalItems: 12,
          totalPages: 2,
          hasNextPage: true,
          hasPrevPage: false,
        });
      });

      it('should return messages with correct structure', async () => {
        const res = await request(app).get('/messages');
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('items');
        expect(res.body).toHaveProperty('pagination');
        expect(Array.isArray(res.body.items)).toBe(true);
        
        res.body.items.forEach(message => {
          expect(message).toHaveProperty('id');
          expect(message).toHaveProperty('text');
          expect(message).toHaveProperty('userId');
        });
      });
    });

    describe('Pagination', () => {
      it('should support basic pagination with pageSize=5', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ page: 1, pageSize: 5 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(5);
        expect(res.body.pagination).toEqual({
          page: 1,
          pageSize: 5,
          totalItems: 12,
          totalPages: 3,
          hasNextPage: true,
          hasPrevPage: false,
        });
      });

      it('should return second page correctly', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ page: 2, pageSize: 5 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(5);
        expect(res.body.pagination.page).toBe(2);
        expect(res.body.pagination.hasNextPage).toBe(true);
        expect(res.body.pagination.hasPrevPage).toBe(true);
      });

      it('should return third page correctly (partial items)', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ page: 3, pageSize: 5 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(2);
        expect(res.body.pagination.page).toBe(3);
        expect(res.body.pagination.totalPages).toBe(3);
        expect(res.body.pagination.hasNextPage).toBe(false);
        expect(res.body.pagination.hasPrevPage).toBe(true);
      });

      it('should return empty items when page exceeds totalPages', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ page: 10, pageSize: 5 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(0);
        expect(res.body.pagination.page).toBe(10);
        expect(res.body.pagination.totalPages).toBe(3);
        expect(res.body.pagination.hasNextPage).toBe(false);
        expect(res.body.pagination.hasPrevPage).toBe(true);
      });

      it('should use default values when pagination params not provided', async () => {
        const res = await request(app).get('/messages');
        
        expect(res.statusCode).toBe(200);
        expect(res.body.pagination.page).toBe(1);
        expect(res.body.pagination.pageSize).toBe(10);
      });

      it('should return page 1 when only pageSize is specified', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ pageSize: 3 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.pagination.page).toBe(1);
        expect(res.body.pagination.pageSize).toBe(3);
        expect(res.body.items).toHaveLength(3);
      });

      it('should return second page of default pageSize (10)', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ page: 2 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(2);
        expect(res.body.pagination.page).toBe(2);
        expect(res.body.pagination.totalPages).toBe(2);
        expect(res.body.pagination.hasNextPage).toBe(false);
        expect(res.body.pagination.hasPrevPage).toBe(true);
      });
    });

    describe('Search', () => {
      it('should support search by text (exact match)', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'Hello World' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(1);
        expect(res.body.items[0].text).toBe('Hello World');
      });

      it('should support search by partial text', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'Hello' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(1);
        expect(res.body.items[0].text).toBe('Hello World');
      });

      it('should support case-insensitive search', async () => {
        const res1 = await request(app)
          .get('/messages')
          .query({ search: 'hello' });
        
        expect(res1.statusCode).toBe(200);
        expect(res1.body.items).toHaveLength(1);

        const res2 = await request(app)
          .get('/messages')
          .query({ search: 'HELLO' });
        
        expect(res2.statusCode).toBe(200);
        expect(res2.body.items).toHaveLength(1);
        expect(res2.body.items[0].text).toBe('Hello World');
      });

      it('should return multiple matching messages', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'message' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items.length).toBeGreaterThan(1);
      });

      it('should return multiple matching messages with "test" keyword', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'test' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items.length).toBeGreaterThanOrEqual(2);
      });

      it('should return empty items when search does not match', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'NonexistentMessageXYZ123' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(0);
        expect(res.body.pagination.totalItems).toBe(0);
        expect(res.body.pagination.totalPages).toBe(0);
      });

      it('should return all messages (with pagination) when search is empty string', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: '' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(10);
        expect(res.body.pagination.totalItems).toBe(12);
      });

      it('should return all messages (with pagination) when search is only whitespace', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: '   ' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(10);
        expect(res.body.pagination.totalItems).toBe(12);
      });
    });

    describe('Sorting', () => {
      it('should support sorting by text ascending (default)', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ sortBy: 'text' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].text).toBe('Another message here');
        expect(res.body.items[1].text).toBe('By World');
      });

      it('should support sorting by text ascending explicitly', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ sortBy: 'text', sortOrder: 'asc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].text).toBe('Another message here');
      });

      it('should support sorting by text descending', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ sortBy: 'text', sortOrder: 'desc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].text).toBe('Twelfth message testing');
        expect(res.body.items[1].text).toBe('This is a test message');
      });

      it('should support sorting by userId ascending', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ sortBy: 'userId', sortOrder: 'asc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].userId).toBe('1');
      });

      it('should support sorting by userId descending', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ sortBy: 'userId', sortOrder: 'desc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].userId).toBe('8');
      });

      it('should support sorting by id ascending', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ sortBy: 'id', sortOrder: 'asc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].id).toBe('1');
        expect(res.body.items[1].id).toBe('10');
        expect(res.body.items[2].id).toBe('11');
      });

      it('should support sorting by id descending', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ sortBy: 'id', sortOrder: 'desc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].id).toBe('9');
        expect(res.body.items[1].id).toBe('8');
        expect(res.body.items[2].id).toBe('7');
      });

      it('should maintain correct pagination when sorted', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ sortBy: 'text', sortOrder: 'asc', page: 2, pageSize: 5 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(5);
        expect(res.body.pagination.page).toBe(2);
      });
    });

    describe('Parameter Validation', () => {
      describe('Page validation', () => {
        it('should reject page=0', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ page: 0 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
          expect(res.body.details).toBeDefined();
        });

        it('should reject negative page', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ page: -1 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject non-integer page', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ page: 1.5 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject non-numeric page', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ page: 'abc' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });
      });

      describe('PageSize validation', () => {
        it('should reject pageSize=0', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ pageSize: 0 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject negative pageSize', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ pageSize: -5 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject pageSize exceeding max (100)', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ pageSize: 101 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject non-integer pageSize', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ pageSize: 5.5 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject non-numeric pageSize', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ pageSize: 'large' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should accept pageSize at max boundary (100)', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ pageSize: 100 });
          
          expect(res.statusCode).toBe(200);
          expect(res.body.pagination.pageSize).toBe(100);
          expect(res.body.items).toHaveLength(12);
        });

        it('should accept pageSize at min boundary (1)', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ pageSize: 1 });
          
          expect(res.statusCode).toBe(200);
          expect(res.body.pagination.pageSize).toBe(1);
          expect(res.body.items).toHaveLength(1);
        });
      });

      describe('SortOrder validation', () => {
        it('should reject invalid sortOrder', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ sortOrder: 'ascending' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject invalid sortOrder value', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ sortOrder: 'invalid' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });
      });

      describe('SortBy validation', () => {
        it('should reject invalid sortBy field', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ sortBy: 'nonexistent' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject sortBy with special characters', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ sortBy: 'text;DELETE FROM' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });
      });

      describe('Combined validation errors', () => {
        it('should return all validation errors when multiple params invalid', async () => {
          const res = await request(app)
            .get('/messages')
            .query({ page: -1, pageSize: 0, sortOrder: 'invalid' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
          expect(res.body.details.length).toBeGreaterThanOrEqual(2);
        });
      });
    });

    describe('Combined Features', () => {
      it('should combine search and pagination', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'World', page: 1, pageSize: 10 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(2);
      });

      it('should combine sort and pagination', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ sortBy: 'text', sortOrder: 'asc', page: 1, pageSize: 1 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(1);
        expect(res.body.items[0].text).toBe('Another message here');
      });

      it('should combine search, sort and pagination', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'message', sortBy: 'text', sortOrder: 'asc', page: 1, pageSize: 10 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items.length).toBeGreaterThan(0);
      });

      it('should return correct results with all features combined', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ 
            search: 'test', 
            sortBy: 'text', 
            sortOrder: 'asc', 
            page: 1, 
            pageSize: 5 
          });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toBeDefined();
        expect(res.body.pagination).toBeDefined();
      });

      it('should paginate search results correctly', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'message', page: 1, pageSize: 2 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(2);
        expect(res.body.pagination.totalItems).toBeGreaterThan(2);
        expect(res.body.pagination.totalPages).toBeGreaterThan(1);
        expect(res.body.pagination.hasNextPage).toBe(true);
      });

      it('should return second page of search results', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'message', page: 2, pageSize: 2 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.pagination.page).toBe(2);
        expect(res.body.pagination.hasPrevPage).toBe(true);
      });

      it('should sort search results correctly', async () => {
        const res = await request(app)
          .get('/messages')
          .query({ search: 'message', sortBy: 'text', sortOrder: 'desc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items.length).toBeGreaterThan(0);
      });
    });
  });
});
