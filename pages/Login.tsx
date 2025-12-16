import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Lock, AlertCircle, ArrowRight, Github, CheckCircle, X, AlertTriangle, Send } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../components/Input';
import Button from '../components/Button';
import { loginUser, resetPassword, resendVerificationEmail, loginWithGithub, loginWithGoogle } from '../services/authService';
import { AuthErrorType, User } from '../types';

// Validation Schema
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [authError, setAuthError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<AuthErrorType | null>(null);
  
  // Resend Verification State
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  
  // OAuth State
  const [isGithubLoading, setIsGithubLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Forgot Password State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetEmailError, setResetEmailError] = useState("");
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const emailValue = watch('email');

  const onSubmit = async (data: LoginFormData) => {
    setAuthError(null);
    setErrorType(null);
    setResendSuccess(false);
    
    try {
      const response = await loginUser(data.email, data.password);
      
      if (response.user) {
        onLoginSuccess(response.user);
        navigate('/dashboard');
      } else if (response.error) {
        setErrorType(response.error);
        if (response.error === AuthErrorType.INVALID_CREDENTIALS) {
          setAuthError("Invalid email or password.");
        } else if (response.error === AuthErrorType.EMAIL_NOT_VERIFIED) {
          setAuthError("Account not verified.");
        } else {
          setAuthError("An unexpected error occurred.");
        }
      }
    } catch (error) {
      setAuthError("Network error. Please try again.");
    }
  };

  const handleGithubLogin = async () => {
    setIsGithubLoading(true);
    setAuthError(null);
    try {
      const response = await loginWithGithub();
      if (response.user) {
        onLoginSuccess(response.user);
        navigate('/dashboard');
      } else {
        setAuthError("GitHub authentication failed.");
      }
    } catch (error) {
      setAuthError("Failed to connect to GitHub.");
    } finally {
      setIsGithubLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setAuthError(null);
    try {
      const response = await loginWithGoogle();
      if (response.user) {
        onLoginSuccess(response.user);
        navigate('/dashboard');
      } else {
        setAuthError("Google authentication failed.");
      }
    } catch (error) {
      setAuthError("Failed to connect to Google.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!emailValue) return;
    setIsResending(true);
    try {
      await resendVerificationEmail(emailValue);
      setResendSuccess(true);
      setAuthError(null); // Clear the error to show success state in that block or keep it with success msg
    } catch (e) {
      // ignore
    } finally {
      setIsResending(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetEmailError("");

    if (!resetEmail) {
        setResetEmailError("Email is required");
        return;
    }

    // Basic email regex for validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
        setResetEmailError("Please enter a valid email address");
        return;
    }
    
    setIsResetLoading(true);
    try {
        await resetPassword(resetEmail);
        setResetSuccess(true);
    } catch (err) {
        setResetEmailError("An error occurred. Please try again.");
    } finally {
        setIsResetLoading(false);
    }
  };

  const openResetModal = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowResetModal(true);
    setResetSuccess(false);
    setResetEmail("");
    setResetEmailError("");
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Welcome back</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Don't have an account?{' '}
              <Link to="/signup" className="font-medium text-fastapi hover:text-fastapi-dark dark:text-fastapi-light dark:hover:text-fastapi transition-colors">
                Sign up for free
              </Link>
            </p>
          </div>

          <div className="mt-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              
              {/* Error / Status Alert Block */}
              {(authError || resendSuccess) && (
                <div className={`rounded-md p-4 border ${
                    resendSuccess ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' :
                    errorType === AuthErrorType.EMAIL_NOT_VERIFIED ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800' : 
                    'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
                }`}>
                  <div className="flex">
                    <div className="flex-shrink-0">
                      {resendSuccess ? (
                        <CheckCircle className="h-5 w-5 text-green-400 dark:text-green-500" />
                      ) : errorType === AuthErrorType.EMAIL_NOT_VERIFIED ? (
                        <AlertTriangle className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-red-400 dark:text-red-500" aria-hidden="true" />
                      )}
                    </div>
                    <div className="ml-3 w-full">
                      <h3 className={`text-sm font-medium ${
                          resendSuccess ? 'text-green-800 dark:text-green-200' :
                          errorType === AuthErrorType.EMAIL_NOT_VERIFIED ? 'text-amber-800 dark:text-amber-200' : 
                          'text-red-800 dark:text-red-200'
                      }`}>
                        {resendSuccess ? 'Email Sent' : 
                         errorType === AuthErrorType.EMAIL_NOT_VERIFIED ? 'Verification Required' : 
                         'Authentication Error'}
                      </h3>
                      <div className={`mt-1 text-sm ${
                          resendSuccess ? 'text-green-700 dark:text-green-300' :
                          errorType === AuthErrorType.EMAIL_NOT_VERIFIED ? 'text-amber-700 dark:text-amber-300' : 
                          'text-red-700 dark:text-red-300'
                      }`}>
                        {resendSuccess 
                            ? `We've sent a new verification link to ${emailValue}. Please check your inbox.`
                            : authError === "Account not verified." ? "Please verify your email address before logging in." : authError
                        }
                      </div>
                      
                      {/* Resend Button if Unverified */}
                      {!resendSuccess && errorType === AuthErrorType.EMAIL_NOT_VERIFIED && (
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={handleResendVerification}
                            disabled={isResending}
                            className="bg-amber-100 dark:bg-amber-800/50 px-3 py-1.5 rounded-md text-sm font-medium text-amber-800 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors flex items-center"
                          >
                            {isResending ? (
                                <>Sending...</>
                            ) : (
                                <>Resend Verification Email <Send className="ml-2 h-3 w-3" /></>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                icon={Mail}
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                icon={Lock}
                error={errors.password?.message}
                {...register('password')}
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-fastapi focus:ring-fastapi border-slate-300 rounded dark:bg-slate-800 dark:border-slate-600"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-900 dark:text-slate-300">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <button 
                    type="button"
                    onClick={openResetModal}
                    className="font-medium text-fastapi hover:text-fastapi-dark dark:text-fastapi-light dark:hover:text-fastapi transition-colors focus:outline-none"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <Button type="submit" fullWidth isLoading={isSubmitting}>
                Sign in <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-300 dark:border-slate-700" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400">Or continue with</span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <Button 
                  variant="outline" 
                  className="w-full relative" 
                  onClick={handleGithubLogin}
                  isLoading={isGithubLoading}
                >
                  {!isGithubLoading && <Github className="h-5 w-5 mr-2" />} 
                  GitHub
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full relative"
                  onClick={handleGoogleLogin}
                  isLoading={isGoogleLoading}
                >
                  {!isGoogleLoading && (
                      <span className="h-5 w-5 mr-2 font-bold text-blue-500 flex items-center justify-center">G</span>
                  )} 
                  Google
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Visual Side */}
      <div className="hidden lg:block relative w-0 flex-1">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src="https://picsum.photos/1920/1080"
          alt="Login visual"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent flex flex-col justify-end p-20">
           <blockquote className="relative">
              <p className="text-lg font-medium text-white/90 italic">
                "The authentication system you built is blazing fast and incredibly secure. It transformed how we handle user data."
              </p>
              <footer className="mt-4">
                <p className="text-base font-semibold text-white">Sofia Davis</p>
                <p className="text-sm text-slate-300">CTO at TechFlow</p>
              </footer>
           </blockquote>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Backdrop */}
            <div 
                className="fixed inset-0 transition-opacity" 
                aria-hidden="true" 
                onClick={() => setShowResetModal(false)}
            >
              <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm"></div>
            </div>

            {/* Modal Panel */}
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div 
                className="inline-block align-bottom bg-white dark:bg-slate-900 rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full border border-slate-200 dark:border-slate-800"
                role="dialog" 
                aria-modal="true" 
                aria-labelledby="modal-headline"
            >
              <div className="bg-white dark:bg-slate-900 px-4 pt-5 pb-4 sm:p-6 sm:pb-4 relative">
                <button 
                    onClick={() => setShowResetModal(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-500 dark:hover:text-slate-300 transition-colors"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="sm:flex sm:items-start">
                  <div className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${resetSuccess ? 'bg-green-100 dark:bg-green-900' : 'bg-teal-100 dark:bg-teal-900'} sm:mx-0 sm:h-10 sm:w-10`}>
                    {resetSuccess ? (
                        <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                    ) : (
                        <Lock className="h-6 w-6 text-fastapi dark:text-fastapi-light" />
                    )}
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-slate-900 dark:text-white" id="modal-headline">
                      {resetSuccess ? 'Check your email' : 'Reset Password'}
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {resetSuccess 
                            ? `We have sent a password reset link to ${resetEmail}. Please check your inbox and follow the instructions.`
                            : "Enter the email address associated with your account and we'll send you a link to reset your password."
                        }
                      </p>
                    </div>
                    
                    {!resetSuccess && (
                        <form onSubmit={handleResetSubmit} className="mt-4">
                            <Input
                                label="Email address"
                                type="email"
                                placeholder="you@example.com"
                                icon={Mail}
                                required
                                value={resetEmail}
                                onChange={(e) => setResetEmail(e.target.value)}
                                error={resetEmailError}
                                autoFocus
                            />
                            <div className="mt-4 sm:flex sm:flex-row-reverse">
                                <Button type="submit" isLoading={isResetLoading} className="w-full sm:ml-3">
                                    Send Reset Link
                                </Button>
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={() => setShowResetModal(false)}
                                    className="mt-3 w-full sm:mt-0"
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    )}
                    
                    {resetSuccess && (
                        <div className="mt-6 sm:flex sm:flex-row-reverse">
                            <Button type="button" onClick={() => setShowResetModal(false)} className="w-full">
                                Back to Login
                            </Button>
                        </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;