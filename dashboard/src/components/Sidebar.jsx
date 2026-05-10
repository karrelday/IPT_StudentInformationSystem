import { NavLink } from "react-router-dom";
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import PersonIcon from '@mui/icons-material/Person';
import "./Sidebar.css";

function Sidebar() {
  return (
    <div className="sidebar">
      <h2 className="sidebar-title">Dashboard</h2>

      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
          <HomeRoundedIcon className="sidebar-icon" />
          Home
        </NavLink>
        <NavLink to="/student" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
          <SchoolRoundedIcon className="sidebar-icon" />
          Students
        </NavLink>
        <NavLink to="/users" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
          <PersonIcon className="sidebar-icon" />
          Users
        </NavLink>
      </nav>
    </div>
  );
}

export default Sidebar;
