import dotenv from "dotenv";
dotenv.config();

export default {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI,
  dbName: process.env.MONGO_DB,
  mongoUser: process.env.MONGO_USERNAME,
  mongoPass: process.env.MONGO_PASSWORD,
  name: process.env.NAME,
};
