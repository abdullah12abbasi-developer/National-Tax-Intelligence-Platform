import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { Shield, User, Lock, Eye, EyeOff, Mail } from "lucide-react";
import { toast } from "sonner";

export function Login() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [loginData, setLoginData] = useState({
    officer_id: "",
    password: "",
    division: "FBR HQ",
  });

  const [signUpData, setSignUpData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    division: "FBR HQ",
  });

  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        // Sign up flow
        if (signUpData.password !== signUpData.confirmPassword) {
          toast.error("Passwords do not match");
          setLoading(false);
          return;
        }
        if (!signUpData.email.toLowerCase().endsWith("@gmail.com")) {
          toast.error("Please use a linked Gmail account as requested.");
          setLoading(false);
          return;
        }
        // Mock saving account
        localStorage.setItem("fbr_token", "mock-jwt-token-new-user");
        localStorage.setItem("fbr_user", JSON.stringify(signUpData));
        toast.success("Account created successfully. Access granted.");
        navigate("/");
      } else {
        // Login flow
        if (!loginData.officer_id || !loginData.password) {
          toast.error("Please enter credentials");
          setLoading(false);
          return;
        }

        const response = await fetch("http://127.0.0.1:8000/api/v1/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            officer_id: loginData.officer_id,
            password: loginData.password,
            division: loginData.division,
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          toast.error(data.detail || "Login failed");
          setLoading(false);
          return;
        }

        localStorage.setItem("fbr_token", data.token || "");
        localStorage.setItem(
          "fbr_user",
          JSON.stringify({
            officer_id: loginData.officer_id,
            division: loginData.division,
            mfa_required: data.mfa_required,
          })
        );

        toast.success("Login successful");
        navigate("/");
      }
    } catch (error) {
      toast.error("An error occurred during authentication");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center font-sans" style={{ background: "#0D1117" }}>
      <div className="w-[480px] rounded-lg border flex flex-col items-center" style={{ background: "#161B22", borderColor: "rgba(255,255,255,0.08)", padding: "40px" }}>
        
        <div className="flex flex-col items-center mb-6">
          <Shield style={{ color: "#E53E3E" }} size={28} className="mb-4" />
          <h1 className="text-white text-2xl font-medium tracking-wide mb-1">FBR GRAPHAI</h1>
          <p style={{ color: "#8899aa", fontSize: "13px" }}>National Tax Intelligence — v2.0</p>
        </div>

        <div className="w-full rounded p-2 mb-6 flex items-center justify-center border border-[#D69E2E]/20" style={{ background: "#1a1500" }}>
          <span style={{ color: "#D69E2E", fontSize: "12px", fontWeight: 500 }}>
            ⚠ CLASSIFIED SYSTEM — Authorized Access Only
          </span>
        </div>

        {/* Toggle Mode */}
        <div className="w-full flex rounded-md p-1 mb-6" style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)" }}>
          <button
            type="button"
            onClick={() => setIsSignUp(false)}
            className={`flex-1 py-2 text-sm font-medium rounded transition-colors ${!isSignUp ? "text-white" : "text-[#556677] hover:text-[#8899aa]"}`}
            style={{ background: !isSignUp ? "#161B22" : "transparent", border: !isSignUp ? "1px solid rgba(255,255,255,0.05)" : "none" }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setIsSignUp(true)}
            className={`flex-1 py-2 text-sm font-medium rounded transition-colors ${isSignUp ? "text-white" : "text-[#556677] hover:text-[#8899aa]"}`}
            style={{ background: isSignUp ? "#161B22" : "transparent", border: isSignUp ? "1px solid rgba(255,255,255,0.05)" : "none" }}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleAuth} className="w-full flex flex-col gap-4">
          {isSignUp ? (
            <>
              {/* Sign Up Fields */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#8899aa]">Full Name / Officer Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                  <input 
                    type="text" 
                    required
                    value={signUpData.fullName}
                    onChange={e => setSignUpData({ ...signUpData, fullName: e.target.value })}
                    className="w-full h-[40px] rounded-md pl-10 pr-4 text-white outline-none focus:border-[#E53E3E] transition-colors"
                    style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    placeholder="e.g. Ahmed Khan"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#8899aa]">Linked Gmail Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                  <input 
                    type="email" 
                    required
                    value={signUpData.email}
                    onChange={e => setSignUpData({ ...signUpData, email: e.target.value })}
                    className="w-full h-[40px] rounded-md pl-10 pr-4 text-white outline-none focus:border-[#E53E3E] transition-colors"
                    style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    placeholder="officer@gmail.com"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#8899aa]">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                  <input 
                    type={showPassword ? "text" : "password"}
                    required
                    value={signUpData.password}
                    onChange={e => setSignUpData({ ...signUpData, password: e.target.value })}
                    className="w-full h-[40px] rounded-md pl-10 pr-10 text-white outline-none focus:border-[#E53E3E] transition-colors"
                    style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    placeholder="••••••••"
                  />
                  <button 
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#556677] hover:text-white"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#8899aa]">Confirm Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                  <input 
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={signUpData.confirmPassword}
                    onChange={e => setSignUpData({ ...signUpData, confirmPassword: e.target.value })}
                    className="w-full h-[40px] rounded-md pl-10 pr-10 text-white outline-none focus:border-[#E53E3E] transition-colors"
                    style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    placeholder="••••••••"
                  />
                  <button 
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#556677] hover:text-white"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Sign In Fields */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#8899aa]">Officer ID</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                  <input 
                    type="text" 
                    required
                    value={loginData.officer_id}
                    onChange={e => setLoginData({ ...loginData, officer_id: e.target.value })}
                    className="w-full h-[40px] rounded-md pl-10 pr-4 text-white outline-none focus:border-[#E53E3E] transition-colors"
                    style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    placeholder="e.g. ahmed.khan"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#8899aa]">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                  <input 
                    type={showPassword ? "text" : "password"}
                    required
                    value={loginData.password}
                    onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                    className="w-full h-[40px] rounded-md pl-10 pr-10 text-white outline-none focus:border-[#E53E3E] transition-colors"
                    style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    placeholder="••••••••"
                  />
                  <button 
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#556677] hover:text-white"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="flex flex-col gap-1.5 mt-1">
            <label className="text-xs text-[#8899aa]">Division</label>
            <select 
              value={isSignUp ? signUpData.division : loginData.division}
              onChange={e => {
                if (isSignUp) {
                  setSignUpData({ ...signUpData, division: e.target.value })
                } else {
                  setLoginData({ ...loginData, division: e.target.value })
                }
              }}
              className="w-full h-[40px] rounded-md px-3 text-white outline-none focus:border-[#E53E3E] transition-colors appearance-none"
              style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
            >
              <option value="FBR HQ">FBR HQ</option>
              <option value="Karachi">Karachi</option>
              <option value="Lahore">Lahore</option>
              <option value="Islamabad">Islamabad</option>
              <option value="Peshawar">Peshawar</option>
            </select>
          </div>

          {!isSignUp && (
            <div className="flex justify-end mt-1">
              <Link to="/forgot-password" style={{ color: "#E53E3E", fontSize: "13px" }} className="hover:underline">
                Forgot Password?
              </Link>
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full h-[40px] rounded-md text-white font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity mt-4"
            style={{ background: "#C53030" }}
          >
            {loading ? "Authenticating..." : (isSignUp ? "Create Account →" : "Secure Login →")}
          </button>
        </form>

        <div className="mt-8 pt-6 w-full border-t border-[rgba(255,255,255,0.08)] flex justify-center">
          <span style={{ color: "#556677", fontSize: "11px" }}>
            Session encrypted · MFA enforced · Access logged
          </span>
        </div>
      </div>
    </div>
  );
}
