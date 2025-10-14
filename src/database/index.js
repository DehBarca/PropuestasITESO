import mongoose from "mongoose";

export const dbConnect = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Database connected successfully");

    // Eventos de conexión
    mongoose.connection.on("error", (err) => {
      console.error("❌ Database connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️  Database disconnected");
    });

    mongoose.connection.on("reconnected", () => {
      console.log("🔄 Database reconnected");
    });
  } catch (error) {
    console.error("❌ Failed to connect to database:", error.message);
    throw error;
  }
};

// Solo usar en tests o para graceful shutdown
export const dbDisconnect = async () => {
  try {
    await mongoose.connection.close();
    console.log("🔌 Database disconnected gracefully");
  } catch (error) {
    console.error("❌ Error disconnecting database:", error.message);
    throw error;
  }
};
