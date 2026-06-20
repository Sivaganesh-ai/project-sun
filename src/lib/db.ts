// import dns from "node:dns";

// dns.setServers(["1.1.1.1", "8.8.8.8"]);
// dns.setDefaultResultOrder("ipv4first");

import mongoose from "mongoose";


const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error(
    "Please define MONGODB_URI in .env.local"
  );
}

const cached = global as typeof global & {
  mongoose?: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
};

if (!cached.mongoose) {
  cached.mongoose = {
    conn: null,
    promise: null,
  };
}

export async function connectDB() {
  if (cached.mongoose?.conn) {
    return cached.mongoose.conn;
  }

  if (!cached.mongoose?.promise) {
    cached.mongoose!.promise = mongoose.connect(
      MONGODB_URI,
      {
        serverSelectionTimeoutMS: 10000,
      }
    );
  }

  try {
    cached.mongoose!.conn =
      await cached.mongoose!.promise;

    console.log("MongoDB Connected");

    return cached.mongoose!.conn;
  } catch (error) {
    cached.mongoose!.promise = null;
    throw error;
  }
}
