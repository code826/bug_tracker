const mongoose = require('mongoose');

async function connectDatabase(mongodbUri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongodbUri, {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
  });
}

async function disconnectDatabase() {
  await mongoose.disconnect();
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
