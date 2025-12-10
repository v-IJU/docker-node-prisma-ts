import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { prisma } from './lib/prisma';
import path from 'path';

// --- CONFIGURATION CONSTANTS ---
const MAX_REQUEST_BODY_LIMIT = '16kb';

const app: Express = express();

// --- PRODUCTION MIDDLEWARE & SECURITY ---
// 1. Helmet: Sets various HTTP headers to help secure your app.
app.use(helmet());

// 2. CORS: Configure for production access (use a specific domain, not '*')
const isProduction = process.env.NODE_ENV === 'production';

// Read from .env file OR fallback to localhost for testing
const envOrigin = process.env.CORS_ORIGIN || 'http://localhost:4000';

const allowedOrigins = isProduction
  ? [envOrigin, 'http://localhost:4000'] // Allow defined origin AND localhost (for local prod testing)
  : ['*'];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes('*') || allowedOrigins.some((ao) => origin.includes(ao))) {
        return callback(null, true);
      }
      callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true, // allow cookies/auth headers to be sent
  }),
);

// 3. Request Body Parsing
app.use(express.json({ limit: MAX_REQUEST_BODY_LIMIT }));
app.use(express.urlencoded({ extended: true })); // Handle URL-encoded data

// 4. Morgan: HTTP Request Logger (use a less verbose format for production)
app.use(morgan(isProduction ? 'combined' : 'dev'));

app.use(
  '/public',
  express.static(path.join(process.cwd(), 'public'), {
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  }),
);

// 5. Test Database Connection
app.get('/test-db', async (req: Request, res: Response) => {
  try {
    // Use a simple non-resource-intensive query for a health check
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ok', message: 'Database connected successfully!' });
  } catch (error: any) {
    console.error('DB Health Check Error:', error.message);
    res.status(503).json({
      status: 'error',
      message: 'Service Unavailable: Database connection failed.',
    });
  }
});

// --- ROUTE HANDLERS ---
import healthRouter from './routes/health';
import customerAuthRouter from './routes/v1/customer/auth.customer.route';
import adminAuthRouter from './routes/v1/admin/auth.admin.route';
import roleRouter from './routes/v1/admin/role.admin.route';
import userRoleRouter from './routes/v1/admin/userRole.admin.route';
import userPermissionRouter from './routes/v1/admin/permission.admin.route';
import userRolePermissionRouter from './routes/v1/admin/rolePermission.admin.route';
import userCategoryRouter from './routes/v1/admin/category.admin.route';
import userRouter from './routes/v1/admin/user.admin.route';
import tagRouter from './routes/v1/admin/tag.admin.route';
import categoryType from './routes/v1/admin/category-att-type.admin.route';
import { errorHandler } from './middleware/common/errorHandler.middleware';

app.use('/health', healthRouter);
app.use('/api/v1/auth', customerAuthRouter);
app.use('/api/v1/admin-auth', adminAuthRouter);
app.use('/api/v1/role', roleRouter);
app.use('/api/v1/user-role', userRoleRouter);
app.use('/api/v1/permission', userPermissionRouter);
app.use('/api/v1/role-permission', userRolePermissionRouter);
app.use('/api/v1/category', userCategoryRouter);
app.use('/api/v1/user', userRouter);
app.use('/api/v1/tag', tagRouter);
app.use('/api/v1/category-att-type', categoryType);

// --- GLOBAL ERROR HANDLER (Centralized) ---
// This middleware runs last for any unhandled errors
// ============================================================
// 👇 NEW: SERVE REACT FRONTEND (Production/Docker Only)
// ============================================================
if (isProduction) {
  // 1. Compute the path to the React 'dist' folder
  // Assuming your backend compiles to 'dist/' (root) and client is in 'client/dist'
  const clientBuildPath = path.join(process.cwd(), 'client', 'dist');

  // 2. Serve static assets (JS, CSS, Images)
  app.use(express.static(clientBuildPath));

  // 3. Catch-All Handler: Serve index.html for any unknown route
  // We exclude '/api' so missing API routes return 404, not HTML
  app.get(/.*/, (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    // Ensure 'clientBuildPath' is defined or imported correctly
    res.sendFile(path.join(process.cwd(), 'client', 'dist', 'index.html'));
  });
}
// ============================================================
app.use(errorHandler);

export default app;
