import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, ArrowRight } from 'lucide-react';
import Button from '../components/Button';
import { verifyEmail } from '../services/authService';
import { User } from '../types';

interface VerifyEmailProps {
  onVerificationSuccess: (user: User) => void;
}

const VerifyEmail: React.FC<VerifyEmailProps> = ({ onVerificationSuccess }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMsg, setErrorMsg] = useState('Invalid or expired verification link.');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }

    const verify = async () => {
      try {
        const response = await verifyEmail(token);
        if (response.user) {
          setStatus('success');
          // We could automatically log them in here, or ask them to login.
          // Since verifyEmail returns a token, let's treat it as an auto-login for better UX
          onVerificationSuccess(response.user);
          
          // Delay redirect slightly so they see the success message
          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
        } else {
          setStatus('error');
        }
      } catch (err) {
        setStatus('error');
      }
    };

    verify();
  }, [token, navigate, onVerificationSuccess]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
            <h2 className="text-4xl font-extrabold text-fastapi dark:text-fastapi-light mb-2">FastAuth</h2>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-xl sm:rounded-lg sm:px-10 border border-slate-100 dark:border-slate-800 text-center transition-colors duration-300">
            
            {status === 'verifying' && (
                <div className="py-8">
                    <Loader2 className="h-12 w-12 text-fastapi dark:text-fastapi-light animate-spin mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Verifying your email...</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">Please wait while we activate your account.</p>
                </div>
            )}

            {status === 'success' && (
                <div className="py-8">
                    <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 dark:bg-green-900 mb-6">
                        <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Email Verified!</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">Your account has been successfully activated. Redirecting to dashboard...</p>
                </div>
            )}

            {status === 'error' && (
                <div className="py-8">
                    <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 dark:bg-red-900 mb-6">
                        <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Verification Failed</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 mb-6">{errorMsg}</p>
                    <Button onClick={() => navigate('/login')} fullWidth>
                        Back to Login <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            )}

        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;