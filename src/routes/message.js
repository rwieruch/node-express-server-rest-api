import { v4 as uuidv4 } from 'uuid';
import { Router } from 'express';
import { validateListQuery } from '../middleware/validation';
import { applyListFilters } from '../utils/listUtils';

const router = Router();

const MESSAGE_SORT_FIELDS = ['id', 'text', 'userId'];
const MESSAGE_SEARCH_FIELDS = ['text'];

router.get('/', validateListQuery(MESSAGE_SORT_FIELDS), (req, res) => {
  const messages = Object.values(req.context.models.messages);
  const result = applyListFilters(messages, req.query, MESSAGE_SEARCH_FIELDS);
  return res.json(result);
});

router.get('/:messageId', (req, res) => {
  return res.send(req.context.models.messages[req.params.messageId]);
});

router.post('/', (req, res) => {
  const id = uuidv4();
  const message = {
    id,
    text: req.body.text,
    userId: req.context.me.id,
  };

  req.context.models.messages[id] = message;

  return res.send(message);
});

router.delete('/:messageId', (req, res) => {
  const {
    [req.params.messageId]: message,
    ...otherMessages
  } = req.context.models.messages;

  req.context.models.messages = otherMessages;

  return res.send(message);
});

router.put('/:messageId', (req, res) => {
  const {
    [req.params.messageId]: message
  } = req.context.models.messages;

  const updatedMessage = {
    ...message,
    text: req.body.text
  };

  req.context.models.messages[req.params.messageId] = updatedMessage;

  return res.send(updatedMessage);
})

export default router;
