import 'dotenv/config';                 // loads .env locally; no harm in Azure
import express from 'express';
import cors from 'cors';
import { Sequelize, DataTypes } from 'sequelize';
import pg from 'pg';

const app = express();
app.use(cors());                        // minimal; allows all origins


const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',               // for Render.com PostgreSQL
  logging: false,
 dialectOptions: {
     ssl: { require: true, rejectUnauthorized: false }  // for Render.com PostgreSQL
 }
});

app.use(express.json());

// Minimal inline model mapped to existing table/columns
const Puppy = sequelize.define('Puppy', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name:         { type: DataTypes.STRING(100), allowNull: false },
  breed:        { type: DataTypes.STRING(100), allowNull: true },
  weight_lbs:   { type: DataTypes.DECIMAL(5,2), allowNull: true },
  arrival_date: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
  vaccinated:   { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, {
  tableName: 'puppies',   // exact table name
  schema: 'public',       // 👈 add this
  timestamps: false,
  freezeTableName: true
});

app.get('/api/health', async (_req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ ok: true, db: 'connected', time: new Date().toISOString() });
  } catch (err) {
    console.error('[DB AUTH ERROR]', err); // <— dump full error
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET all
app.get('/api/puppies', async (req, res) => {
  const data = await Puppy.findAll();
  res.json(data);
});

// GET by id
app.get('/api/puppies/:id', async (req, res) => {
  const data = await Puppy.findByPk(req.params.id);
  res.json(data);
});

// POST create
app.post('/api/puppies', async (req, res) => {
  const data = await Puppy.create(req.body);
  res.json(data);
});

// PUT update
app.put('/api/puppies/:id', async (req, res) => {
  const item = await Puppy.findByPk(req.params.id);
  await item.update(req.body);
  res.json(item);
});

// DELETE remove
app.delete('/api/puppies/:id', async (req, res) => {
  const item = await Puppy.findByPk(req.params.id);
  await item.destroy();
  res.json({ deleted: true });
});

// Start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});