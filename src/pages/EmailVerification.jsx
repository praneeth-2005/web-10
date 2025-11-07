import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { emailVerified } from '../features/auth/authSlice';
import { motion } from 'framer-motion';

function EmailVerification() {
  const [verificationStatus, setVerificationStatus] = useState('verifying');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    // Simulate email verification
    const verifyEmail = async () => {
      try {
        // In production, make an API call to verify the token
        await new Promise(resolve => setTimeout(resolve, 2000));
        dispatch(emailVerified());
        setVerificationStatus('success');
        setTimeout(() => {
          navigate('/dashboard');
        }, 3000);
      } catch (error) {
        setVerificationStatus('error');
      }
    };

    verifyEmail();
  }, [dispatch, navigate]);

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card shadow-lg"
          >
            <div className="card-body text-center p-5">
              {verificationStatus === 'verifying' && (
                <>
                  <div className="verification-animation mb-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                  <h3>Verifying Your Email</h3>
                  <p className="text-muted">Please wait while we verify your email address...</p>
                </>
              )}

              {verificationStatus === 'success' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                >
                  <div className="verification-success mb-4">
                    <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '4rem' }}></i>
                  </div>
                  <h3 className="text-success">Email Verified!</h3>
                  <p className="text-muted">Your email has been successfully verified. Redirecting to dashboard...</p>
                </motion.div>
              )}

              {verificationStatus === 'error' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                >
                  <div className="verification-error mb-4">
                    <i className="bi bi-x-circle-fill text-danger" style={{ fontSize: '4rem' }}></i>
                  </div>
                  <h3 className="text-danger">Verification Failed</h3>
                  <p className="text-muted">Sorry, we couldn't verify your email. The link may have expired.</p>
                  <button
                    className="btn btn-primary mt-3"
                    onClick={() => navigate('/login')}
                  >
                    Back to Login
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default EmailVerification;