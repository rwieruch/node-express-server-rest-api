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
    describe('Basic Retrieval', () => {
      it('should return all users with default pagination', async () => {
        const res = await request(app).get('/users');
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(8);
        
        expect(res.body.items[0]).toEqual({ id: '1', username: 'Robin Wieruch' });
        expect(res.body.items[1]).toEqual({ id: '2', username: 'Dave Davids' });
        expect(res.body.items[2]).toEqual({ id: '3', username: 'Alice Smith' });
        expect(res.body.items[3]).toEqual({ id: '4', username: 'Bob Johnson' });
        expect(res.body.items[4]).toEqual({ id: '5', username: 'Charlie Brown' });
        expect(res.body.items[5]).toEqual({ id: '6', username: 'Diana Prince' });
        expect(res.body.items[6]).toEqual({ id: '7', username: 'Edward Norton' });
        expect(res.body.items[7]).toEqual({ id: '8', username: 'Fiona Green' });
        
        expect(res.body.pagination).toEqual({
          page: 1,
          pageSize: 10,
          totalItems: 8,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        });
      });

      it('should return users with correct structure', async () => {
        const res = await request(app).get('/users');
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('items');
        expect(res.body).toHaveProperty('pagination');
        expect(Array.isArray(res.body.items)).toBe(true);
        
        res.body.items.forEach(user => {
          expect(user).toHaveProperty('id');
          expect(user).toHaveProperty('username');
        });
      });
    });

    describe('Pagination', () => {
      it('should support basic pagination with pageSize=3', async () => {
        const res = await request(app)
          .get('/users')
          .query({ page: 1, pageSize: 3 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(3);
        
        expect(res.body.items[0]).toEqual({ id: '1', username: 'Robin Wieruch' });
        expect(res.body.items[1]).toEqual({ id: '2', username: 'Dave Davids' });
        expect(res.body.items[2]).toEqual({ id: '3', username: 'Alice Smith' });
        
        expect(res.body.pagination).toEqual({
          page: 1,
          pageSize: 3,
          totalItems: 8,
          totalPages: 3,
          hasNextPage: true,
          hasPrevPage: false,
        });
      });

      it('should return second page correctly', async () => {
        const res = await request(app)
          .get('/users')
          .query({ page: 2, pageSize: 3 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(3);
        
        expect(res.body.items[0]).toEqual({ id: '4', username: 'Bob Johnson' });
        expect(res.body.items[1]).toEqual({ id: '5', username: 'Charlie Brown' });
        expect(res.body.items[2]).toEqual({ id: '6', username: 'Diana Prince' });
        
        expect(res.body.pagination).toEqual({
          page: 2,
          pageSize: 3,
          totalItems: 8,
          totalPages: 3,
          hasNextPage: true,
          hasPrevPage: true,
        });
      });

      it('should return last page correctly (partial items)', async () => {
        const res = await request(app)
          .get('/users')
          .query({ page: 3, pageSize: 3 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(2);
        
        expect(res.body.items[0]).toEqual({ id: '7', username: 'Edward Norton' });
        expect(res.body.items[1]).toEqual({ id: '8', username: 'Fiona Green' });
        
        expect(res.body.pagination).toEqual({
          page: 3,
          pageSize: 3,
          totalItems: 8,
          totalPages: 3,
          hasNextPage: false,
          hasPrevPage: true,
        });
      });

      it('should return empty items when page exceeds totalPages', async () => {
        const res = await request(app)
          .get('/users')
          .query({ page: 10, pageSize: 3 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(0);
        expect(res.body.pagination.page).toBe(10);
        expect(res.body.pagination.totalPages).toBe(3);
        expect(res.body.pagination.hasNextPage).toBe(false);
        expect(res.body.pagination.hasPrevPage).toBe(true);
      });

      it('should use default values when pagination params not provided', async () => {
        const res = await request(app).get('/users');
        
        expect(res.statusCode).toBe(200);
        expect(res.body.pagination.page).toBe(1);
        expect(res.body.pagination.pageSize).toBe(10);
      });

      it('should return page 1 when only pageSize is specified', async () => {
        const res = await request(app)
          .get('/users')
          .query({ pageSize: 5 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.pagination.page).toBe(1);
        expect(res.body.pagination.pageSize).toBe(5);
        expect(res.body.items).toHaveLength(5);
        
        expect(res.body.items[0]).toEqual({ id: '1', username: 'Robin Wieruch' });
        expect(res.body.items[1]).toEqual({ id: '2', username: 'Dave Davids' });
        expect(res.body.items[2]).toEqual({ id: '3', username: 'Alice Smith' });
        expect(res.body.items[3]).toEqual({ id: '4', username: 'Bob Johnson' });
        expect(res.body.items[4]).toEqual({ id: '5', username: 'Charlie Brown' });
      });
    });

    describe('Search', () => {
      it('should support search by username (exact match)', async () => {
        const res = await request(app)
          .get('/users')
          .query({ search: 'Robin Wieruch' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(1);
        expect(res.body.items[0].username).toBe('Robin Wieruch');
      });

      it('should support search by partial username', async () => {
        const res = await request(app)
          .get('/users')
          .query({ search: 'Rob' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(1);
        expect(res.body.items[0].username).toBe('Robin Wieruch');
      });

      it('should support case-insensitive search', async () => {
        const res1 = await request(app)
          .get('/users')
          .query({ search: 'robin' });
        
        expect(res1.statusCode).toBe(200);
        expect(res1.body.items).toHaveLength(1);

        const res2 = await request(app)
          .get('/users')
          .query({ search: 'ROBIN' });
        
        expect(res2.statusCode).toBe(200);
        expect(res2.body.items).toHaveLength(1);
        expect(res2.body.items[0].username).toBe('Robin Wieruch');
      });

      it('should return multiple matching users', async () => {
        const res = await request(app)
          .get('/users')
          .query({ search: 'Smith' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(1);
        expect(res.body.items[0].username).toBe('Alice Smith');
      });

      it('should return empty items when search does not match', async () => {
        const res = await request(app)
          .get('/users')
          .query({ search: 'NonexistentUser12345' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(0);
        expect(res.body.pagination.totalItems).toBe(0);
        expect(res.body.pagination.totalPages).toBe(0);
      });

      it('should return all users when search is empty string', async () => {
        const res = await request(app)
          .get('/users')
          .query({ search: '' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(8);
        expect(res.body.pagination.totalItems).toBe(8);
      });

      it('should return all users when search is only whitespace', async () => {
        const res = await request(app)
          .get('/users')
          .query({ search: '   ' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(8);
      });
    });

    describe('Sorting', () => {
      it('should support sorting by username ascending (default)', async () => {
        const res = await request(app)
          .get('/users')
          .query({ sortBy: 'username' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].username).toBe('Alice Smith');
        expect(res.body.items[1].username).toBe('Bob Johnson');
        expect(res.body.items[2].username).toBe('Charlie Brown');
      });

      it('should support sorting by username ascending explicitly', async () => {
        const res = await request(app)
          .get('/users')
          .query({ sortBy: 'username', sortOrder: 'asc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].username).toBe('Alice Smith');
        expect(res.body.items[res.body.items.length - 1].username).toBe('Robin Wieruch');
      });

      it('should support sorting by username descending', async () => {
        const res = await request(app)
          .get('/users')
          .query({ sortBy: 'username', sortOrder: 'desc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].username).toBe('Robin Wieruch');
        expect(res.body.items[1].username).toBe('Fiona Green');
        expect(res.body.items[2].username).toBe('Edward Norton');
      });

      it('should support sorting by id ascending', async () => {
        const res = await request(app)
          .get('/users')
          .query({ sortBy: 'id', sortOrder: 'asc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].id).toBe('1');
        expect(res.body.items[1].id).toBe('2');
        expect(res.body.items[2].id).toBe('3');
      });

      it('should support sorting by id descending', async () => {
        const res = await request(app)
          .get('/users')
          .query({ sortBy: 'id', sortOrder: 'desc' });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items[0].id).toBe('8');
        expect(res.body.items[1].id).toBe('7');
        expect(res.body.items[2].id).toBe('6');
      });

      it('should maintain correct pagination when sorted', async () => {
        const res = await request(app)
          .get('/users')
          .query({ sortBy: 'username', sortOrder: 'asc', page: 2, pageSize: 3 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(3);
        
        const usernames = res.body.items.map(u => u.username);
        expect(usernames[0]).toBe('Dave Davids');
        expect(usernames[1]).toBe('Diana Prince');
        expect(usernames[2]).toBe('Edward Norton');
        
        expect(res.body.pagination).toEqual({
          page: 2,
          pageSize: 3,
          totalItems: 8,
          totalPages: 3,
          hasNextPage: true,
          hasPrevPage: true,
        });
      });
    });

    describe('Parameter Validation', () => {
      describe('Page validation', () => {
        it('should reject page=0', async () => {
          const res = await request(app)
            .get('/users')
            .query({ page: 0 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
          expect(res.body.details).toBeDefined();
        });

        it('should reject negative page', async () => {
          const res = await request(app)
            .get('/users')
            .query({ page: -1 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject non-integer page', async () => {
          const res = await request(app)
            .get('/users')
            .query({ page: 1.5 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject non-numeric page', async () => {
          const res = await request(app)
            .get('/users')
            .query({ page: 'abc' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });
      });

      describe('PageSize validation', () => {
        it('should reject pageSize=0', async () => {
          const res = await request(app)
            .get('/users')
            .query({ pageSize: 0 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject negative pageSize', async () => {
          const res = await request(app)
            .get('/users')
            .query({ pageSize: -5 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject pageSize exceeding max (100)', async () => {
          const res = await request(app)
            .get('/users')
            .query({ pageSize: 101 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject non-integer pageSize', async () => {
          const res = await request(app)
            .get('/users')
            .query({ pageSize: 5.5 });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject non-numeric pageSize', async () => {
          const res = await request(app)
            .get('/users')
            .query({ pageSize: 'large' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should accept pageSize at max boundary (100)', async () => {
          const res = await request(app)
            .get('/users')
            .query({ pageSize: 100 });
          
          expect(res.statusCode).toBe(200);
          expect(res.body.pagination.pageSize).toBe(100);
        });

        it('should accept pageSize at min boundary (1)', async () => {
          const res = await request(app)
            .get('/users')
            .query({ pageSize: 1 });
          
          expect(res.statusCode).toBe(200);
          expect(res.body.pagination.pageSize).toBe(1);
          expect(res.body.items).toHaveLength(1);
        });
      });

      describe('SortOrder validation', () => {
        it('should reject invalid sortOrder', async () => {
          const res = await request(app)
            .get('/users')
            .query({ sortOrder: 'ascending' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject invalid sortOrder value', async () => {
          const res = await request(app)
            .get('/users')
            .query({ sortOrder: 'invalid' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });
      });

      describe('SortBy validation', () => {
        it('should reject invalid sortBy field', async () => {
          const res = await request(app)
            .get('/users')
            .query({ sortBy: 'invalidField' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });

        it('should reject sortBy with special characters', async () => {
          const res = await request(app)
            .get('/users')
            .query({ sortBy: 'username;DROP TABLE' });
          
          expect(res.statusCode).toBe(400);
          expect(res.body.error).toBe('Validation error');
        });
      });

      describe('Combined validation errors', () => {
        it('should return all validation errors when multiple params invalid', async () => {
          const res = await request(app)
            .get('/users')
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
          .get('/users')
          .query({ search: 'Smith', page: 1, pageSize: 10 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(1);
        expect(res.body.items[0].username).toBe('Alice Smith');
      });

      it('should combine sort and pagination', async () => {
        const res = await request(app)
          .get('/users')
          .query({ sortBy: 'username', sortOrder: 'desc', page: 1, pageSize: 1 });
        
        expect(res.statusCode).toBe(200);
        expect(res.body.items).toHaveLength(1);
        expect(res.body.items[0].username).toBe('Robin Wieruch');
      });

      it('should combine search, sort and pagination', async () => {
        const res = await request(app)
          .get('/users')
          .query({ search: 'on', sortBy: 'username', sortOrder: 'asc', page: 1, pageSize: 10 });
        
        expect(res.statusCode).toBe(200);
        
        const usernames = res.body.items.map(u => u.username);
        usernames.forEach(username => {
          expect(username.toLowerCase()).toContain('on');
        });
        
        for (let i = 0; i < usernames.length - 1; i++) {
          expect(usernames[i].localeCompare(usernames[i + 1])).toBeLessThanOrEqual(0);
        }
      });

      it('should return correct results with all features combined', async () => {
        const res = await request(app)
          .get('/users')
          .query({ 
            search: 'a', 
            sortBy: 'username', 
            sortOrder: 'asc', 
            page: 1, 
            pageSize: 5 
          });
        
        expect(res.statusCode).toBe(200);
        
        const usernames = res.body.items.map(u => u.username);
        expect(usernames).toEqual([
          'Alice Smith',
          'Charlie Brown',
          'Dave Davids',
          'Diana Prince',
          'Edward Norton',
        ]);
        
        expect(res.body.pagination).toEqual({
          page: 1,
          pageSize: 5,
          totalItems: 6,
          totalPages: 2,
          hasNextPage: true,
          hasPrevPage: false,
        });
      });
    });
  });
});
