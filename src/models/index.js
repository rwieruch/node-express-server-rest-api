const initialUsers = {
  1: {
    id: '1',
    username: 'Robin Wieruch',
  },
  2: {
    id: '2',
    username: 'Dave Davids',
  },
  3: {
    id: '3',
    username: 'Alice Smith',
  },
  4: {
    id: '4',
    username: 'Bob Johnson',
  },
  5: {
    id: '5',
    username: 'Charlie Brown',
  },
  6: {
    id: '6',
    username: 'Diana Prince',
  },
  7: {
    id: '7',
    username: 'Edward Norton',
  },
  8: {
    id: '8',
    username: 'Fiona Green',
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
  3: {
    id: '3',
    text: 'This is a test message',
    userId: '1',
  },
  4: {
    id: '4',
    text: 'Another message here',
    userId: '3',
  },
  5: {
    id: '5',
    text: 'Testing pagination feature',
    userId: '2',
  },
  6: {
    id: '6',
    text: 'Search functionality works',
    userId: '4',
  },
  7: {
    id: '7',
    text: 'Sorting by different fields',
    userId: '1',
  },
  8: {
    id: '8',
    text: 'Last message for testing',
    userId: '5',
  },
  9: {
    id: '9',
    text: 'Extra message one',
    userId: '6',
  },
  10: {
    id: '10',
    text: 'Extra message two',
    userId: '7',
  },
  11: {
    id: '11',
    text: 'Eleventh message here',
    userId: '8',
  },
  12: {
    id: '12',
    text: 'Twelfth message testing',
    userId: '1',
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
