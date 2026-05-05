import React, { useEffect } from 'react'
import { useState, useEffect } from 'react'
import TextField from '@mui/material/TextField';
import axios from 'axios';

function Users() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [users, setUsers] = useState([]);

    useEffect(() => {
        axios.get("http://localhost:1337/users")
            .then(response => {
                setUsers(response.data);
                console.log("Fetched users:", response.data);
            })
            .catch(error => {
                console.error("Error fetching users:", error);
            });
    }, []);
  
    const handleSubmit = async () => {
        try{
            await axios.post("http://localhost:1337/add-user", {
                name: name,
                email: email,
            });

            console.log("User Added!");
        }catch (error){
            console.error(error);
        }      
    };

    return (
    <div>
      <div><h1>Users</h1></div>
      <TextField label="Name" placeholder='Name' value={name} onChange={(e) => setName(e.target.value)} fullWidth margin='normal'/>
    </div>
  )
}

export default Users
