import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 sm:p-12">
        <Link to="/signup" className="inline-flex items-center text-sm text-slate-500 dark:text-slate-400 hover:text-fastapi dark:hover:text-fastapi-light mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Sign Up
        </Link>
        
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Privacy Policy</h1>
        
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <p className="text-slate-600 dark:text-slate-300 mb-4">
            Last updated: {new Date().toLocaleDateString()}
          </p>
          
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mt-6 mb-3">1. Information We Collect</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            We collect information you provide directly to us, such as when you create an account, update your profile, or communicate with us. This may include your name, email address, and any other information you choose to provide.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mt-6 mb-3">2. How We Use Your Information</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            We use the information we collect to provide, maintain, and improve our services, including to process transactions, send you technical notices, and respond to your comments and questions. We also use this data to enhance security and prevent fraud.
          </p>

          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mt-6 mb-3">3. Data Security</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction. We use industry-standard encryption to protect your data during transmission and storage.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mt-6 mb-3">4. Cookies</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
             We use cookies and similar tracking technologies to track the activity on our Service and store certain information. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;