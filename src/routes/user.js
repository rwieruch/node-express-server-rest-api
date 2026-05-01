import { Router } from 'express';
import { validateListQuery } from '../middleware/validation';
import { applyListFilters } from '../utils/listUtils';

const router = Router();

const USER_SORT_FIELDS = ['id', 'username'];
const USER_SEARCH_FIELDS = ['username'];

router.get('/', validateListQuery(USER_SORT_FIELDS), (req, res) => {
  const users = Object.values(req.context.models.users);
  const result = applyListFilters(users, req.query, USER_SEARCH_FIELDS);
  return res.json(result);
});

router.get('/:userId', (req, res) => {
  return res.send(req.context.models.users[req.params.userId]);
});

export default router;
