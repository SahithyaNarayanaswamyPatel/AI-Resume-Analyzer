import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useNavigate } from "react-router-dom";
import { toast } from "../ui/use-toast";
import { loginAdmin, registerAdmin } from "../../services/user-services/auth.services";

const AdminAuthForm = () => {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const toggleMode = () => {
    setMode(mode === "login" ? "signup" : "login");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let res;

      if (mode === "signup") {
        res = await registerAdmin(name, email, designation, companyName,  password); // 👈 Pass designation
        console.log(res);
        
      } else {
        res = await loginAdmin(email, password);
      }

      const accessToken = res.accessToken;

      toast({
        title: mode === "signup" ? "Recruiter Registered" : "Login successful",
        description: res.message || "Authentication succeeded.",
      });

      localStorage.setItem("token", accessToken);
      localStorage.setItem("email", email);

      navigate("/admin/dashboard");
    } catch (err) {
      toast({
        title: "Authentication Failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
      <h2 className="text-xl font-bold mb-2">
        {mode === "login" ? "Recruiter Login" : "Recruiter Signup"}
      </h2>

      {mode === "signup" && (
        <>
          <div>
            <label className="block text-sm font-medium">Full Name</label>
            <Input
              type="text"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Designation</label>
            <Input
              type="text"
              placeholder="HR Manager"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Company Name</label>
            <Input
              type="text"
              placeholder="Company Inc."
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
          </div>
        </>
      )}

      <div>
        <label className="block text-sm font-medium">Email</label>
        <Input
          type="email"
          placeholder="recruiter@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Password</label>
        <Input
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading
          ? mode === "login"
            ? "Logging in..."
            : "Registering..."
          : mode === "login"
          ? "Login"
          : "Register"}
      </Button>

      <p className="text-sm text-center">
        {mode === "login" ? "New recruiter?" : "Already registered?"}{" "}
        <span onClick={toggleMode} className="text-blue-600 hover:underline cursor-pointer">
          {mode === "login" ? "Sign up" : "Log in"}
        </span>
      </p>
    </form>
  );
};

export default AdminAuthForm;
