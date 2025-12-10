// src/routes/customer/customerAuth.ts
import express from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../../lib/prisma';
import { generateToken } from '../../utils/jwt';
import { authenticateCustomer } from '../../middleware/auth';
import { Customer } from '../../lib/generated/prisma/client';

const router = express.Router();

// Helper type for requests with the attached customer object
interface AuthRequest extends express.Request {
  customer?: Customer;
}

/**
 * 1. Customer Registration (Signup)
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!email || !password || !name) {
    return res.status(400).json({ message: 'Missing required fields: name, email, and password.' });
  }

  try {
    // Check if customer already exists
    const existingCustomer = await prisma.customer.findUnique({ where: { email } });
    if (existingCustomer) {
      return res.status(409).json({ message: 'Email already registered.' });
    }

    // Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create Customer record
    const newCustomer = await prisma.customer.create({
      data: {
        name,
        email,
        password: hashedPassword,
        isActive: true,
      },
    });

    // Generate Token
    const token = generateToken(newCustomer.id, newCustomer.email);

    res.status(201).json({
      token,
      customer: { id: newCustomer.id, name: newCustomer.name, email: newCustomer.email },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

/**
 * 2. Customer Login
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  try {
    const customer = await prisma.customer.findUnique({ where: { email } });

    if (!customer || !customer.isActive) {
      return res.status(401).json({ message: 'Invalid credentials or inactive account.' });
    }

    // Compare Password
    const isValidPassword = await bcrypt.compare(password, customer.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // Generate Token
    const token = generateToken(customer.id, customer.email);

    res.json({
      token,
      customer: { id: customer.id, name: customer.name, email: customer.email },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

/**
 * 3. Get Authenticated User Profile
 * GET /api/auth/me
 * Requires the JWT middleware
 */
router.get('/me', authenticateCustomer, async (req: AuthRequest, res) => {
  // req.customer is populated by the authenticateCustomer middleware
  const customer = req.customer;

  // Retrieve customer data including profile image details
  try {
    const profile = await prisma.customer.findUnique({
      where: { id: customer!.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        preferredLanguage: true,
        profileImage: {
          select: {
            storagePath: true,
            filename: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({ message: 'Customer profile not found.' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error retrieving profile.' });
  }
});

export default router;
