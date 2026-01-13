"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "~/trpc/react";
import { UserPlus, Mail, KeyRound, Loader2, User, Briefcase, ArrowRight } from "lucide-react";
import { Role } from "@prisma/client";

const roles = Object.values(Role);

export default function SignUpPage() {
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<Role>("ADMIN");
    const [code, setCode] = useState("");
    const [step, setStep] = useState<"DETAILS" | "OTP">("DETAILS");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const sendOTPMutation = api.auth.sendSignUpOTP.useMutation({
        onSuccess: () => {
            setStep("OTP");
            setLoading(false);
            setError("");
        },
        onError: (err) => {
            setError(err.message);
            setLoading(false);
        },
    });

    const signUpMutation = api.auth.signUp.useMutation({
        onSuccess: () => {
            router.push("/auth/signin?message=Account created! Please sign in.");
        },
        onError: (err) => {
            setError(err.message);
            setLoading(false);
        },
    });

    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        sendOTPMutation.mutate({ email });
    };

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        signUpMutation.mutate({ email, name, password, role, code });
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#121212] flex items-center justify-center p-6 selection:bg-blue-600/10">
            <div className="w-full max-w-lg space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center space-y-2">
                    <div className="w-16 h-16 bg-blue-600 rounded-[24px] flex items-center justify-center mx-auto mb-6">
                        <UserPlus className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white">
                        Join the Platform
                    </h1>
                    <p className="text-slate-500 dark:text-gray-500 font-medium">
                        Register your organizational profile
                    </p>
                </div>

                <div className="bg-white dark:bg-[#1e1e1e] p-8 rounded-[32px] border border-slate-200 dark:border-[#2c2c2c] relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />

                    <form onSubmit={step === "DETAILS" ? handleSendOTP : handleSignUp} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50 rounded-2xl text-red-600 dark:text-red-400 text-sm font-semibold animate-shake">
                                {error}
                            </div>
                        )}

                        {step === "DETAILS" ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 ml-1">
                                            Full Name
                                        </label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                            <input
                                                type="text"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-[#121212] border-2 border-transparent rounded-2xl outline-none focus:border-blue-500/20 focus:bg-white dark:focus:bg-black transition-all text-slate-800 dark:text-white font-medium"
                                                placeholder="John Doe"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 ml-1">
                                            Role Selection
                                        </label>
                                        <div className="relative group">
                                            <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
                                            <select
                                                value={role}
                                                onChange={(e) => setRole(e.target.value as Role)}
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-[#121212] border-2 border-transparent rounded-2xl outline-none focus:border-blue-500/20 focus:bg-white dark:focus:bg-black transition-all text-slate-800 dark:text-white font-semibold appearance-none cursor-pointer"
                                                required
                                            >
                                                {roles.map((r) => (
                                                    <option key={r} value={r}>{r.replace("_", " ")}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 ml-1">
                                        Corporate Email
                                    </label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-[#121212] border-2 border-transparent rounded-2xl outline-none focus:border-blue-500/20 focus:bg-white dark:focus:bg-black transition-all text-slate-800 dark:text-white font-medium"
                                            placeholder="name@company.biz"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 ml-1">
                                        Security Password
                                    </label>
                                    <div className="relative group">
                                        <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-[#121212] border-2 border-transparent rounded-2xl outline-none focus:border-blue-500/20 focus:bg-white dark:focus:bg-black transition-all text-slate-800 dark:text-white font-medium"
                                            placeholder="Min 8 characters"
                                            required
                                            minLength={8}
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4 animate-in slide-in-from-top-4 duration-500">
                                <div className="text-center p-6 bg-blue-50 dark:bg-blue-950/20 rounded-2xl border border-blue-100 dark:border-blue-900/30">
                                    <p className="text-sm text-blue-600 dark:text-blue-400 font-bold">
                                        Verification code sent to {email}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 ml-1">
                                        Enter Magic Code
                                    </label>
                                    <div className="relative group">
                                        <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                        <input
                                            type="text"
                                            value={code}
                                            onChange={(e) => setCode(e.target.value)}
                                            disabled={loading}
                                            maxLength={6}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-[#121212] border-2 border-transparent rounded-2xl outline-none focus:border-blue-500/20 focus:bg-white dark:focus:bg-black transition-all text-slate-800 dark:text-white font-black tracking-[0.5em] text-center"
                                            placeholder="000000"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-2 group"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    {step === "DETAILS" ? "Initialize Verification" : "Complete Registration"}
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-slate-100 dark:border-[#2c2c2c] text-center">
                        <p className="text-slate-500 dark:text-gray-500 text-xs font-bold">
                            Already have an account?{" "}
                            <button
                                onClick={() => router.push("/auth/signin")}
                                className="text-blue-600 dark:text-blue-400 hover:underline transition-all"
                            >
                                Sign In
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
