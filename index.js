import express from 'express';
import dotenv from 'dotenv';
import morgan from 'morgan';
import helmet from 'helmet';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import cookieParser from 'cookie-parser';
import cors from 'cors'


dotenv.config();
const app = express();
const PORT = process.env.PORT;

//  Rate Limiting
const Limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again later"
});
app.use('/api', Limiter);

//  Security Middleware
app.use(helmet());
app.use(mongoSanitize());
app.use(cookieParser())


app.use(hpp());

//  Logging Middleware
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

//  Body Parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// cors configuration
  app.use(cors({
  origin: process.env.CLIENT_ || "http://localhost:5173 ,",
  credentials:true,
  methods:["GET","POST","DELETE" ,"PATCH","OPTIONS" ,"PUT"]
}))

//  404 Handler
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found"
  });
});

//  Start Server
app.listen(PORT, () => {
  console.log(`Server is running at ${PORT} in ${process.env.NODE_ENV} mode`);
});