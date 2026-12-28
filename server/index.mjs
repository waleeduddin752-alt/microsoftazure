import express from 'express';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import sql from 'mssql/msnodesqlv8.js';

const DB_CONNECTION =
  process.env.DB_CONNECTION ??
  'Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\MSSQLLocalDB;Database=StudentPortal;Trusted_Connection=Yes;TrustServerCertificate=Yes;';

const pool = await new sql.ConnectionPool({ connectionString: DB_CONNECTION }).connect();

await pool.request().query(`
  IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
  BEGIN
    CREATE TABLE dbo.Users (
      id INT IDENTITY(1,1) PRIMARY KEY,
      name NVARCHAR(120) NOT NULL,
      father_name NVARCHAR(120) NOT NULL,
      email NVARCHAR(160) NOT NULL,
      roll_number NVARCHAR(60) NOT NULL,
      student_class NVARCHAR(60) NOT NULL,
      gender NVARCHAR(20) NOT NULL,
      phone NVARCHAR(40) NOT NULL,
      password_hash NVARCHAR(128) NOT NULL,
      password_salt NVARCHAR(64) NOT NULL,
      courses NVARCHAR(MAX) NOT NULL DEFAULT N'[]',
      created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
      CONSTRAINT UQ_Users_Email UNIQUE (email)
    );
  END
`);

const app = express();
app.use(express.json());

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function toPublicUser(row) {
  return {
    id: row.id,
    name: row.name,
    fatherName: row.father_name,
    email: row.email,
    rollNumber: row.roll_number,
    studentClass: row.student_class,
    gender: row.gender,
    phone: row.phone,
    courses: JSON.parse(row.courses),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

function findUserByEmail(email) {
  return pool
    .request()
    .input('email', sql.NVarChar(160), email)
    .query('SELECT * FROM dbo.Users WHERE email = @email')
    .then((result) => result.recordset[0]);
}

app.get('/api/health', async (req, res) => {
  const result = await pool.request().query('SELECT DB_NAME() AS name');
  res.json({
    ok: true,
    database: 'sqlserver-localdb',
    server: '(localdb)\\MSSQLLocalDB',
    databaseName: result.recordset[0].name,
  });
});

app.post('/api/register', async (req, res) => {
  try {
    const body = req.body ?? {};
    const { name, fatherName, email, rollNumber, studentClass, gender, phone, password } = body;
    const courses = body.courses;

    const textFields = { name, fatherName, email, rollNumber, studentClass, gender, phone };
    const missing = Object.entries(textFields)
      .filter(([, value]) => typeof value !== 'string' || !value.trim())
      .map(([key]) => key);

    if (missing.length > 0) {
      return res.status(400).json({ ok: false, message: 'Please fill all required fields!' });
    }

    if (!EMAIL_PATTERN.test(email.trim())) {
      return res.status(400).json({ ok: false, message: 'Please enter a valid email address!' });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res
        .status(400)
        .json({ ok: false, message: 'Password must be at least 6 characters long!' });
    }

    const courseList = Array.isArray(courses)
      ? courses.filter((course) => typeof course === 'string')
      : [];

    const normalizedEmail = email.trim().toLowerCase();

    if (await findUserByEmail(normalizedEmail)) {
      return res.status(409).json({ ok: false, message: 'Email already registered!' });
    }

    const { salt, hash } = hashPassword(password);

    const result = await pool
      .request()
      .input('name', sql.NVarChar(120), name.trim())
      .input('fatherName', sql.NVarChar(120), fatherName.trim())
      .input('email', sql.NVarChar(160), normalizedEmail)
      .input('rollNumber', sql.NVarChar(60), rollNumber.trim())
      .input('studentClass', sql.NVarChar(60), studentClass)
      .input('gender', sql.NVarChar(20), gender)
      .input('phone', sql.NVarChar(40), phone.trim())
      .input('passwordHash', sql.NVarChar(128), hash)
      .input('passwordSalt', sql.NVarChar(64), salt)
      .input('courses', sql.NVarChar(sql.MAX), JSON.stringify(courseList))
      .query(`
        INSERT INTO dbo.Users
          (name, father_name, email, roll_number, student_class, gender, phone, password_hash, password_salt, courses)
        OUTPUT INSERTED.*
        VALUES (@name, @fatherName, @email, @rollNumber, @studentClass, @gender, @phone, @passwordHash, @passwordSalt, @courses)
      `);

    return res.status(201).json({
      ok: true,
      message: 'Registration successful! Please login.',
      user: toPublicUser(result.recordset[0]),
    });
  } catch (error) {
    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({ ok: false, message: 'Email already registered!' });
    }

    console.error('[register]', error);
    return res.status(500).json({ ok: false, message: 'Something went wrong. Please try again.' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ ok: false, message: 'Please enter Email and Password!' });
    }

    const row = await findUserByEmail(email.trim().toLowerCase());

    if (!row || !verifyPassword(password, row.password_salt, row.password_hash)) {
      return res.status(401).json({ ok: false, message: 'Invalid Email or Password!' });
    }

    return res.json({ ok: true, message: 'Login successful!', user: toPublicUser(row) });
  } catch (error) {
    console.error('[login]', error);
    return res.status(500).json({ ok: false, message: 'Something went wrong. Please try again.' });
  }
});

// Development helper: view saved students at http://localhost:3000/api/users
app.get('/api/users', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT * FROM dbo.Users ORDER BY id DESC');
    const users = result.recordset.map(toPublicUser);
    return res.json({ ok: true, count: users.length, users });
  } catch (error) {
    console.error('[users]', error);
    return res.status(500).json({ ok: false, message: 'Something went wrong. Please try again.' });
  }
});

app.use((req, res) => {
  res.status(404).json({ ok: false, message: 'Not found' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Student Portal API running at http://localhost:${PORT}`);
  console.log('SQL Server database: (localdb)\\MSSQLLocalDB -> StudentPortal');
});
