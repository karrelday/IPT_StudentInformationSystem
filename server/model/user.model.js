import {Schema, model as model} from 'mongoose';

const userSchema = new Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
},
{collection: "user-data"},
);

const model = model('UserData', User);

export default model;