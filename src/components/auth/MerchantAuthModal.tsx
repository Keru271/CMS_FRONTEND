'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Button } from '@heroui/react';
import {
  User,
  Mail,
  Lock,
  Phone,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
  Gift,
} from 'lucide-react';
import { MerchantUser } from '@/src/types';
import { cmsService } from '@/src/services/cmsService';
import { TokenResponse, useGoogleLogin } from '@react-oauth/google';
import { PhoneInputWithCountry } from '@/src/components/ui/PhoneInputWithCountry';

interface MerchantAuthModalProps {
  onSuccess: (merchant: MerchantUser, mode: 'register' | 'login' | 'verify') => void;
  initialMode?: 'signin' | 'signup' | 'forgot' | 'verify';
  emailForVerification?: string;
}

const phoneRegExp = /^(\+?\d{1,4}[\s-]?)?\(?\d{1,4}\)?[\s-]?\d{1,4}[\s-]?\d{1,9}$/;
const uppercaseRegExp = /[A-Z]/;
const lowercaseRegExp = /[a-z]/;
const numberRegExp = /[0-9]/;
const specialCharRegExp = /[^A-Za-z0-9]/;

const registerSchema = Yup.object({
  firstName: Yup.string()
    .min(4, 'First name must be greater than 3 characters')
    .required('First name is required'),
  lastName: Yup.string().min(1, 'Last name is required').required('Last name is required'),
  mobileNumber: Yup.string()
    .matches(phoneRegExp, 'Please enter a valid mobile number')
    .required('Mobile number is required'),
  email: Yup.string()
    .email('Please enter a valid email address')
    .required('Email address is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .matches(uppercaseRegExp, 'Password must contain at least 1 uppercase letter')
    .matches(lowercaseRegExp, 'Password must contain at least 1 lowercase letter')
    .matches(numberRegExp, 'Password must contain at least 1 number')
    .matches(specialCharRegExp, 'Password must contain at least 1 special character')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
  referralCode: Yup.string().optional(),
});

const loginSchema = Yup.object({
  email: Yup.string()
    .email('Please enter a valid email address')
    .required('Email address is required'),
  password: Yup.string().required('Password is required'),
});

const forgotSchema = Yup.object({
  email: Yup.string()
    .email('Please enter a valid email address')
    .required('Email address is required'),
});

const verifySchema = Yup.object({
  otp: Yup.string()
    .length(6, 'Verification code must be 6 digits')
    .required('Verification code is required'),
});

const getPasswordStrength = (pwd: string) => {
  const checks = {
    length: pwd.length >= 6,
    uppercase: /[A-Z]/.test(pwd),
    lowercase: /[a-z]/.test(pwd),
    number: /[0-9]/.test(pwd),
    special: /[^A-Za-z0-9]/.test(pwd),
  };
  const score = Object.values(checks).filter(Boolean).length;
  return { checks, score };
};

export const MerchantAuthModal: React.FC<MerchantAuthModalProps> = ({
  onSuccess,
  initialMode = 'signin',
  emailForVerification = 'adhithya@gmail.com',
}) => {
  const [authMode] = useState<'signin' | 'signup' | 'forgot' | 'verify'>(initialMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [resetSent, setResetSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [latestToken, setLatestToken] = useState<string | null>(null);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Unified Google Authentication Handler (Login & Signup)
  const handleGoogleAuthSuccess = async (tokenResponse: TokenResponse) => {
    setIsGoogleLoading(true);
    setServerError(null);
    try {
      if (!tokenResponse?.access_token) {
        throw new Error('No access token received from Google.');
      }

      const res = await cmsService.googleAuth({
        googleAccessToken: tokenResponse.access_token,
        mode: authMode === 'signup' ? 'signup' : 'signin',
        referralCode:
          authMode === 'signup' ? registerFormik.values.referralCode?.trim() || undefined : undefined,
      });

      if (res.user) {
        onSuccess(res.user, res.isNewUser ? 'register' : 'login');
      }
    } catch (err: any) {
      console.error('Google Auth Error:', err);
      const email = err.response?.data?.email;
      if (email) {
        loginFormik.setFieldValue('email', email);
      }
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Google authentication failed. Please try again.';
      setServerError(msg);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleAuthError = (errorResponse: any) => {
    console.error('Google login failed / cancelled:', errorResponse);
    setIsGoogleLoading(false);
    if (errorResponse?.error !== 'popup_closed_by_user') {
      setServerError('Google authentication was cancelled or failed. Please try again.');
    }
  };

  const triggerGoogleAuth = useGoogleLogin({
    onSuccess: handleGoogleAuthSuccess,
    onError: handleGoogleAuthError,
  });

  // REGISTER FORMIK
  const registerFormik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      mobileNumber: '',
      email: '',
      password: '',
      confirmPassword: '',
      referralCode: '',
    },
    validationSchema: registerSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      setServerError(null);
      try {
        const merchantValues = {
          firstName: values.firstName,
          lastName: values.lastName,
          mobileNumber: values.mobileNumber,
          email: values.email,
          password: values.password,
          referralCode: values.referralCode,
        };
        const response = await cmsService.registerMerchant({
          ...merchantValues,
          login_type: 'NORMAL',
        });
        if (response.verificationToken) {
          setLatestToken(response.verificationToken);
        }
        onSuccess({ ...merchantValues, storeId: response.storeId || undefined }, 'verify');
      } catch (err: any) {
        const msg =
          err.response?.data?.message || err.message || 'Registration failed. Please try again.';
        setServerError(msg);
        registerFormik.resetForm();
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const pwdStrength = getPasswordStrength(registerFormik.values.password);

  useEffect(() => {
    if (typeof window === 'undefined' || authMode !== 'signup') return;
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref') || params.get('referralCode');
    if (refParam && refParam.trim()) {
      registerFormik.setFieldValue('referralCode', refParam.trim().toUpperCase());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authMode]);

  // LOGIN FORMIK
  const loginFormik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      setServerError(null);
      try {
        const res = await cmsService.loginMerchant(values.email, values.password);
        if (res.requiresVerification) {
          if (res.verificationToken) {
            setLatestToken(res.verificationToken);
          }
          const nameParts = ((res as any).name || '').trim().split(' ');
          const derivedFirstName = nameParts[0] || '';
          const derivedLastName = nameParts.slice(1).join(' ') || '';
          onSuccess(
            {
              firstName: derivedFirstName,
              lastName: derivedLastName,
              mobileNumber: (res as any).phone || '',
              email: res.email || values.email,
            },
            'verify',
          );
        } else if (res.user) {
          onSuccess(res.user, 'login');
        }
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || 'Invalid email or password.';
        setServerError(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // FORGOT PASSWORD FORMIK
  const forgotFormik = useFormik({
    initialValues: {
      email: '',
    },
    validationSchema: forgotSchema,
    onSubmit: async () => {
      setIsSubmitting(true);
      setServerError(null);
      try {
        await new Promise((res) => setTimeout(res, 800));
        setResetSent(true);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // EMAIL VERIFICATION FORMIK
  const verifyFormik = useFormik({
    initialValues: {
      otp: latestToken || '',
    },
    enableReinitialize: true,
    validationSchema: verifySchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      setServerError(null);
      try {
        const verifyRes = await cmsService.verifyMerchantEmail(emailForVerification, values.otp);
        const nameParts = (verifyRes.user?.name || 'Merchant Owner').split(' ');
        onSuccess(
          {
            firstName: nameParts[0] || 'Merchant',
            lastName: nameParts.slice(1).join(' ') || 'Owner',
            mobileNumber: verifyRes.user?.phone || '+1 555-0199',
            email: emailForVerification,
            storeId: verifyRes.storeId || verifyRes.user?.storeId || undefined,
          },
          'verify',
        );
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || 'Invalid verification code.';
        setServerError(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const [resendSuccessMsg, setResendSuccessMsg] = useState<string | null>(null);

  const handleResendCode = async () => {
    if (resendCooldown > 0) return;
    setServerError(null);
    setResendSuccessMsg(null);
    try {
      const data = await cmsService.resendVerificationCode(emailForVerification);
      if (data.verificationToken) {
        setLatestToken(data.verificationToken);
        verifyFormik.setFieldValue('otp', data.verificationToken);
      }
      setResendSuccessMsg(data.message || 'A new verification code has been sent!');
      setResendCooldown(30);
      const timer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: any) {
      const msg =
        err.response?.data?.message || err.message || 'Failed to resend verification code.';
      setServerError(msg);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-100 dark:bg-[#121212] flex items-center justify-center p-3 sm:p-6 md:p-10 selection:bg-[#00E5FF] selection:text-black">
      {/* Main Split Layout Container */}
      <div className="w-full max-w-5xl bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-[#2C2C2E] rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row min-h-0 md:min-h-[620px]">
        {/* Left Column: Botanical Greenhouse Artwork */}
        <div className="w-full md:w-1/2 bg-slate-50 dark:bg-[#181818] p-4 sm:p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-200 dark:border-[#2C2C2E]">
          <div className="relative w-full max-w-xs sm:max-w-md flex items-center justify-center py-2 sm:py-6">
            <img
              src="/auth_illustration.png"
              alt="Serene Greenhouse Yoga & Botanical Illustration"
              className="w-full h-auto max-h-[260px] sm:max-h-[360px] md:max-h-[460px] object-contain drop-shadow-sm"
            />
          </div>
        </div>

        {/* Right Column: Form Panel */}
        <div className="w-full md:w-1/2 p-5 sm:p-8 md:p-12 flex flex-col justify-between relative bg-white dark:bg-[#1E1E1E] text-slate-900 dark:text-white">
          {/* Top Right Action Button */}
          <div className="flex justify-end mb-4 md:mb-6">
            {authMode === 'signin' ? (
              <Link
                href="/register"
                className="px-5 sm:px-6 py-1.5 rounded-full border border-slate-300 dark:border-[#2C2C2E] text-slate-700 dark:text-slate-300 font-semibold text-xs hover:border-slate-900 dark:hover:border-[#00E5FF] hover:text-slate-900 dark:hover:text-[#00E5FF] transition-all bg-slate-50 dark:bg-[#252525]"
              >
                Sign up
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-5 sm:px-6 py-1.5 rounded-full border border-slate-300 dark:border-[#2C2C2E] text-slate-700 dark:text-slate-300 font-semibold text-xs hover:border-slate-900 dark:hover:border-[#00E5FF] hover:text-slate-900 dark:hover:text-[#00E5FF] transition-all bg-slate-50 dark:bg-[#252525]"
              >
                Sign in
              </Link>
            )}
          </div>

          <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
            {/* Header Title & Subtitle */}
            <div className="mb-5 sm:mb-6">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {authMode === 'verify'
                  ? 'Verify Your Email'
                  : authMode === 'forgot'
                    ? 'Forgot Password'
                    : authMode === 'signup'
                      ? 'Create Merchant Account'
                      : 'Welcome back'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {authMode === 'verify'
                  ? `We've sent a 6-digit verification code to ${emailForVerification}. Enter the code below to activate your account.`
                  : authMode === 'forgot'
                    ? "Enter your email address and we'll send a password reset link."
                    : authMode === 'signup'
                      ? 'Enter your merchant details to register your account.'
                      : 'Enter your email & password'}
              </p>
            </div>

            {/* SERVER ERROR BANNER */}
            {serverError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center justify-between">
                <span>{serverError}</span>
                <button
                  type="button"
                  onClick={() => setServerError(null)}
                  className="text-red-400 hover:text-red-600 ml-2 font-bold"
                >
                  ×
                </button>
              </div>
            )}

            {/* RESEND CODE SUCCESS BANNER */}
            {resendSuccessMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between">
                <span>{resendSuccessMsg}</span>
                <button
                  type="button"
                  onClick={() => setResendSuccessMsg(null)}
                  className="text-emerald-400 hover:text-emerald-600 ml-2 font-bold"
                >
                  ×
                </button>
              </div>
            )}

            {/* OTP VERIFICATION HELPER */}
            {authMode === 'verify' && latestToken && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between">
                <div>
                  <span className="font-medium">Verification Code: </span>
                  <span className="font-mono font-bold text-sm tracking-widest">{latestToken}</span>
                </div>
                <button
                  type="button"
                  onClick={() => verifyFormik.setFieldValue('otp', latestToken)}
                  className="px-2 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  Use Code
                </button>
              </div>
            )}

            {/* EMAIL VERIFICATION FORM */}
            {authMode === 'verify' && (
              <form onSubmit={verifyFormik.handleSubmit} className="space-y-4">
                <div>
                  <div
                    className={`border rounded-xl px-4 py-3 min-h-[48px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3.5 transition-all ${
                      verifyFormik.touched.otp && verifyFormik.errors.otp
                        ? 'border-red-500 focus-within:border-red-500'
                        : 'border-slate-300 dark:border-[#2C2C2E] focus-within:border-slate-900 dark:focus-within:border-[#00E5FF]'
                    }`}
                  >
                    <KeyRound className="w-5 h-5 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                    <div className="flex-1">
                      <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block leading-tight">
                        6-Digit Verification Code
                      </label>
                      <input
                        name="otp"
                        type="text"
                        maxLength={6}
                        placeholder="849201"
                        value={verifyFormik.values.otp}
                        onChange={verifyFormik.handleChange}
                        onBlur={verifyFormik.handleBlur}
                        className="w-full bg-transparent text-sm sm:text-base font-mono font-bold tracking-widest text-slate-900 dark:text-white outline-none"
                      />
                    </div>
                  </div>
                  {verifyFormik.touched.otp && verifyFormik.errors.otp && (
                    <span className="text-[11px] text-red-500 font-medium mt-1 block">
                      {verifyFormik.errors.otp}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <span>Didn't receive the code?</span>
                  <button
                    type="button"
                    disabled={resendCooldown > 0}
                    onClick={handleResendCode}
                    className="font-semibold text-slate-900 dark:text-[#00E5FF] hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                  </button>
                </div>

                <Button
                  type="submit"
                  isDisabled={isSubmitting}
                  className="w-full min-h-[46px] py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-[#00E5FF] dark:hover:bg-[#38e1ff] text-white dark:text-[#121212] font-bold text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Verify Email & Continue</span>
                    </>
                  )}
                </Button>

                <div className="text-center pt-2">
                  <Link
                    href="/register"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#00E5FF] hover:underline inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Registration</span>
                  </Link>
                </div>
              </form>
            )}

            {/* FORGOT PASSWORD FORM */}
            {authMode === 'forgot' && (
              <div className="w-full space-y-4">
                {resetSent ? (
                  <div className="space-y-4 py-2">
                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
                      <span>Password reset link sent! Check your email.</span>
                    </div>
                    <Link
                      href="/login"
                      className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#00E5FF] hover:underline inline-flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Login</span>
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={forgotFormik.handleSubmit} className="space-y-4">
                    <div className="border border-slate-300 dark:border-[#2C2C2E] rounded-xl px-4 py-2.5 min-h-[48px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3.5 focus-within:border-slate-900 dark:focus-within:border-[#00E5FF] transition-all">
                      <Mail className="w-5 h-5 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                      <div className="flex-1">
                        <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block leading-tight">
                          Email
                        </label>
                        <input
                          name="email"
                          type="email"
                          placeholder="adhithya@gmail.com"
                          value={forgotFormik.values.email}
                          onChange={forgotFormik.handleChange}
                          onBlur={forgotFormik.handleBlur}
                          className="w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
                        />
                      </div>
                    </div>
                    {forgotFormik.touched.email && forgotFormik.errors.email && (
                      <span className="text-[11px] text-red-500 font-medium block -mt-2">
                        {forgotFormik.errors.email}
                      </span>
                    )}

                    <Button
                      type="submit"
                      isDisabled={isSubmitting}
                      className="w-full min-h-[46px] py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-[#00E5FF] dark:hover:bg-[#38e1ff] text-white dark:text-[#121212] font-bold text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <span>Send Reset Link</span>
                      )}
                    </Button>

                    <div className="text-center pt-2">
                      <Link
                        href="/login"
                        className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#00E5FF] hover:underline inline-flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Login</span>
                      </Link>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* SIGN UP FORM WITH VALIDATION */}
            {authMode === 'signup' && (
              <form onSubmit={registerFormik.handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div
                      className={`border rounded-xl px-3.5 py-2 min-h-[46px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3 transition-all ${
                        registerFormik.touched.firstName && registerFormik.errors.firstName
                          ? 'border-red-500 focus-within:border-red-500'
                          : 'border-slate-300 dark:border-[#2C2C2E] focus-within:border-slate-900 dark:focus-within:border-[#00E5FF]'
                      }`}
                    >
                      <User className="w-4 h-4 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                      <div className="flex-1">
                        <label className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block leading-tight">
                          First Name
                        </label>
                        <input
                          name="firstName"
                          placeholder="Adhithya"
                          value={registerFormik.values.firstName}
                          onChange={registerFormik.handleChange}
                          onBlur={registerFormik.handleBlur}
                          className="w-full bg-transparent text-xs font-semibold text-slate-900 dark:text-white outline-none"
                        />
                      </div>
                    </div>
                    {registerFormik.touched.firstName && registerFormik.errors.firstName && (
                      <span className="text-[10px] text-red-500 font-medium mt-1 block">
                        {registerFormik.errors.firstName}
                      </span>
                    )}
                  </div>

                  <div>
                    <div
                      className={`border rounded-xl px-3.5 py-2 min-h-[46px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3 transition-all ${
                        registerFormik.touched.lastName && registerFormik.errors.lastName
                          ? 'border-red-500 focus-within:border-red-500'
                          : 'border-slate-300 dark:border-[#2C2C2E] focus-within:border-slate-900 dark:focus-within:border-[#00E5FF]'
                      }`}
                    >
                      <User className="w-4 h-4 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                      <div className="flex-1">
                        <label className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block leading-tight">
                          Last Name
                        </label>
                        <input
                          name="lastName"
                          placeholder="Kumar"
                          value={registerFormik.values.lastName}
                          onChange={registerFormik.handleChange}
                          onBlur={registerFormik.handleBlur}
                          className="w-full bg-transparent text-xs font-semibold text-slate-900 dark:text-white outline-none"
                        />
                      </div>
                    </div>
                    {registerFormik.touched.lastName && registerFormik.errors.lastName && (
                      <span className="text-[10px] text-red-500 font-medium mt-1 block">
                        {registerFormik.errors.lastName}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <div
                    className={`border rounded-xl px-3.5 py-2 min-h-[46px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3 transition-all ${
                      registerFormik.touched.mobileNumber && registerFormik.errors.mobileNumber
                        ? 'border-red-500 focus-within:border-red-500'
                        : 'border-slate-300 dark:border-[#2C2C2E] focus-within:border-slate-900 dark:focus-within:border-[#00E5FF]'
                    }`}
                  >
                    <Phone className="w-4 h-4 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <label className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block leading-tight mb-1">
                        Mobile Number
                      </label>
                      <PhoneInputWithCountry
                        name="mobileNumber"
                        variant="auth"
                        value={registerFormik.values.mobileNumber}
                        onChange={(val) => registerFormik.setFieldValue('mobileNumber', val)}
                        onBlur={registerFormik.handleBlur}
                        placeholder="98765 43210"
                        defaultCountryCode="+91"
                      />
                    </div>
                  </div>
                  {registerFormik.touched.mobileNumber && registerFormik.errors.mobileNumber && (
                    <span className="text-[10px] text-red-500 font-medium mt-1 block">
                      {registerFormik.errors.mobileNumber}
                    </span>
                  )}
                </div>

                <div>
                  <div
                    className={`border rounded-xl px-3.5 py-2 min-h-[46px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3 transition-all ${
                      registerFormik.touched.email && registerFormik.errors.email
                        ? 'border-red-500 focus-within:border-red-500'
                        : 'border-slate-300 dark:border-[#2C2C2E] focus-within:border-slate-900 dark:focus-within:border-[#00E5FF]'
                    }`}
                  >
                    <Mail className="w-4 h-4 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                    <div className="flex-1">
                      <label className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block leading-tight">
                        Email
                      </label>
                      <input
                        name="email"
                        type="email"
                        placeholder="adhithya@gmail.com"
                        value={registerFormik.values.email}
                        onChange={registerFormik.handleChange}
                        onBlur={registerFormik.handleBlur}
                        className="w-full bg-transparent text-xs font-semibold text-slate-900 dark:text-white outline-none"
                      />
                    </div>
                  </div>
                  {registerFormik.touched.email && registerFormik.errors.email && (
                    <span className="text-[10px] text-red-500 font-medium mt-1 block">
                      {registerFormik.errors.email}
                    </span>
                  )}
                </div>

                <div>
                  <div
                    className={`border rounded-xl px-3.5 py-2 min-h-[46px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3 transition-all ${
                      registerFormik.touched.password && registerFormik.errors.password
                        ? 'border-red-500 focus-within:border-red-500'
                        : 'border-slate-300 dark:border-[#2C2C2E] focus-within:border-slate-900 dark:focus-within:border-[#00E5FF]'
                    }`}
                  >
                    <Lock className="w-4 h-4 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                    <div className="flex-1">
                      <label className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block leading-tight">
                        Password
                      </label>
                      <input
                        name="password"
                        type={showRegisterPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={registerFormik.values.password}
                        onChange={registerFormik.handleChange}
                        onBlur={registerFormik.handleBlur}
                        className="w-full bg-transparent text-xs font-semibold text-slate-900 dark:text-white outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white transition focus:outline-none cursor-pointer"
                      aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                    >
                      {showRegisterPassword ? (
                        <EyeOff className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                      ) : (
                        <Eye className="w-4 h-4 text-slate-500 dark:text-[#00E5FF]" />
                      )}
                    </button>
                  </div>
                  {registerFormik.touched.password && registerFormik.errors.password && (
                    <span className="text-[10px] text-red-500 font-medium mt-1 block">
                      {registerFormik.errors.password}
                    </span>
                  )}

                  {/* Password Strength Meter & Live Checklist */}
                  {registerFormik.values.password && (
                    <div className="mt-2 p-2.5 rounded-xl bg-slate-50 dark:bg-[#161616] border border-slate-200 dark:border-[#2C2C2E] space-y-2 text-[11px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          Strength:{' '}
                          <span
                            className={
                              pwdStrength.score <= 1
                                ? 'text-red-500 font-bold'
                                : pwdStrength.score === 2
                                  ? 'text-orange-500 font-bold'
                                  : pwdStrength.score <= 4
                                    ? 'text-amber-500 font-bold'
                                    : 'text-emerald-500 font-bold'
                            }
                          >
                            {pwdStrength.score <= 1
                              ? 'Weak'
                              : pwdStrength.score === 2
                                ? 'Fair'
                                : pwdStrength.score <= 4
                                  ? 'Good'
                                  : 'Strong'}
                          </span>
                        </span>
                        <div className="flex-1 flex gap-1 h-1.5 max-w-[140px]">
                          {[1, 2, 3, 4, 5].map((lvl) => (
                            <div
                              key={lvl}
                              className={`flex-1 h-full rounded-full transition-all duration-300 ${
                                lvl <= pwdStrength.score
                                  ? pwdStrength.score <= 1
                                  : 'bg-slate-200 dark:bg-slate-700'
                              } ${
                                lvl <= pwdStrength.score && pwdStrength.score === 1
                                  ? 'bg-red-500'
                                  : lvl <= pwdStrength.score && pwdStrength.score === 2
                                    ? 'bg-orange-500'
                                    : lvl <= pwdStrength.score && pwdStrength.score <= 4
                                      ? 'bg-amber-500'
                                      : lvl <= pwdStrength.score
                                        ? 'bg-emerald-500'
                                        : ''
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 pt-0.5 text-[10px]">
                        <div
                          className={`flex items-center gap-1.5 font-medium ${
                            pwdStrength.checks.uppercase
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          <span>{pwdStrength.checks.uppercase ? '✓' : '○'}</span>
                          <span>1 Uppercase (A-Z)</span>
                        </div>
                        <div
                          className={`flex items-center gap-1.5 font-medium ${
                            pwdStrength.checks.lowercase
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          <span>{pwdStrength.checks.lowercase ? '✓' : '○'}</span>
                          <span>1 Lowercase (a-z)</span>
                        </div>
                        <div
                          className={`flex items-center gap-1.5 font-medium ${
                            pwdStrength.checks.number
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          <span>{pwdStrength.checks.number ? '✓' : '○'}</span>
                          <span>1 Number (0-9)</span>
                        </div>
                        <div
                          className={`flex items-center gap-1.5 font-medium ${
                            pwdStrength.checks.special
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          <span>{pwdStrength.checks.special ? '✓' : '○'}</span>
                          <span>1 Special Char (!@#$)</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <div
                    className={`border rounded-xl px-3.5 py-2 min-h-[46px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3 transition-all ${
                      registerFormik.touched.confirmPassword && registerFormik.errors.confirmPassword
                        ? 'border-red-500 focus-within:border-red-500'
                        : 'border-slate-300 dark:border-[#2C2C2E] focus-within:border-slate-900 dark:focus-within:border-[#00E5FF]'
                    }`}
                  >
                    <Lock className="w-4 h-4 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                    <div className="flex-1">
                      <label className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block leading-tight">
                        Confirm Password
                      </label>
                      <input
                        name="confirmPassword"
                        type={showRegisterConfirmPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={registerFormik.values.confirmPassword}
                        onChange={registerFormik.handleChange}
                        onBlur={registerFormik.handleBlur}
                        className="w-full bg-transparent text-xs font-semibold text-slate-900 dark:text-white outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRegisterConfirmPassword(!showRegisterConfirmPassword)}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white transition focus:outline-none cursor-pointer"
                      aria-label={
                        showRegisterConfirmPassword
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                    >
                      {showRegisterConfirmPassword ? (
                        <EyeOff className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                      ) : (
                        <Eye className="w-4 h-4 text-slate-500 dark:text-[#00E5FF]" />
                      )}
                    </button>
                  </div>
                  {registerFormik.touched.confirmPassword &&
                    registerFormik.errors.confirmPassword && (
                      <span className="text-[10px] text-red-500 font-medium mt-1 block">
                        {registerFormik.errors.confirmPassword}
                      </span>
                    )}
                </div>

                {/* Referral Code (Optional) */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Referral Code <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Gift className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      name="referralCode"
                      value={registerFormik.values.referralCode}
                      onChange={(e) =>
                        registerFormik.setFieldValue('referralCode', e.target.value.toUpperCase())
                      }
                      onBlur={registerFormik.handleBlur}
                      placeholder="e.g. MIORDR-A1B2C3"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#3A3A3C] bg-slate-50 dark:bg-[#1C1C1E] text-xs font-mono font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                </div>

                <label
                  htmlFor="merchant-accept-terms"
                  className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed cursor-pointer pt-1"
                >
                  <input
                    id="merchant-accept-terms"
                    type="checkbox"
                    required
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 dark:border-slate-600"
                  />
                  <span>
                    I agree to the{' '}
                    <Link href="/terms" className="underline font-semibold text-slate-900 dark:text-white">
                      Terms &amp; Conditions
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="underline font-semibold text-slate-900 dark:text-white">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                <Button
                  type="submit"
                  isDisabled={isSubmitting || !acceptedTerms}
                  className="w-full min-h-[46px] py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-[#00E5FF] dark:hover:bg-[#38e1ff] text-white dark:text-[#121212] font-bold text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>Create Account</span>
                  )}
                </Button>
              </form>
            )}

            {/* SIGN IN FORM */}
            {authMode === 'signin' && (
              <form onSubmit={loginFormik.handleSubmit} className="space-y-4">
                <div>
                  <div className="border border-slate-300 dark:border-[#2C2C2E] rounded-xl px-4 py-2.5 min-h-[48px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3.5 focus-within:border-slate-900 dark:focus-within:border-[#00E5FF] transition-all">
                    <Mail className="w-5 h-5 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                    <div className="flex-1">
                      <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block leading-tight">
                        Email
                      </label>
                      <input
                        name="email"
                        type="email"
                        placeholder="adhithya@gmail.com"
                        value={loginFormik.values.email}
                        onChange={loginFormik.handleChange}
                        onBlur={loginFormik.handleBlur}
                        className="w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
                      />
                    </div>
                  </div>
                  {loginFormik.touched.email && loginFormik.errors.email && (
                    <span className="text-[11px] text-red-500 font-medium mt-1 block">
                      {loginFormik.errors.email}
                    </span>
                  )}
                </div>

                <div>
                  <div className="border border-slate-300 dark:border-[#2C2C2E] rounded-xl px-4 py-2.5 min-h-[48px] bg-slate-50 dark:bg-[#161616] flex items-center gap-3.5 focus-within:border-slate-900 dark:focus-within:border-[#00E5FF] transition-all">
                    <Lock className="w-5 h-5 text-slate-500 dark:text-[#00E5FF] shrink-0" />
                    <div className="flex-1">
                      <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block leading-tight">
                        Password
                      </label>
                      <input
                        name="password"
                        type={showLoginPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={loginFormik.values.password}
                        onChange={loginFormik.handleChange}
                        onBlur={loginFormik.handleBlur}
                        className="w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white transition focus:outline-none cursor-pointer"
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    >
                      {showLoginPassword ? (
                        <EyeOff className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                      ) : (
                        <Eye className="w-4 h-4 text-slate-500 dark:text-[#00E5FF]" />
                      )}
                    </button>
                  </div>
                  {loginFormik.touched.password && loginFormik.errors.password && (
                    <span className="text-[11px] text-red-500 font-medium mt-1 block">
                      {loginFormik.errors.password}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1 gap-2">
                  <div
                    onClick={() => setRememberMe(!rememberMe)}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                  >
                    <div
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 flex items-center ${
                        rememberMe
                          ? 'bg-slate-900 dark:bg-[#00E5FF]'
                          : 'bg-slate-300 dark:bg-[#2C2C2E]'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white dark:bg-[#121212] shadow-md transform transition-transform duration-200 ${
                          rememberMe ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                      Remember me
                    </span>
                  </div>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#00E5FF] hover:underline shrink-0"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <Button
                  type="submit"
                  isDisabled={isSubmitting}
                  className="w-full min-h-[46px] py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-[#00E5FF] dark:hover:bg-[#38e1ff] text-white dark:text-[#121212] font-bold text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>Login</span>
                  )}
                </Button>
              </form>
            )}

            {/* Social Login Options */}
            {authMode !== 'verify' && (
              <div className="mt-6 sm:mt-8">
                <div className="relative flex items-center justify-center my-4">
                  <div className="border-t border-slate-200 dark:border-[#2C2C2E] w-full" />
                  <span className="bg-white dark:bg-[#1E1E1E] px-3 text-[11px] text-slate-500 dark:text-slate-400 font-semibold absolute">
                    Or Login with
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 mt-4 w-full">
                  <button
                    type="button"
                    disabled={isSubmitting || isGoogleLoading}
                    onClick={() => {
                      setServerError(null);
                      setIsGoogleLoading(true);
                      triggerGoogleAuth();
                    }}
                    className="w-full sm:w-auto flex-1 px-5 py-2.5 rounded-full border border-slate-300 dark:border-[#2C2C2E] hover:border-slate-400 dark:hover:border-[#00E5FF] text-xs font-semibold text-slate-800 dark:text-white flex items-center justify-center gap-2.5 transition-all bg-white dark:bg-[#252525] hover:bg-slate-50 dark:hover:bg-[#2a2a2a] min-h-[42px] cursor-pointer shadow-xs active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGoogleLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-slate-900 dark:text-[#00E5FF]" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="w-4 h-4 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-black flex items-center justify-center shrink-0"
                      >
                        G
                      </span>
                    )}
                    <span>
                      {isGoogleLoading ? 'Authenticating with Google...' : 'Continue with Google'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
