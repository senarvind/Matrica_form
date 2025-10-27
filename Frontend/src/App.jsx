import { useState } from "react";
import axios from "axios";

export default function App() {
  const [form, setForm] = useState({
    FullName: "",
    Email: "",
    Mobile: "",
    Company: "",
    Role: "",
    Address: "",
    City: "",
    State: "",
    PinCode: "",
    Date: "",
    Remarks: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await axios.post("http://localhost:8000/api/forms", form, {
      responseType: "blob",
    });

    const file = new Blob([res.data], { type: "application/pdf" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = `${form.FullName}_Matrica.pdf`;
    link.click();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-md w-full max-w-lg space-y-4"
      >
        <h1 className="text-2xl font-bold text-center text-blue-600">
          Matrica Internship Form
        </h1>

        {Object.keys(form).map((key) => (
          <input
            key={key}
            name={key}
            placeholder={key}
            value={form[key]}
            onChange={handleChange}
            className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        ))}

        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
        >
          Generate & Download PDF
        </button>
      </form>
    </div>
  );
}
