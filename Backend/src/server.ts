
import app from "./app.js";

import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database.js";

import { env } from "./config/env.js";

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    const server = app.listen(env.PORT, () => {
      console.log(
        `Server running on http://localhost:${env.PORT}`,
      );

      console.log(`Environment: ${env.NODE_ENV}`);
    });

    const shutdown = async (): Promise<void> => {
      console.log("Shutting down server...");

      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start server:", error);

    await disconnectDatabase();

    process.exit(1);
  }
};

void startServer();
