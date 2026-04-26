const express = require('express');
const cors = require('cors');
require('dotenv').config();
const path = require('path');

const studentController = require('./controllers/studentController');
const placementController = require('./controllers/placementController');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes

// Students
app.get('/api/students', studentController.getAllStudents);
app.post('/api/students', studentController.createStudent);
app.get('/api/students/:id', studentController.getStudentById);
app.put('/api/students/:id', studentController.updateStudent);
app.delete('/api/students/:id', studentController.deleteStudent);

// Companies & Jobs
app.get('/api/companies', placementController.getAllCompanies);
app.post('/api/companies', placementController.createCompany);
app.put('/api/companies/:id', placementController.updateCompany);
app.delete('/api/companies/:id', placementController.deleteCompany);

app.get('/api/jobs', placementController.getAllJobs);
app.post('/api/jobs', placementController.createJob);
app.put('/api/jobs/:id', placementController.updateJob);
app.delete('/api/jobs/:id', placementController.deleteJob);

// Applications
app.get('/api/applications', placementController.getAllApplications);
app.post('/api/applications', placementController.applyForJob);
app.put('/api/applications/:id', placementController.updateApplication);
app.delete('/api/applications/:id', placementController.deleteApplication);

// Trainings
app.get('/api/trainings', placementController.getAllTrainings);
app.post('/api/trainings', placementController.createTraining);
app.put('/api/trainings/:id', placementController.updateTraining);
app.delete('/api/trainings/:id', placementController.deleteTraining);



// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
