const { Schema, model } = require('mongoose');

const studentSchema = new Schema({
    id: { type: Number, required: true, unique: true },
    firstName: { type: String, required: true },
    middleName: { type: String }, // Optional field
    lastName: { type: String, required: true },
    course: { type: String, required: true },
    yearLevel: { type: Number, required: true },
    photoUrl: { type: String }
},
{ collection: "student-data" });

const Student = model('StudentData', studentSchema);

module.exports = Student;