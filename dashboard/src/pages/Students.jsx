import { TextField, Button, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, MenuItem, Typography, Box } from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import './Students.css';
import { useState, useEffect } from "react";
import axios from 'axios';
  
const initialStudentState = {
  id: "",
  firstName: "",
  middleName: "",
  lastName: "",
  course: "",
  yearLevel: "",
  photoUrl: "",
};

function Students() {
  
  const [student, setStudent] = useState(initialStudentState);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const courseOptions = [
    'BS Information Technology',
    'BS Computer Science',
    'BS Library Information Science',
    'BS Civil Engineering',
    'BS Computer Engineering',
    'BS Electrical Engineering',
    'BS Architecture',
    'BS Electronics Engineering',
  ];

  const sanitizeName = (value) => value.replace(/[^A-Za-z\s'-]/g, '');
  const sanitizeId = (value) => value.replace(/\D/g, '');

  const validateStudent = () => {
    if (!student.id || !student.firstName || !student.lastName || !student.course || !student.yearLevel) {
      setError('Please fill in all fields');
      return false;
    }

    if (!/^\d+$/.test(student.id)) {
      setError('ID must be an integer');
      return false;
    }

    if (!/^[A-Za-z\s'-]+$/.test(student.firstName)) {
      setError('First name cannot contain numbers or special characters');
      return false;
    }

    if (student.middleName && !/^[A-Za-z\s'-]+$/.test(student.middleName)) {
      setError('Middle name cannot contain numbers or special characters');
      return false;
    }

    if (!/^[A-Za-z\s'-]+$/.test(student.lastName)) {
      setError('Last name cannot contain numbers or special characters');
      return false;
    }

    const year = Number(student.yearLevel);
    if (!Number.isInteger(year) || year < 1 || year > 5) {
      setError('Year level must be between 1 and 5');
      return false;
    }

    return true;
  };

  const normalizedStudent = (studentData) => {
    const normalized = {
      id: Number(studentData.id),
      firstName: studentData.firstName,
      lastName: studentData.lastName,
      course: studentData.course,
      yearLevel: Number(studentData.yearLevel),
    };

    // Include middleName if it exists and is not empty
    if (studentData.middleName && studentData.middleName.trim()) {
      normalized.middleName = studentData.middleName.trim();
    }

    if (studentData.photoUrl) {
      normalized.photoUrl = studentData.photoUrl;
    }

    return normalized;
  };

  const [savedStudent, setSavedStudent] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editIndex, setEditIndex] = useState(null);

  const API_BASE_URL = 'http://localhost:1337';

  useEffect(() => {
    fetchStudents();
  }, []);

  //API to fetch all students from students.json
  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/students-db`);
      setStudents(response.data);
      setError(null);
    } catch (err) {
      console.error('Fetch error:', err.message);
      console.error('Error details:', err.response?.data || err);
      setError(`Failed to fetch students: ${err.message}`);
    }
  };

  //Handle input change for student form
  const handleStudent = (e) => {
    const { name, value } = e.target;

    if (name === 'firstName' || name === 'lastName' || name === 'middleName') {
      setStudent({
        ...student,
        [name]: sanitizeName(value),
      });
      return;
    }

    if (name === 'id') {
      setStudent({
        ...student,
        [name]: sanitizeId(value),
      });
      return;
    }

    setStudent({
      ...student,
      [name]: value,
    });
  };

  const handlePhotoChange = (e) => {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    } else {
      setPhotoFile(null);
      setPhotoPreview(null);
    }
  };

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  //Error handling if all fields are filled
  const handleAddStudent = async () => {
    if (!validateStudent()) {
      return;
    }

    if (!window.confirm('Are you sure you want to add this student?')) {
      return;
    }

    setLoading(true);
    setError(null);

    //API to add a student to students.json 
    try {
      const payload = normalizedStudent(student);
      const formData = new FormData();
      formData.append('id', payload.id);
      formData.append('firstName', payload.firstName);
      if (payload.middleName) {
        formData.append('middleName', payload.middleName);
      }
      formData.append('lastName', payload.lastName);
      formData.append('course', payload.course);
      formData.append('yearLevel', payload.yearLevel);
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      const response = await axios.post(`${API_BASE_URL}/add-student-db`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSavedStudent(response.data.student);
      setStudents([...students, response.data.student]);
      setError(null);
      setStudent(initialStudentState);
      setPhotoFile(null);
      setPhotoPreview(null);
    } catch (err) {
      console.error('Add student error:', err.message);
      console.error('Error details:', err.response?.data || err);
      setError(`Failed to add student: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  //Handle edit student
  const handleEdit = (studentData, index) => {
    setStudent({
      ...studentData,
      id: String(studentData.id),
      yearLevel: String(studentData.yearLevel),
    });
    setEditIndex(index);
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  //API to update a student
  const handleUpdateStudent = async () => {
    if (!validateStudent()) {
      return;
    }

    if (!window.confirm('Are you sure you want to update this student?')) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = normalizedStudent(student);
      const formData = new FormData();
      formData.append('id', payload.id);
      formData.append('firstName', payload.firstName);
      if (payload.middleName) {
        formData.append('middleName', payload.middleName);
      }
      formData.append('lastName', payload.lastName);
      formData.append('course', payload.course);
      formData.append('yearLevel', payload.yearLevel);
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      await axios.put(`${API_BASE_URL}/edit-student-db/${editIndex}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      fetchStudents();
      setStudent(initialStudentState);
      setPhotoFile(null);
      setPhotoPreview(null);
      setEditIndex(null);
    } catch (err) {
      console.error('Update student error:', err.message);
      console.error('Error details:', err.response?.data || err);
      setError(`Failed to update student: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  //API to delete a student
  const handleDeleteStudent = async (index) => {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await axios.delete(`${API_BASE_URL}/delete-student-db/${index}`);
      fetchStudents();
    } catch (err) {
      console.error('Delete student error:', err.message);
      console.error('Error details:', err.response?.data || err);
      setError(`Failed to delete student: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  //frontend
  return (
    <div className="students-page">
      <div className='students-container'>
        <div className="student-form-card">
          <div className="form-header">
            <h2>Student Details</h2>
            <p>Who's that Pokemon.</p>
          </div>
          <div className="add-student">
            <TextField 
              id="id-number" 
              label="ID Number" 
              type="number" 
              variant="outlined" 
              fullWidth
              name='id' 
              value={student.id}
              onChange={handleStudent}
              inputProps={{ min: 1, step: 1 }}
            />
            <TextField 
              id="first-name" 
              label="First Name" 
              type="text" 
              variant="outlined" 
              fullWidth
              name='firstName' 
              value={student.firstName}
              onChange={handleStudent}
            />
            <TextField 
              id="middle-name" 
              label="Middle Name (Optional)" 
              type="text" 
              variant="outlined" 
              fullWidth
              name='middleName' 
              value={student.middleName}
              onChange={handleStudent}
            />
            <TextField 
              id="last-name" 
              label="Last Name" 
              type="text" 
              variant="outlined" 
              fullWidth
              name='lastName' 
              value={student.lastName}
              onChange={handleStudent}
            />
            <TextField 
              id="course" 
              label="Course" 
              select
              variant="outlined" 
              fullWidth
              name='course' 
              value={student.course}
              onChange={handleStudent}
            >
              {courseOptions.map((course) => (
                <MenuItem key={course} value={course}>
                  {course}
                </MenuItem>
              ))}
            </TextField>
            <TextField 
              id="year-level" 
              label="Year Level" 
              select
              variant="outlined" 
              fullWidth
              name='yearLevel' 
              value={student.yearLevel}
              onChange={handleStudent}
            >
              {[1, 2, 3, 4, 5].map((year) => (
                <MenuItem key={year} value={String(year)}>
                  {year}
                </MenuItem>
              ))}
            </TextField>
            <Box sx={{ mt: 2 }}>
              <div className="upload-header">
                <p>Upload Photo</p>
              </div>
              <input
                id="photo-upload"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="photo-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<CloudUploadIcon />}
                  sx={{
                    width: '100%',
                    height: '56px',
                    border: '2px dashed #cbd5e1',
                    borderRadius: '12px',
                    color: '#64748b',
                    '&:hover': {
                      borderColor: '#3b82f6',
                      backgroundColor: '#f8fafc',
                    },
                  }}
                >
                  {photoFile ? photoFile.name : 'Choose Photo'}
                </Button>
              </label>
              {photoPreview && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ mb: 1, color: '#64748b' }}>
                    Preview:
                  </Typography>
                  <Box
                    component="img"
                    src={photoPreview}
                    alt="Photo preview"
                    sx={{
                      width: '120px',
                      height: '120px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                </Box>
              )}
            </Box>
            {editIndex === null ? (
              <Button
                className="submit-button"
                variant="contained"
                color="primary"
                onClick={handleAddStudent}
                disabled={loading}
              >
                {loading ? 'Adding...' : 'Add Student'}
              </Button>
            ) : (
              <Button
                className="submit-button"
                variant="contained"
                color="secondary"
                onClick={handleUpdateStudent}
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Student'}
              </Button>
            )}

            {error && (
              <div className="error-message">
                <p>{error}</p>
              </div>
            )}
          </div>
        </div>

        {students.length > 0 && (
          <div className="student-table-card">
            <div className="table-header">
              <h2>Student Records</h2>
            </div>
            <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
              <Table aria-label="students table">
                <TableHead>
                  <TableRow>
                        <TableCell><b>ID</b></TableCell>
                    <TableCell><b>Photo</b></TableCell>
                    <TableCell><b>First Name</b></TableCell>
                    <TableCell><b>Middle Name</b></TableCell>
                    <TableCell><b>Last Name</b></TableCell>
                    <TableCell><b>Course</b></TableCell>
                    <TableCell><b>Year Level</b></TableCell>
                    <TableCell><b>Actions</b></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((s, index) => (
                    <TableRow key={index}>
                      <TableCell>{s.id}</TableCell>
                      <TableCell>
                        {s.photoUrl ? (
                          <img
                            src={`${API_BASE_URL}${s.photoUrl}`}
                            alt={`${s.firstName} ${s.lastName}`}
                            className="student-photo"
                          />
                        ) : (
                          <div className="empty-photo">No photo</div>
                        )}
                      </TableCell>
                      <TableCell>{s.firstName}</TableCell>
                      <TableCell>{s.middleName || '-'}</TableCell>
                      <TableCell>{s.lastName}</TableCell>
                      <TableCell>{s.course}</TableCell>
                      <TableCell>{s.yearLevel}</TableCell>
                      <TableCell>
                        <IconButton
                          color="primary"
                          sx={{ mr: 1 }}
                          onClick={() => handleEdit(s, index)}
                          aria-label="edit student"
                        >
                          <EditRoundedIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          sx={{ mr: 1 }}
                          onClick={() => handleDeleteStudent(index)}
                          aria-label="delete student"
                        >
                          <DeleteRoundedIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        )}
      </div>
    </div>
  );
}

export default Students;
