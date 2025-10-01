import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// --- API ROUTES ---

app.post('/api/manifests', async (req, res) => {
  try {
    const { instituteName, batch, studentCount, merkleRoot, txHash } = req.body;
    let institute = await prisma.institute.findUnique({ where: { name: instituteName } });
    if (!institute) {
      institute = await prisma.institute.create({ data: { name: instituteName } });
    }
    const manifest = await prisma.manifest.create({
      data: {
        batch, studentCount, merkleRoot, txHash, instituteId: institute.id, isApproved: true,
      }
    });
    res.status(201).json(manifest);
  } catch (error) {
    console.error(error); // <-- ADDED THIS LINE
    res.status(500).json({ error: "Failed to create manifest" });
  }
});

app.post('/api/legacy', async (req, res) => {
  try {
    const { rollNo, name, institute, year } = req.body;
    const legacyRequest = await prisma.legacyCertificate.create({ data: { rollNo, name, institute, year } });
    res.status(201).json(legacyRequest);
  } catch (error) {
    console.error(error); // <-- ADDED THIS LINE
    res.status(500).json({ error: "Failed to submit legacy certificate" });
  }
});

// Add console.error to all other routes as well...
// (The full, correct code is below for simplicity)

app.get('/api/stats', async (req, res) => {
  try {
    const manifestCount = await prisma.manifest.count();
    const certificateCount = await prisma.certificate.count();
    const legacyCount = await prisma.legacyCertificate.count({ where: { status: 'PENDING' } }); // Use ENUM value
    res.json({ manifestCount, certificateCount, legacyCount });
  } catch (error) {
    console.error(error); // <-- ADDED THIS LINE
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

app.get('/api/legacy/pending', async (req, res) => {
  try {
    const requests = await prisma.legacyCertificate.findMany({ where: { status: 'PENDING' } }); // Use ENUM value
    res.json(requests);
  } catch (error) {
    console.error(error); // <-- ADDED THIS LINE
    res.status(500).json({ error: "Failed to fetch pending requests" });
  }
});

app.put('/api/legacy/approve/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { txHash } = req.body;
    const approvedRequest = await prisma.legacyCertificate.update({
      where: { id: parseInt(id) },
      data: { status: 'APPROVED', txHash } // Use ENUM value
    });
    res.json(approvedRequest);
  } catch (error) {
    console.error(error); // <-- ADDED THIS LINE
    res.status(500).json({ error: "Failed to approve request" });
  }
});

app.get('/api/verify/:search', async (req, res) => {
  try {
    const { search } = req.params;
    const cert = await prisma.certificate.findFirst({
      where: { OR: [{ hash: search }, { rollNo: search }] },
      include: { manifest: { include: { institute: true } } }
    });
    if (cert) return res.json({ status: 'valid', data: cert });

    const legacyCert = await prisma.legacyCertificate.findFirst({ where: { rollNo: search } });
    if (legacyCert) {
      return res.json({
        status: legacyCert.status === 'APPROVED' ? 'legacy-verified' : 'legacy-pending', // Use ENUM value
        data: legacyCert
      });
    }
    return res.status(404).json({ status: 'invalid' });
  } catch (error) {
    console.error(error); // <-- ADDED THIS LINE
    res.status(500).json({ error: "Verification failed" });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:3001`));