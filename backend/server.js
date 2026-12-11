import express from "express"
import helmet from "helmet"
import morgan from "morgan"
import cors from "cors"
import cookieParser from "cookie-parser"
import dotenv from "dotenv"
import ticketRoutes from "./routes/ticketRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import noticeRoutes from "./routes/noticeRoutes.js";
import {aj} from "./lib/arcjet.js"
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enhanced security configuration
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Add cookie parser middleware globally
app.use(cookieParser());

// CORS configuration - production ready with debugging
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('FRONTEND_URL:', process.env.FRONTEND_URL);

// Always include Vercel domain, plus any additional frontend URL
const allowedOrigins = [
    'https://tick-ticki2.vercel.app', // Always allow your Vercel domain
    'https://tick-ticki2.vercel.app',
];

// Add environment variable URL if it exists and is different
if (process.env.FRONTEND_URL && !allowedOrigins.includes(process.env.FRONTEND_URL)) {
    allowedOrigins.push(process.env.FRONTEND_URL);
}

console.log('Allowed CORS origins:', allowedOrigins);

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'Cache-Control', 'Pragma']
}));

// Enhanced Helmet configuration with CSP
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "https://tick-ticki2.vercel.app"],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
        },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(morgan("dev")); //log the requests to the console

// Test endpoint to verify server is working
app.get('/api/test', (req, res) => {
    res.json({ 
        message: 'Server is working!',
        timestamp: new Date().toISOString(),
        cors: 'enabled',
        cookies: req.headers.cookie ? 'present' : 'none'
    });
});

// Apply arcjet to rate-limit all routes
app.use(async (req, res, next) => {
    console.log('=== Arcjet Debug ===');
    console.log('Request URL:', req.url);
    console.log('Request method:', req.method);
    console.log('Request origin:', req.headers.origin);
    
    
    try {
        const decision = await aj.protect(req, {
            requested: 1 // Specifies that each request consumes 1 token
        });
        console.log('Arcjet decision:', decision.isDenied() ? 'DENIED' : 'ALLOWED');

        if (decision.isDenied()) {
            console.log('Arcjet denied request:', decision.reason);
            if (decision.reason.isRateLimit()) {
                return res.status(429).json({ error: "Too many requests, try again later" });
            } else if (decision.reason.isBot()) {
                return res.status(403).json({ error: "Bot access denied" });
            } else {
                return res.status(403).json({ error: "Forbidden" });
            }
        }

        // Check for spoofed bots
        if (decision.results.some((result) => result.reason.isBot() && result.reason.isSpoofed())) {
            console.log('Spoofed bot detected');
return res.status(403).json({ error: "Spoofed bot detected" });
        }

        console.log('Arcjet allowed request');
        next(); // Continue to the next middleware
    } catch (error) {
        console.error("Arcjet error:", error);
        next(error); // Pass errors to the error handler
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notices", noticeRoutes);

app.listen(PORT, () => {
    console.log("Server is working!");
console.log("NODE_ENV: " + process.env.NODE_ENV);
});