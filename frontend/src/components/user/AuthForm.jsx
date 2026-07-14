import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useNavigate } from "react-router-dom";

import { toast } from "../ui/use-toast";
import { loginUser, registerUser } from "../../services/user-services/auth.services";

const AuthForm = () => {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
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
        res = await registerUser(name, email, password);
      } else {
        res = await loginUser(email, password);
      }
  
      console.log(res); // for debugging
  
      const accessToken = res.accessToken;
  
      toast({
        title: mode === "signup" ? "Account created" : "Login successful",
        description: res.message || "Authentication succeeded.",
      });
  
      localStorage.setItem("token", accessToken);
      localStorage.setItem("email", email); // optional: store email or name manually
  
      navigate("/dashboard");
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
        {mode === "login" ? "Login" : "Create an Account"}
      </h2>

      {mode === "signup" && (
        <div>
          <label className="block text-sm font-medium">Full Name</label>
          <Input
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium">Email</label>
        <Input
          type="email"
          placeholder="name@example.com"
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
            : "Creating account..."
          : mode === "login"
          ? "Login"
          : "Create Account"}
      </Button>

      <p className="text-sm text-center">
        {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
        <span onClick={toggleMode} className="text-blue-600 hover:underline cursor-pointer">
          {mode === "login" ? "Sign up" : "Log in"}
        </span>
      </p>
    </form>
  );
};

export default AuthForm;
