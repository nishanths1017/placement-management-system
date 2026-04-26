const db = require('../config/db');

exports.getAllStudents = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM students ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server Error' });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM students WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server Error' });
  }
};

exports.createStudent = async (req, res) => {
  try {
    const { name, roll_number, branch, cgpa, email, phone, skills } = req.body;
    const result = await db.query(
      'INSERT INTO students (name, roll_number, branch, cgpa, email, phone, skills) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [name, roll_number, branch, cgpa, email, phone, skills]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === '23505') { // unique violation
       return res.status(400).json({ error: 'Roll number or email already exists' });
    }
    res.status(500).json({ error: 'Server Error' });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, roll_number, branch, cgpa, email, phone, skills } = req.body;
    const result = await db.query(
      'UPDATE students SET name=$1, roll_number=$2, branch=$3, cgpa=$4, email=$5, phone=$6, skills=$7 WHERE id=$8 RETURNING *',
      [name, roll_number, branch, cgpa, email, phone, skills, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server Error' });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM students WHERE id=$1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server Error' });
  }
};
