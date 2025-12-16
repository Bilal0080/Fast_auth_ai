import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../components/Input';
import Button from '../components/Button';
import { registerUser } from '../services/authService';
import { AuthErrorType, User as UserType } from '../types';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, "Must contain an uppercase letter"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignupFormData = z.infer<typeof signupSchema>;

interface SignupProps {
  onSignupSuccess: (user: UserType) => void;
}

const Signup: React.FC<SignupProps> = ({ onSignupSuccess }) => {
  const navigate = useNavigate();
  const [authError, setAuthError] = useState<string | null>(null);
  const [isVerificationSent, setIsVerificationSent] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const password = watch('password', '');

  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length > 5) score++;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strengthScore = getPasswordStrength(password);

  const getStrengthColor = (score: number) => {
    if (score <= 2) return 'bg-red-500';
    if (score === 3) return 'bg-orange-500';
    if (score === 4) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  const getStrengthLabel = (score: number) => {
    if (score === 0) return '';
    if (score <= 2) return 'Weak';
    if (score === 3) return 'Fair';
    if (score === 4) return 'Good';
    return 'Strong';
  };

  const onSubmit = async (data: SignupFormData) => {
    setAuthError(null);
    try {
      const response = await registerUser(data.name, data.email, data.password);
      
      if (response.user) {
        // Don't log in immediately anymore. Show verification screen.
        setRegisteredEmail(data.email);
        setIsVerificationSent(true);
      } else if (response.error) {
        if (response.error === AuthErrorType.USER_EXISTS) {
          setAuthError("A user with this email already exists.");
        } else {
          setAuthError("Registration failed. Please try again.");
        }
      }
    } catch (error) {
      setAuthError("Network error. Please try again.");
    }
  };

  if (isVerificationSent) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-xl sm:rounded-lg sm:px-10 border border-slate-100 dark:border-slate-800 text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 dark:bg-green-900 mb-6">
              <Mail className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Verify your email</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              We've sent a verification link to <span className="font-semibold text-slate-900 dark:text-white">{registeredEmail}</span>.
              Please check your inbox to activate your account.
            </p>
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-md p-4 mb-6 text-sm text-amber-800 dark:text-amber-200 text-left">
              <strong>Demo Note:</strong> Since this is a demo, check your browser console (F12) for the verification link!
            </div>
            <Link to="/login">
              <Button fullWidth variant="outline">
                Back to Login
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
            <h2 className="text-4xl font-extrabold text-fastapi dark:text-fastapi-light mb-2">FastAuth</h2>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Create your account</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-fastapi hover:text-fastapi-dark dark:text-fastapi-light dark:hover:text-fastapi transition-colors">
                Sign in
            </Link>
            </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-xl sm:rounded-lg sm:px-10 border border-slate-100 dark:border-slate-800">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            
            {authError && (
              <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-4 border border-red-200 dark:border-red-800">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <AlertCircle className="h-5 w-5 text-red-400 dark:text-red-500" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800 dark:text-red-200">Registration Failed</h3>
                    <div className="mt-1 text-sm text-red-700 dark:text-red-300">{authError}</div>
                  </div>
                </div>
              </div>
            )}

            <Input
              label="Full Name"
              type="text"
              placeholder="John Doe"
              icon={User}
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              icon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />

            <div>
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                icon={Lock}
                error={errors.password?.message}
                {...register('password')}
              />
              {/* Password Strength Indicator */}
              <div className={`mt-3 transition-all duration-500 ease-in-out overflow-hidden ${password ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="flex justify-between items-center mb-1.5 px-0.5">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Password Strength</span>
                  <span className={`text-xs font-bold transition-colors duration-300 ${
                    strengthScore <= 2 ? 'text-red-500' : 
                    strengthScore === 3 ? 'text-orange-500' : 
                    strengthScore === 4 ? 'text-yellow-600' : 'text-emerald-600'
                  }`}>
                    {getStrengthLabel(strengthScore)}
                  </span>
                </div>
                <div className="flex space-x-1.5 h-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`
                        h-full flex-1 rounded-full transition-all duration-500 ease-out transform
                        ${strengthScore >= level 
                          ? `${strengthScore >= 5 ? 'bg-emerald-500' : getStrengthColor(strengthScore)}` 
                          : 'bg-slate-200 dark:bg-slate-700'
                        }
                      `}
                      style={{
                        transform: strengthScore >= level ? 'scale(1)' : 'scale(0.95)',
                        opacity: strengthScore >= level ? 1 : 0.6
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              icon={Lock}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <div className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-3 rounded-md border border-slate-100 dark:border-slate-700">
                Password must contain at least 8 characters and one uppercase letter.
            </div>

            <Button type="submit" fullWidth isLoading={isSubmitting} className="shadow-lg shadow-teal-500/20">
              Create Account <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <div className="mt-6">
             <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                By signing up, you agree to our <Link to="/terms" className="underline hover:text-slate-600 dark:hover:text-slate-300">Terms of Service</Link> and <Link to="/privacy" className="underline hover:text-slate-600 dark:hover:text-slate-300">Privacy Policy</Link>.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;