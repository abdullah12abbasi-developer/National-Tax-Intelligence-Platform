import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { Shield, User, Lock, Mail, KeyRound, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form states
  const [officerId, setOfficerId] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(2);
      toast.success("OTP sent to registered email");
    }, 1000);
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (otp === "123456" || otp.length > 0) {
        setStep(3);
        toast.success("OTP verified");
      } else {
        toast.error("Invalid OTP");
      }
    }, 1000);
  };

  const handleStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      toast.success("Password reset successful");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center font-sans" style={{ background: "#0D1117" }}>
      <div className="w-[480px] rounded-lg border flex flex-col items-center relative" style={{ background: "#161B22", borderColor: "rgba(255,255,255,0.08)", padding: "40px" }}>
        
        <Link to="/login" className="absolute left-6 top-6 text-[#8899aa] hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>

        <div className="flex flex-col items-center mb-6">
          <Shield style={{ color: "#E53E3E" }} size={28} className="mb-4" />
          <h1 className="text-white text-2xl font-medium tracking-wide mb-1">PASSWORD RECOVERY</h1>
          <p style={{ color: "#8899aa", fontSize: "13px" }}>Step {step} of 3</p>
        </div>

        {success ? (
          <div className="w-full flex flex-col items-center justify-center py-8">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4 border border-green-500/30">
              <KeyRound size={32} className="text-green-500" />
            </div>
            <p className="text-green-500 font-medium mb-2">Password reset successful</p>
            <p className="text-[#8899aa] text-sm">Redirecting to secure login...</p>
          </div>
        ) : (
          <div className="w-full">
            {step === 1 && (
              <form onSubmit={handleStep1} className="w-full flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#8899aa]">Officer ID</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                    <input 
                      type="text" 
                      required
                      value={officerId}
                      onChange={e => setOfficerId(e.target.value)}
                      className="w-full h-[40px] rounded-md pl-10 pr-4 text-white outline-none focus:border-[#E53E3E] transition-colors"
                      style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#8899aa]">Registered Email</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full h-[40px] rounded-md pl-10 pr-4 text-white outline-none focus:border-[#E53E3E] transition-colors"
                      style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full h-[40px] rounded-md text-white font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity mt-2"
                  style={{ background: "#C53030" }}
                >
                  {loading ? "Verifying..." : "Verify Identity →"}
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleStep2} className="w-full flex flex-col gap-5">
                <div className="p-3 mb-2 rounded bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-xs">
                  A verification code has been sent to your secure comms channel.
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#8899aa]">One-Time Password (OTP)</label>
                  <div className="relative">
                    <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                    <input 
                      type="text" 
                      required
                      value={otp}
                      onChange={e => setOtp(e.target.value)}
                      className="w-full h-[40px] rounded-md pl-10 pr-4 text-white outline-none focus:border-[#E53E3E] transition-colors tracking-[0.5em] font-mono text-center"
                      style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "18px" }}
                      maxLength={6}
                      placeholder="••••••"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full h-[40px] rounded-md text-white font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity mt-2"
                  style={{ background: "#C53030" }}
                >
                  {loading ? "Authenticating..." : "Submit OTP →"}
                </button>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={handleStep3} className="w-full flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#8899aa]">New Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                    <input 
                      type="password" 
                      required
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="w-full h-[40px] rounded-md pl-10 pr-4 text-white outline-none focus:border-[#E53E3E] transition-colors"
                      style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#8899aa]">Confirm Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556677]" />
                    <input 
                      type="password" 
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="w-full h-[40px] rounded-md pl-10 pr-4 text-white outline-none focus:border-[#E53E3E] transition-colors"
                      style={{ background: "#0D1117", border: "1px solid rgba(255,255,255,0.08)", fontSize: "14px" }}
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full h-[40px] rounded-md text-white font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity mt-2"
                  style={{ background: "#C53030" }}
                >
                  {loading ? "Encrypting..." : "Update Password"}
                </button>
              </form>
            )}
          </div>
        )}

        {!success && (
          <div className="mt-8 pt-6 w-full border-t border-[rgba(255,255,255,0.08)] flex justify-center">
            <Link to="/login" style={{ color: "#556677", fontSize: "12px" }} className="hover:text-white transition-colors">
              Back to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
