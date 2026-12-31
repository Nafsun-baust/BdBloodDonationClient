import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongoUri = process.env.BETTER_AUTH_DB_URI as string;
const dbName = process.env.DB_NAME || "bd_blood_donation_db";

function buildAuthInstance() {
  const client = new MongoClient(mongoUri, {
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 30000,
    serverSelectionTimeoutMS: 20000,
    connectTimeoutMS: 15000,
    socketTimeoutMS: 25000,
    retryWrites: true,
    retryReads: true,
  });

  let closed = false;
  const markClosed = () => {
    closed = true;
  };
  client.on("topologyClosed", markClosed);
  client.on("close", markClosed);

  const db = client.db(dbName);

  const instance = betterAuth({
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

  return {
    instance,
    client,
    isClosed: () => closed,
  };
}

type AuthHolder = ReturnType<typeof buildAuthInstance>;

const globalForAuth = globalThis as unknown as {
  __bdBloodAuthHolder?: AuthHolder;
};

export function getAuth() {
  if (!globalForAuth.__bdBloodAuthHolder || globalForAuth.__bdBloodAuthHolder.isClosed()) {
    globalForAuth.__bdBloodAuthHolder = buildAuthInstance();
  }
  return globalForAuth.__bdBloodAuthHolder.instance;
}

export function resetAuthInstance() {
  const prev = globalForAuth.__bdBloodAuthHolder;
  globalForAuth.__bdBloodAuthHolder = undefined;
  if (prev) {
    prev.client.close().catch(() => {});
  }
}

export type AuthInstance = ReturnType<typeof getAuth>;
