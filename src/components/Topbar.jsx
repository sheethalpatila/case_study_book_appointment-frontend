import { logout } from "../utils/auth";
import { Link } from "react-router-dom";


export default function Topbar() {
return (
<header className="bg-white shadow px-6 py-3 flex justify-between items-center">
<div />
<div className="flex items-center gap-4">
<img
src="https://i.pravatar.cc/40"
className="rounded-full"
alt="profile"
/>
<Link to="/profile" className="text-sm">Profile</Link>
<button onClick={logout} className="text-red-500 text-sm">Logout</button>
</div>
</header>
);
}