const express = require('express');
const app = express();
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const multer = require('multer');
const mongoose = require('mongoose');
const User = require('./model/user.model');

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

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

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

// Basic route
app.get('/', (req, res) => {
  res.send('Hello World!');
});

//PRACTICE ADDING USERS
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

//PRACTICE FETCHING USERS
app.get("/users", (req, res) => {
    fs.readFile("data.json", "utf8", (err, data) => {
        if (err){
            return res.status(500).send("Error reading file");
        }
        const users = JSON.parse(data);
        res.json(users);
    });
});

//API to add a student to students.json
app.post("/add-student", upload.single('photo'), (req, res) => {
    const { id, firstName, lastName, course, yearLevel } = req.body;
    const newStudent = {
      id: Number(id),
      firstName,
      lastName,
      course,
      yearLevel: Number(yearLevel),
    };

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

//API to edit a user in students.json
app.put("/edit-user/:index", upload.single('photo'), (req, res) => {
  const index = req.params.index;
  const { id, firstName, lastName, course, yearLevel } = req.body;
  const updatedUser = {
    id: Number(id),
    firstName,
    lastName,
    course,
    yearLevel: Number(yearLevel),
  };

  if (req.file) {
    updatedUser.photoUrl = `/uploads/${req.file.filename}`;
  }

  fs.readFile("students.json", "utf8", (err, data) => {
    if (err) {
      return res.status(500).send("Error reading file");
    }

    const users = JSON.parse(data);

    if (users[index] === undefined) {
      return res.status(404).send("User not found");
    }

    const existingUser = users[index];
    if (existingUser.photoUrl && !updatedUser.photoUrl) {
      updatedUser.photoUrl = existingUser.photoUrl;
    }

    users[index] = updatedUser;

    fs.writeFile("students.json", JSON.stringify(users, null, 2), (err) => {
      if (err) {
        return res.status(500).send("Error writing file");
      }

      res.send("User updated successfully!");
    });
  });
});

// API to delete a user in students.json
app.delete("/delete-user/:index", (req, res) => {
  const index = req.params.index;

  fs.readFile("students.json", "utf8", (err, data) => {
    if (err) {
      return res.status(500).send("Error reading file");
    }

    const users = JSON.parse(data);

    if (users[index] === undefined) {
      return res.status(404).send("User not found");
    }

    const userToDelete = users[index];

    // Delete the photo file if it exists
    if (userToDelete.photoUrl) {
      const filename = userToDelete.photoUrl.split('/').pop();
      const filepath = path.join(uploadDir, filename);
      
      fs.unlink(filepath, (unlinkErr) => {
        if (unlinkErr && unlinkErr.code !== 'ENOENT') {
          console.error('Error deleting photo file:', unlinkErr);
        }
        // Continue with user deletion even if photo deletion fails
        completeUserDeletion();
      });
    } else {
      completeUserDeletion();
    }

    function completeUserDeletion() {
      users.splice(index, 1); // remove user from array

      fs.writeFile("students.json", JSON.stringify(users, null, 2), (err) => {
        if (err) {
          return res.status(500).send("Error writing file");
        }

        res.send("User deleted successfully!");
      });
    }
  });
});

//server is running
app.listen(port, () => {
  console.log(`Server is running on ${port}`);
});

//practice add user to MongoDB
app.post("/add-user-db", asynv, (req, res) => {
  try{
    const { name, email, password } = req.body;
    const user = new User({name, email, password});
    await user.save();
    res.status(201).send("User added to MongoDB succesfully")
  }catch (error){
    console.error(error);
    res.status(500).send("Error adding users to MongoDB");
  }
});

//practice view users from MongoDB
app.get("users-db", async (req, res) => {
  try{
    const users = await User.find();
    res.json(users);
  }catch (error){
    console.error(error)
    res.status(500).send("Error fectching users from MongoDB");
  }
});
