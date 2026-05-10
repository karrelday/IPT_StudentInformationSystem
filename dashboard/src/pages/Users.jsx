import React, { useState, useEffect } from 'react'
import { TextField, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton } from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import axios from 'axios';
import './Users.css';

function Users() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [users, setUsers] = useState([]);
    const [error, setError] = useState(null);
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await axios.get("http://localhost:1337/users-db");
            setUsers(response.data);
            setError(null);
        } catch (err) {
            console.error("Error fetching users:", err);
            setError("Failed to fetch users");
        }
    };

    const handleEdit = (userData) => {
        setUsername(userData.username);
        setPassword(userData.password);
        setEmail(userData.email);
        setEditId(userData._id);
    };

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const validateUser = () => {
        if (!username || !password || !email) {
            setError('Please fill in all fields');
            return false;
        }
        if (!validateEmail(email)) {
            setError('Please enter a valid email address');
            return false;
        }
        return true;
    };
  
    const handleSubmit = async () => {
        if (!validateUser()) {
            return;
        }

        if (!window.confirm('Are you sure you want to add this user?')) {
            return;
        }

        try {
            await axios.post("http://localhost:1337/add-user-db", {
                username: username,
                password: password,
                email: email,
            });
            setUsername("");
            setPassword("");
            setEmail("");
            fetchUsers(); // Refresh the list
            setError(null);
        } catch (error) {
            console.error(error);
            setError("Failed to add user");
        }      
    };

    const handleUpdateUser = async () => {
        if (!validateUser()) {
            return;
        }

        if (!window.confirm('Are you sure you want to update this user?')) {
            return;
        }

        try {
            await axios.put(`http://localhost:1337/edit-user-db/${editId}`, {
                username: username,
                password: password,
                email: email,
            });
            setUsername("");
            setPassword("");
            setEmail("");
            setEditId(null);
            fetchUsers(); // Refresh the list
            setError(null);
        } catch (error) {
            console.error(error);
            setError("Failed to update user");
        }      
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user?')) {
            return;
        }

        try {
            await axios.delete(`http://localhost:1337/delete-user-db/${userId}`);
            fetchUsers(); // Refresh the list
            setError(null);
        } catch (error) {
            console.error(error);
            setError("Failed to delete user");
        }      
    };

    return (
        <div className="users-page">
            <div className="users-container">
                <div className="user-form-card">
                    <div className="form-header">
                        <h2>User Details</h2>
                        <p>{editId === null ? 'Add a new user to the system.' : 'Edit the user details.'}</p>
                    </div>
                    <div className="add-user">
                        <TextField 
                            label="Username" 
                            placeholder='Username' 
                            value={username} 
                            onChange={(e) => setUsername(e.target.value)} 
                            fullWidth 
                            margin='normal'
                        />
                        <TextField 
                            label="Password" 
                            type="password" 
                            placeholder='Password' 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            fullWidth 
                            margin='normal'
                        />
                        <TextField 
                            label="Email" 
                            placeholder='Email' 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            fullWidth 
                            margin='normal'
                        />
                        {editId === null ? (
                            <Button 
                                variant="contained" 
                                onClick={handleSubmit}
                                className="submit-button"
                            >
                                Add User
                            </Button>
                        ) : (
                            <Button 
                                variant="contained" 
                                color="secondary"
                                onClick={handleUpdateUser}
                                className="submit-button"
                            >
                                Update User
                            </Button>
                        )}
                        {error && (
                            <div className="error-message">
                                <p>{error}</p>
                            </div>
                        )}
                    </div>
                </div>

                {users.length > 0 && (
                    <div className="user-table-card">
                        <div className="table-header">
                            <h2>User Records</h2>
                        </div>
                        <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
                            <Table aria-label="users table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><b>Username</b></TableCell>
                                        <TableCell><b>Email</b></TableCell>
                                        <TableCell><b>Actions</b></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {users.map((user, index) => (
                                        <TableRow key={index}>
                                            <TableCell>{user.username}</TableCell>
                                            <TableCell>{user.email}</TableCell>
                                            <TableCell>
                                                <IconButton
                                                    color="primary"
                                                    sx={{ mr: 1 }}
                                                    onClick={() => handleEdit(user)}
                                                    aria-label="edit user"
                                                >
                                                    <EditRoundedIcon />
                                                </IconButton>
                                                <IconButton
                                                    color="error"
                                                    sx={{ mr: 1 }}
                                                    onClick={() => handleDeleteUser(user._id)}
                                                    aria-label="delete user"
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
    )
}

export default Users
