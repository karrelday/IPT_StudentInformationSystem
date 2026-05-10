const express = require('express');
const app = express();
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const multer = require('multer');
const mongoose = require('mongoose');
const User = require('./model/user.model');
const Student = require('./model/student.model');

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

const port = 1337;

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/ipt_sis')
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

const db = mongoose.connection;

// Handle MongoDB connection events
db.on('error', console.error.bind(console, 'Connection error:'));
db.once('open', () => {
  console.log('Database connection is open and ready.');
});

// Multer storage configuration
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

// Multer configuration with file size limit (5MB)
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

//server is running
app.listen(port, () => {
  console.log(`Server is running on ${port}`);
});

// Basic route
app.get('/', (req, res) => {
  res.send('Hello World!');
});

//USER APIs

//API to add a user to data.json
app.post("/add-user", (req, res) => {
    const newUser = req.body;

    fs.readFile("data.json", "utf8", (err, data) => {
        if (err){
            return res.status(500).send("Error reading file");
        }

        const users = JSON.parse(data);
        users.push(newUser);

        fs.writeFile("data.json", JSON.stringify(users, null, 2), err => {
            if (err){
                return res.status(500).send("Error Writing file");
            }
            
            res.send("User Added Succcessfully");
        });
    });
});

//API to fetch all users from data.json
app.get("/users", (req, res) => {
    fs.readFile("data.json", "utf8", (err, data) => {
        if (err){
            return res.status(500).send("Error reading file");
        }
        const users = JSON.parse(data);
        res.json(users);
    });
});

//API to edit a user in data.json
app.put("/edit-user-json/:index", (req, res) => {
  const index = req.params.index;
  const { username, email, password } = req.body;
  const updatedUser = { username, email, password };

  fs.readFile("data.json", "utf8", (err, data) => {
    if (err) {
      return res.status(500).send("Error reading file");
    }

    const users = JSON.parse(data);

    if (users[index] === undefined) {
      return res.status(404).send("User not found");
    }

    users[index] = updatedUser;

    fs.writeFile("data.json", JSON.stringify(users, null, 2), (err) => {
      if (err) {
        return res.status(500).send("Error writing file");
      }

      res.send("User updated successfully!");
    });
  });
});

// API to delete a user in data.json
app.delete("/delete-user-json/:index", (req, res) => {
  const index = req.params.index;

  fs.readFile("data.json", "utf8", (err, data) => {
    if (err) {
      return res.status(500).send("Error reading file");
    }

    const users = JSON.parse(data);

    if (users[index] === undefined) {
      return res.status(404).send("User not found");
    }

    users.splice(index, 1); // remove user from array

    fs.writeFile("data.json", JSON.stringify(users, null, 2), (err) => {
      if (err) {
        return res.status(500).send("Error writing file");
      }

      res.send("User deleted successfully!");
    });
  });
});

//Api to add a user to MongoDB
app.post("/add-user-db", async (req, res) => {
  try{
    const { username, email, password } = req.body;
    const user = new User({username, email, password});
    await user.save();
    res.status(201).send("User added to MongoDB succesfully")
  }catch (error){
    console.error(error);
    res.status(500).send("Error adding users to MongoDB");
  }
});

//Api to fetch all users from MongoDB
app.get("/users-db", async (req, res) => {
  try{
    const users = await User.find();
    res.json(users);
  }catch (error){
    console.error(error)
    res.status(500).send("Error fectching users from MongoDB");
  }
});

//API to edit a user in MongoDB
app.put("/edit-user-db/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, password } = req.body;
    const updatedUser = await User.findByIdAndUpdate(id, { username, email, password }, { new: true });
    if (!updatedUser) {
      return res.status(404).send("User not found");
    }
    res.send("User updated successfully!");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating user in MongoDB");
  }
});

//API to delete a user from MongoDB
app.delete("/delete-user-db/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) {
      return res.status(404).send("User not found");
    }
    res.send("User deleted successfully!");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error deleting user from MongoDB");
  }
});

//STUDENT APIs

//API to add a student to MongoDB
app.post("/add-student-db", upload.single('photo'), (req, res) => {
  try {
    const { id, firstName, middleName, lastName, course, yearLevel } = req.body;
    const newStudent = {
      id: Number(id),
      firstName,
      lastName,
      course,
      yearLevel: Number(yearLevel),
    };

    // Only add middleName if it's provided
    if (middleName && middleName.trim()) {
      newStudent.middleName = middleName.trim();
    }

    if (req.file) {
      newStudent.photoUrl = `/uploads/${req.file.filename}`;
    }

    const student = new Student(newStudent);
    student.save().then(savedStudent => {
      res.json({ message: "Student Added Successfully", student: savedStudent });
    }).catch(err => {
      console.error(err);
      res.status(500).send("Error adding student to MongoDB");
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error processing student data");
  }
});

//API to fetch all students from MongoDB
app.get("/students-db", (req, res) => {
  Student.find().then(students => {
    res.json(students);
  }).catch(err => {
    console.error(err);
    res.status(500).send("Error fetching students from MongoDB");
  });
});

//API to edit a student in MongoDB
app.put("/edit-student-db/:id", upload.single('photo'), (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, middleName, lastName, course, yearLevel } = req.body;
    const updateData = {
      firstName,
      lastName,
      course,
      yearLevel: Number(yearLevel),
    };

    // Handle middleName - if provided and not empty, include it; if empty string, set to undefined to remove it
    if (middleName !== undefined) {
      if (middleName && middleName.trim()) {
        updateData.middleName = middleName.trim();
      } else {
        updateData.middleName = undefined; // This will remove the field
      }
    }

    if (req.file) {
      updateData.photoUrl = `/uploads/${req.file.filename}`;
    }

    Student.findByIdAndUpdate(id, updateData, { new: true }).then(updatedStudent => {
      if (!updatedStudent) {
        return res.status(404).send("Student not found");
      }
      res.send("Student updated successfully!");
    }).catch(err => {
      console.error(err);
      res.status(500).send("Error updating student in MongoDB");
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error processing update data");
  }
});

//API to delete a student from MongoDB
app.delete("/delete-student-db/:id", (req, res) => {
  const { id } = req.params;

  Student.findByIdAndDelete(id).then(deletedStudent => {
    if (!deletedStudent) {
      return res.status(404).send("Student not found");
    }

    // Delete the photo file if it exists
    if (deletedStudent.photoUrl) {
      const filename = deletedStudent.photoUrl.split('/').pop();
      const filepath = path.join(uploadDir, filename);

      fs.unlink(filepath, (unlinkErr) => {
        if (unlinkErr && unlinkErr.code !== 'ENOENT') {
          console.error('Error deleting photo file:', unlinkErr);
        }
        // Continue with response even if photo deletion fails
      });
    }

    res.send("Student deleted successfully!");
  }).catch(err => {
    console.error(err);
    res.status(500).send("Error deleting student from MongoDB");
  });
});

//API to add a student to students.json
app.post("/add-student", upload.single('photo'), (req, res) => {
    const { id, firstName, middleName, lastName, course, yearLevel } = req.body;
    const newStudent = {
      id: Number(id),
      firstName,
      lastName,
      course,
      yearLevel: Number(yearLevel),
    };

    // Only add middleName if it's provided and not empty
    if (middleName && middleName.trim()) {
      newStudent.middleName = middleName.trim();
    }

    if (req.file) {
      newStudent.photoUrl = `/uploads/${req.file.filename}`;
    }

    const studentsFile = path.join(__dirname, "students.json");

    fs.readFile(studentsFile, "utf8", (err, data) => {
        if (err){
            return res.status(500).json({ error: "Error reading file", details: err.message });
        }

        let students = [];
        try {
            students = JSON.parse(data);
        } catch (parseErr) {
            students = [];
        }

        students.push(newStudent);

        fs.writeFile(studentsFile, JSON.stringify(students, null, 2), err => {
            if (err){
                return res.status(500).json({ error: "Error Writing file", details: err.message });
            }
            
            res.json({ message: "Student Added Successfully", student: newStudent });
        });
    });
});

//API to fetch all students from students.json
app.get("/students", (req, res) => {
    const studentsFile = path.join(__dirname, "students.json");
    
    fs.readFile(studentsFile, "utf8", (err, data) => {
        if (err){
            return res.status(500).json({ error: "Error reading file", details: err.message });
        }

        let students = [];
        try {
            students = JSON.parse(data);
        } catch (parseErr) {
            students = [];
        }
        res.json(students);
    });
});

//API to edit a student in students.json
app.put("/edit-student/:index", upload.single('photo'), (req, res) => {
  const index = req.params.index;
  const { id, firstName, middleName, lastName, course, yearLevel } = req.body;
  const updatedUser = {
    id: Number(id),
    firstName,
    lastName,
    course,
    yearLevel: Number(yearLevel),
  };

  // Handle middleName
  if (middleName !== undefined) {
    if (middleName && middleName.trim()) {
      updatedUser.middleName = middleName.trim();
    } else {
      // If middleName is empty, don't include it (removes the field)
    }
  }

  if (req.file) {
    updatedStudent.photoUrl = `/uploads/${req.file.filename}`;
  }

  fs.readFile("students.json", "utf8", (err, data) => {
    if (err) {
      return res.status(500).send("Error reading file");
    }

    const students = JSON.parse(data);

    if (students[index] === undefined) {
      return res.status(404).send("Student not found");
    }

    const existingStudent = students[index];
    if (existingStudent.photoUrl && !updatedStudent.photoUrl) {
      updatedStudent.photoUrl = existingStudent.photoUrl;
    }

    students[index] = updatedStudent;

    fs.writeFile("students.json", JSON.stringify(students, null, 2), (err) => {
      if (err) {
        return res.status(500).send("Error writing file");
      }

      res.send("Student updated successfully!");
    });
  });
});

// API to delete a student in students.json
app.delete("/delete-student/:index", (req, res) => {
  const index = req.params.index;

  fs.readFile("students.json", "utf8", (err, data) => {
    if (err) {
      return res.status(500).send("Error reading file");
    }

    const students = JSON.parse(data);

    if (students[index] === undefined) {
      return res.status(404).send("Student not found");
    }

    const studentToDelete = students[index];

    // Delete the photo file if it exists
    if (studentToDelete.photoUrl) {
      const filename = studentToDelete.photoUrl.split('/').pop();
      const filepath = path.join(uploadDir, filename);
      
      fs.unlink(filepath, (unlinkErr) => {
        if (unlinkErr && unlinkErr.code !== 'ENOENT') {
          console.error('Error deleting photo file:', unlinkErr);
        }
        // Continue with student deletion even if photo deletion fails
        completeStudentDeletion();
      });
    } else {
      completeStudentDeletion();
    }

    function completeStudentDeletion() {
      students.splice(index, 1); // remove student from array

      fs.writeFile("students.json", JSON.stringify(students, null, 2), (err) => {
        if (err) {
          return res.status(500).send("Error writing file");
        }

        res.send("Student deleted successfully!");
      });
    }
  });
});
