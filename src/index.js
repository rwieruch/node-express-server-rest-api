import 'dotenv/config';
import createApp from './app';

const app = createApp();

app.listen(process.env.PORT, () =>
  console.log(`Example app listening on port ${process.env.PORT}!`),
);
