import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

const RegisterPage = () => {
    const [role, setRole] = useState("patient");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    // Form state
    const [form, setForm] = useState({
        full_name: "",
        email: "",
        password: "",
        password_confirmation: "",
        specialty: "",
        license_number: "",
    });

    // Get role from URL query (e.g., /register?role=doctor)
    const [searchParams] = useSearchParams();
    useEffect(() => {
        const roleParam = searchParams.get("role");
        if (roleParam === "doctor" || roleParam === "patient") {
            setRole(roleParam);
        }
    }, [searchParams]);

    // Handle input changes
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const API_URL = "http://localhost:8000";

            // Build payload
            const payload = {
                full_name: form.full_name,
                email: form.email,
                password: form.password,
                password_confirmation: form.password_confirmation,
                role,
            };

            if (role === "doctor") {
                payload.specialty = form.specialty;
                payload.license_number = form.license_number;
            }

            // Axios POST
            const response = await axios.post(`${API_URL}/api/register`, payload, {
                headers: { "Accept": "application/json" }, 
            });

            console.log("Laravel Response:", response.data);

            // Save token if returned
            if (response.data.token) {
                localStorage.setItem("authToken", response.data.token);
            }

            // Redirect based on role
            if (role === "patient") {
                window.location.href = "/patient/dashboard";
            } else {
                window.location.href = "/pending-approval";
            }
        } catch (err) {
            console.log("Axios error:", err.response);

            if (err.response?.status === 422) {
                setErrors(err.response.data.errors || {});
            }
            else if (err.response?.data?.message) {
                alert(err.response.data.message);
            }
            else {
                alert("Registration failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };


    return (
        <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="bg-white p-6 rounded-lg shadow w-full"
        >

            <h2 className="text-2xl font-bold mb-6 text-center">
                Create an Account
            </h2>

            {/* ROLE SELECTION */}
            <div className="flex gap-3 mb-6">
                <button
                    type="button"
                    onClick={() => setRole("patient")}
                    className={`flex-1 py-2 rounded ${role === "patient"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200"
                        }`}
                >
                    Patient
                </button>

                <button
                    type="button"
                    onClick={() => setRole("doctor")}
                    className={`flex-1 py-2 rounded ${role === "doctor"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200"
                        }`}
                >
                    Doctor
                </button>
            </div>

            <input
                name="full_name"
                placeholder="Full Name"
                className="w-full mb-2 p-3 border rounded"
                value={form.full_name}
                onChange={handleChange}
                required
            />
            {errors.full_name && (
                <p className="text-red-600 text-sm mb-2">{errors.full_name[0]}</p>
            )}

            <input
                name="email"
                type="email"
                autoComplete="username"
                placeholder="Email Address"
                className="w-full mb-2 p-3 border rounded"
                value={form.email}
                onChange={handleChange}
                required
            />
            {errors.email && (
                <p className="text-red-600 text-sm mb-2">{errors.email[0]}</p>
            )}

            {role === "doctor" && (
                <>
                    <input
                        name="specialty"
                        placeholder="Specialty"
                        className="w-full mb-2 p-3 border rounded"
                        value={form.specialty}
                        onChange={handleChange}
                        required
                    />
                    {errors.specialty && (
                        <p className="text-red-600 text-sm mb-2">{errors.specialty[0]}</p>
                    )}

                    <input
                        name="license_number"
                        placeholder="Medical License Number"
                        className="w-full mb-2 p-3 border rounded"
                        value={form.license_number}
                        onChange={handleChange}
                        required
                    />
                    {errors.license_number && (
                        <p className="text-red-600 text-sm mb-2">
                            {errors.license_number[0]}
                        </p>
                    )}

                    <p className="text-sm text-yellow-600 mb-3">
                        Doctor accounts require admin approval before access.
                    </p>
                </>
            )}

            <input
                name="password"
                type="password"
                placeholder="Password"
                autoComplete="new-password"
                className="w-full mb-2 p-3 border rounded"
                value={form.password}
                onChange={handleChange}
                required
            />
            {errors.password && (
                <p className="text-red-600 text-sm mb-2">{errors.password[0]}</p>
            )}

            <input
                name="password_confirmation"
                type="password"
                autoComplete="new-password"
                placeholder="Confirm Password"
                className="w-full mb-4 p-3 border rounded"
                value={form.password_confirmation}
                onChange={handleChange}
                required
            />
            {errors.password_confirmation && (
                <p className="text-red-600 text-sm mb-2">
                    {errors.password_confirmation[0]}
                </p>
            )}

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 disabled:opacity-50"
            >
                {loading ? "Creating Account..." : "Register"}
            </button>
        </form>
    );
};

export default RegisterPage;
