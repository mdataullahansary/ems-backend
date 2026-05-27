import dotenv from 'dotenv';
import app from './app.js';
import connnectDB from './db/index.js';

dotenv.config({
  path: './.env',
});

const PORT = process.env.PORT || 3000;

connnectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to the database', err);
    process.exit(1);
  });
