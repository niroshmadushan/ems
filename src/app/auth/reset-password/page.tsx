"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "~/trpc/react";
import { KeyRound, Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";

export default function ResetPasswordPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [email, setEmail] = useState(searchParams.get("email") || "");
    const [code, setCode] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [step, setStep] = useState<"REQUEST" | "VERIFY">("REQUEST");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const sendOTPMutation = api.auth.sendResetPasswordOTP.useMutation({
        onSuccess: () => {
            setStep("VERIFY");
            setLoading(false);
            setError("");
        },
        onError: (err) => {
            setError(err.message);
            setLoading(false);
        },
    });

    const resetMutation = api.auth.resetPassword.useMutation({
        onSuccess: () => {
            router.push("/auth/signin?message=Password reset successful! Please sign in.");
        },
        onError: (err) => {
            setError(err.message);
            setLoading(false);
        },
    });

    const handleSendOTP = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        sendOTPMutation.mutate({ email });
    };

    const handleReset = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        resetMutation.mutate({ email, code, newPassword });
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#121212] flex items-center justify-center p-6 selection:bg-blue-600/10">
            <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <button
                    onClick={() => router.push("/auth/signin")}
                    className="flex items-center gap-2 text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-xs font-black uppercase tracking-widest">Back to Sign In</span>
                </button>

                <div className="text-center space-y-2">
                    <div className="w-16 h-16 bg-orange-500 rounded-[24px] flex items-center justify-center mx-auto mb-6">
                        <KeyRound className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white">
                        Security Override
                    </h1>
                    <p className="text-slate-500 dark:text-gray-500 font-medium">
                        Reset your organizational access key
                    </p>
                </div>

                <div className="bg-white dark:bg-[#1e1e1e] p-8 rounded-[32px] border border-slate-200 dark:border-[#2c2c2c] relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-500" />

                    <form onSubmit={step === "REQUEST" ? handleSendOTP : handleReset} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50 rounded-2xl text-red-600 dark:text-red-400 text-sm font-semibold animate-shake">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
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
                                        disabled={step === "VERIFY" || loading}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-[#121212] border-2 border-transparent rounded-2xl outline-none focus:border-blue-500/20 focus:bg-white dark:focus:bg-black transition-all text-slate-800 dark:text-white font-medium"
                                        placeholder="name@company.biz"
                                        required
                                    />
                                </div>
                            </div>

                            {step === "VERIFY" && (
                                <div className="space-y-4 animate-in slide-in-from-top-4 duration-500">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 ml-1">
                                            Verification Code
                                        </label>
                                        <input
                                            type="text"
                                            value={code}
                                            onChange={(e) => setCode(e.target.value)}
                                            maxLength={6}
                                            className="w-full h-14 bg-slate-50 dark:bg-[#121212] border-2 border-transparent rounded-2xl outline-none focus:border-blue-500/20 focus:bg-white dark:focus:bg-black transition-all text-slate-800 dark:text-white font-black tracking-[0.5em] text-center"
                                            placeholder="000000"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 ml-1">
                                            New Security Key
                                        </label>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="w-full px-5 py-4 bg-slate-50 dark:bg-[#121212] border-2 border-transparent rounded-2xl outline-none focus:border-blue-500/20 focus:bg-white dark:focus:bg-black transition-all text-slate-800 dark:text-white font-medium"
                                            placeholder="Min 8 characters"
                                            required
                                            minLength={8}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-2 group"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    {step === "REQUEST" ? "Dispatch Reset Token" : "Override Access Key"}
                                    <CheckCircle2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
