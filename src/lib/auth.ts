import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongoUri = process.env.BETTER_AUTH_DB_URI as string;
const dbName = process.env.DB_NAME || "bd_blood_donation_db";

const globalForMongo = globalThis as unknown as {
  __bdBloodMongoClient?: MongoClient;
};

function getMongoClient() {
  if (!globalForMongo.__bdBloodMongoClient) {
    const mc = new MongoClient(mongoUri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 30000,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 20000,
      retryWrites: true,
      retryReads: true,
    });
    mc.on("topologyClosed", () => {
      if (globalForMongo.__bdBloodMongoClient === mc) {
        globalForMongo.__bdBloodMongoClient = undefined;
      }
    });
    globalForMongo.__bdBloodMongoClient = mc;
  }
  return globalForMongo.__bdBloodMongoClient;
}

const client = getMongoClient();
const db = client.db(dbName);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [
    process.env.BETTER_AUTH_URL || "http://localhost:3000",
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    "https://bd-blood-donation-client.vercel.app",
    "http://localhost:3000",
  ],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      avatar: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      bloodGroup: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      district: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      upazila: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "donor",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60 * 24 * 5,
    },
  },
  plugins: [jwt()],
  database: mongodbAdapter(db, {
    client,
  }),
});
