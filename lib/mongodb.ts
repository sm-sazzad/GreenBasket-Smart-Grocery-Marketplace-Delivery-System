import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI!;
const dbName = process.env.DB_NAME || "greenbasket";

// Save the client on globalThis so Next.js and Vercel reuse ONE connection
const globalForMongo = globalThis as {
  mongoClient?: MongoClient;
};

export const client =
  globalForMongo.mongoClient ??
  new MongoClient(uri, {
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 10000,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
  });

globalForMongo.mongoClient = client;

export const db = client.db(dbName);
