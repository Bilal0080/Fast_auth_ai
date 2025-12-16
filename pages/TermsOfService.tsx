import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const TermsOfService: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 sm:p-12">
        <Link to="/signup" className="inline-flex items-center text-sm text-slate-500 dark:text-slate-400 hover:text-fastapi dark:hover:text-fastapi-light mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Sign Up
        </Link>
        
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Terms of Service</h1>
        
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <p className="text-slate-600 dark:text-slate-300 mb-4">
            Last updated: {new Date().toLocaleDateString()}
          </p>
          
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mt-6 mb-3">1. Acceptance of Terms</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            By accessing and using FastAuth AI, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mt-6 mb-3">2. Use License</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            Permission is granted to temporarily download one copy of the materials (information or software) on FastAuth AI's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title.
          </p>

          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mt-6 mb-3">3. Disclaimer</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            The materials on FastAuth AI's website are provided on an 'as is' basis. FastAuth AI makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mt-6 mb-3">4. Limitations</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            In no event shall FastAuth AI or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on FastAuth AI's website.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;