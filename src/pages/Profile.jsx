import MainLayout from "../layout/MainLayout";


export default function Profile() {
const user = JSON.parse(localStorage.getItem("user"));


return (
<MainLayout>
<h2 className="text-2xl font-bold mb-4">Profile</h2>
<div className="bg-white p-6 rounded shadow max-w-md">
<p><b>Name:</b> {user?.name}</p>
<p><b>Email:</b> {user?.email}</p>
<p><b>Role:</b> {user?.role}</p>
</div>
</MainLayout>
);
}