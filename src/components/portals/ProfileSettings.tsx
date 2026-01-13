"use client";

import { useState, useRef, useEffect } from "react";
import { api } from "~/trpc/react";
import {
    User,
    Mail,
    Phone,
    Briefcase,
    Camera,
    ShieldCheck,
    Key,
    Loader2,
    CheckCircle2,
    AlertCircle,
    ArrowRight
} from "lucide-react";
import { cn } from "~/lib/utils";

export function ProfileSettings() {
    const utils = api.useUtils();
    const { data: user, isLoading } = api.user.getMe.useQuery();

    // State for profile details
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [designation, setDesignation] = useState("");
    const [image, setImage] = useState("");

    useEffect(() => {
        if (user) {
            setName(user.name || "");
            setEmail(user.email || "");
            setPhone(user.phoneNumber || "");
            setDesignation(user.designation || "");
            setImage(user.image || "");
        }
    }, [user]);

    // State for password reset
    const [resetStep, setResetStep] = useState<"IDLE" | "OTP" | "NEW_PASSWORD">("IDLE");
    const [newPassword, setNewPassword] = useState("");
    const [otpCode, setOtpCode] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const fileInputRef = useRef<HTMLInputElement>(null);

    const updateProfile = api.user.updateProfile.useMutation({
        onSuccess: () => {
            utils.user.getMe.invalidate();
            setSuccessMessage("Profile updated successfully!");
            setTimeout(() => setSuccessMessage(""), 3000);
        },
        onError: (err) => {
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(""), 3000);
        }
    });

    const sendOTP = api.auth.sendResetPasswordOTP.useMutation({
        onSuccess: () => {
            setResetStep("OTP");
            setSuccessMessage("OTP sent to your email!");
            setTimeout(() => setSuccessMessage(""), 3000);
        },
        onError: (err) => {
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(""), 3000);
        }
    });

    const verifyOTP = api.auth.verifyResetOTP.useMutation({
        onSuccess: () => {
            setResetStep("NEW_PASSWORD");
            setSuccessMessage("Identity verified. You can now set a new password.");
            setTimeout(() => setSuccessMessage(""), 3000);
        },
        onError: (err) => {
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(""), 3000);
        }
    });

    const resetPassword = api.auth.resetPassword.useMutation({
        onSuccess: () => {
            setResetStep("IDLE");
            setNewPassword("");
            setOtpCode("");
            setSuccessMessage("Password reset successful!");
            setTimeout(() => setSuccessMessage(""), 5000);
        },
        onError: (err) => {
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(""), 5000);
        }
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Check size (limit to 2MB for safety before compression)
            if (file.size > 2 * 1024 * 1024) {
                setErrorMessage("Image too large. Please select a file under 2MB.");
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 400;
                    const MAX_HEIGHT = 400;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);
                    const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);

                    setImage(compressedBase64);
                    updateProfile.mutate({ image: compressedBase64 });
                };
                img.src = reader.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpdateDetails = (e: React.FormEvent) => {
        e.preventDefault();
        updateProfile.mutate({
            name,
            phoneNumber: phone,
            designation,
        });
    };

    if (isLoading) return (
        <div className="h-64 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {successMessage && (
                <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-xl flex items-center gap-2 text-green-600 dark:text-green-400 font-bold text-[13px] animate-in fade-in slide-in-from-top-2">
                    <CheckCircle2 className="w-4 h-4" />
                    {successMessage}
                </div>
            )}
            {errorMessage && (
                <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-[13px] animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="w-4 h-4" />
                    {errorMessage}
                </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Column: Avatar & Quick Info */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-6 flex flex-col items-center text-center">
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-[32px] bg-slate-100 dark:bg-[#151515] p-1 border border-slate-200 dark:border-[#222] transition-all group-hover:border-blue-500/50">
                                <div className="w-full h-full rounded-[28px] bg-white dark:bg-[#050505] flex items-center justify-center overflow-hidden">
                                    {image ? (
                                        <img src={image} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-12 h-12 text-slate-200 dark:text-[#222]" />
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute bottom-1 right-1 p-2 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 transition-all active:scale-90"
                            >
                                <Camera className="w-4 h-4" />
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageChange}
                                className="hidden"
                                accept="image/*"
                            />
                        </div>

                        <div className="mt-4 space-y-1">
                            <h2 className="text-[15px] font-black text-slate-900 dark:text-white tracking-tight italic">
                                {user?.name || "Member Name"}
                            </h2>
                            <p className="text-[9px] font-black text-blue-600 uppercase tracking-[0.2em]">
                                {user?.role.replace("_", " ")} ACCESS
                            </p>
                        </div>

                        <div className="w-full h-[1px] bg-slate-100 dark:bg-[#1a1a1a] my-6" />

                        <div className="w-full space-y-3 text-left">
                            <div className="flex items-center gap-2 text-slate-500 dark:text-gray-500">
                                <Mail className="w-3.5 h-3.5" />
                                <span className="text-[11px] font-bold truncate">{user?.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-500 dark:text-gray-500">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span className="text-[9px] font-bold uppercase tracking-widest leading-none">VERIFIED SECURITY LEVEL 0{user?.role === "ADMIN" ? 1 : 2}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Settings Form */}
                <div className="lg:col-span-8 space-y-6">

                    {/* Personal Details */}
                    <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-[#1a1a1a] flex items-center justify-between">
                            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white flex items-center gap-2">
                                <User className="w-3.5 h-3.5 text-blue-600" />
                                Personal Intelligence
                            </h3>
                        </div>

                        <form onSubmit={handleUpdateDetails} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-gray-600 ml-1">Identity</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full h-10 px-4 bg-slate-50 dark:bg-[#111] border border-slate-200 dark:border-[#1e1e1e] rounded-xl text-[13px] font-bold focus:ring-2 focus:ring-blue-600/20 transition-all outline-none dark:text-white"
                                        placeholder="E.g. John Doe"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-gray-600 ml-1">Link (Email)</label>
                                    <input
                                        type="email"
                                        value={email}
                                        disabled
                                        className="w-full h-10 px-4 bg-slate-100/50 dark:bg-[#0a0a0a]/50 border border-slate-100 dark:border-[#1a1a1a] rounded-xl text-[13px] font-bold text-slate-400 cursor-not-allowed italic"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-gray-600 ml-1">Contact (Phone)</label>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full h-10 px-4 bg-slate-50 dark:bg-[#111] border border-slate-200 dark:border-[#1e1e1e] rounded-xl text-[13px] font-bold focus:ring-2 focus:ring-blue-600/20 transition-all outline-none dark:text-white"
                                        placeholder="+94 7X XXX XXXX"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-gray-600 ml-1">Sector</label>
                                    <input
                                        type="text"
                                        value={designation}
                                        onChange={(e) => setDesignation(e.target.value)}
                                        className="w-full h-10 px-4 bg-slate-50 dark:bg-[#111] border border-slate-200 dark:border-[#1e1e1e] rounded-xl text-[13px] font-bold focus:ring-2 focus:ring-blue-600/20 transition-all outline-none dark:text-white"
                                        placeholder="E.g. Senior Executive"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end pt-2">
                                <button
                                    type="submit"
                                    disabled={updateProfile.isPending}
                                    className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-black text-[9px] uppercase tracking-[0.2em] flex items-center gap-2 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50"
                                >
                                    {updateProfile.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                                    Commit Changes
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Security & Access */}
                    <div className="bg-white dark:bg-[#0a0a0a] border border-orange-100 dark:border-orange-500/20 rounded-[24px] overflow-hidden">
                        <div className="px-6 py-4 bg-orange-500/5 border-b border-orange-100 dark:border-orange-500/10 flex items-center justify-between">
                            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-orange-600 dark:text-orange-500 flex items-center gap-2">
                                <Key className="w-3.5 h-3.5" />
                                Security Authorization
                            </h3>
                        </div>

                        <div className="p-6">
                            {resetStep === "IDLE" && (
                                <div className="space-y-4">
                                    <div className="flex flex-col gap-0.5">
                                        <p className="text-[15px] font-black text-slate-900 dark:text-white">Reset Security Password</p>
                                        <p className="text-[12px] text-slate-500 dark:text-gray-500 font-medium">Identity verification required via terminal code.</p>
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            onClick={() => sendOTP.mutate({ email: user?.email || "" })}
                                            className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-black text-[9px] uppercase tracking-[0.2em] flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-500/20"
                                        >
                                            {sendOTP.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Key className="w-3.5 h-3.5" />}
                                            Initiate Reset
                                        </button>
                                    </div>
                                </div>
                            )}

                            {resetStep === "OTP" && (
                                <div className="space-y-4 animate-in zoom-in-95 duration-300">
                                    <div className="space-y-1 text-center">
                                        <p className="text-[11px] font-black uppercase tracking-[0.3em] text-orange-600">Verification Required</p>
                                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Check terminal: {user?.email}</p>
                                    </div>
                                    <input
                                        type="text"
                                        maxLength={6}
                                        value={otpCode}
                                        onChange={(e) => setOtpCode(e.target.value)}
                                        className="w-full h-12 text-center text-xl font-black tracking-[1em] bg-slate-50 dark:bg-[#111] border-2 border-orange-200 dark:border-orange-900/30 rounded-xl focus:border-orange-500 outline-none dark:text-white"
                                        placeholder="000000"
                                    />
                                    <div className="flex justify-end gap-3">
                                        <button onClick={() => setResetStep("IDLE")} className="px-4 text-[9px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
                                        <button
                                            onClick={() => verifyOTP.mutate({ email: user?.email || "", code: otpCode })}
                                            disabled={otpCode.length !== 6 || verifyOTP.isPending}
                                            className="px-6 py-2.5 bg-orange-600 text-white rounded-xl font-black text-[9px] uppercase tracking-widest disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {verifyOTP.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                                            Verify Identity
                                        </button>
                                    </div>
                                </div>
                            )}

                            {resetStep === "NEW_PASSWORD" && (
                                <div className="space-y-4 animate-in zoom-in-95 duration-300">
                                    <div className="space-y-1.5">
                                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-gray-600 ml-1">New Access Key</label>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="w-full h-10 px-4 bg-slate-50 dark:bg-[#111] border border-orange-100 dark:border-orange-900/30 rounded-xl text-[13px] font-bold focus:ring-2 focus:ring-orange-500/20 transition-all outline-none dark:text-white"
                                            placeholder="Min 8 alphanumeric"
                                        />
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            onClick={() => resetPassword.mutate({ email: user?.email || "", code: otpCode, newPassword })}
                                            disabled={newPassword.length < 8 || resetPassword.isPending}
                                            className="px-6 py-2.5 bg-orange-500 text-white rounded-xl font-black text-[9px] uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                                        >
                                            {resetPassword.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                                            Update Password
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
