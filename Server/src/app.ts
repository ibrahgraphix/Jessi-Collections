// app.ts
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import routes from "./routes";
import productsRoutes from "./routes/product";
import { errorHandler } from "./middlewares/errorHandler";
import sellerRoutes from "./routes/seller";
import adminRouter from "./routes/admin";

dotenv.config();

const app = express();

const defaultOrigins = [
  "http://localhost:3000",
  "https://jessi.co.tz",
  "https://www.jessi.co.tz",
  "https://jessicollections.vercel.app"
];
const envOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

const corsOptions = {
  origin: (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
  ) => {
    // If no origin (e.g. curl, Postman), allow it.
    if (!origin) return callback(null, true);
    
    // Normalize origin for comparison (remove trailing slash, keep lower case)
    const normalizedOrigin = origin.replace(/\/$/, "").toLowerCase();
    const isAllowed = allowedOrigins.some(ao => {
        const normalizedAo = ao.replace(/\/$/, "").toLowerCase();
        return normalizedAo === normalizedOrigin || normalizedAo === "*";
    });

    if (isAllowed) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked for origin: ${origin}. Allowed origins: ${allowedOrigins.join(", ")}`);
      // Instead of failing with an error, we just don't set the header.
      // But for debugging, we can return null, true if we want to bypass,
      // right now we'll stick to failing but without throwing a global error that hides headers.
      callback(null, false);
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

// apply middlewares
app.use(cors(corsOptions)); // enable CORS for all routes with the options above
app.options("*", cors(corsOptions)); // explicitly handle preflight requests
app.use(express.json());

app.use("/api", routes);
app.use("/", routes);

// Health check
app.get("/api/health", (req, res) => res.json({ status: "ok", message: "Bakend is running" }));
app.get("/health", (req, res) => res.json({ status: "ok" }));

// global error handler
app.use(errorHandler);
//Products route
app.use("/api", productsRoutes);
app.use("/api", sellerRoutes);
app.use("/api/admin", adminRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
