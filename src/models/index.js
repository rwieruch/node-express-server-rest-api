const initialUsers = {
  1: {
    id: '1',
    username: 'Robin Wieruch',
  },
  2: {
    id: '2',
    username: 'Dave Davids',
  },
};

const initialMessages = {
  1: {
    id: '1',
    text: 'Hello World',
    userId: '1',
  },
  2: {
    id: '2',
    text: 'By World',
    userId: '2',
  },
};

const models = {
  users: JSON.parse(JSON.stringify(initialUsers)),
  messages: JSON.parse(JSON.stringify(initialMessages)),
  resetModels: () => {
    models.users = JSON.parse(JSON.stringify(initialUsers));
    models.messages = JSON.parse(JSON.stringify(initialMessages));
  },
};

export default models;
