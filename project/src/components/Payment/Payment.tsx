import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import { CreditCard, Shield, CheckCircle, ArrowLeft, AlertCircle } from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const Payment: React.FC = () => {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    // Check if Razorpay is already loaded
    if (window.Razorpay) {
      setRazorpayLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () => {
      setError('Failed to load payment service. Please refresh the page.');
      setRazorpayLoaded(false);
    };
    document.body.appendChild(script);

    return () => {
      // Only remove if we added it
      if (script.parentNode) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const getPrice = () => {
    return user?.role === 'entrepreneur' ? 2360 : 11800;
  };

  const getPlan = () => {
    return user?.role === 'entrepreneur' ? 'Entrepreneur Plan' : 'Investor Plan';
  };

  const getPeriod = () => {
    return user?.role === 'entrepreneur' ? 'per year' : 'one-time payment';
  };

  const handlePayment = async () => {
    if (!isAuthenticated || !token) {
      setError('Please log in to make a payment');
      return;
    }

    if (!razorpayLoaded) {
      setError('Payment service is still loading. Please wait.');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      // Step 1: Create order on backend
      const response = await axios.post(
        'https://rdidealbridge.com/api/create-order',
        {
          amount: getPrice() * 100, // Convert to paise
          currency: 'INR'
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const { orderId, amount, currency, key } = response.data;

      // Step 2: Initialize Razorpay checkout
      const options = {
        key: key,
        amount: amount,
        currency: currency,
        name: 'R&D Ideal Bridge',
        description: `${getPlan()} Subscription`,
        order_id: orderId,
        handler: async function (response: any) {
          try {
            // Step 3: Verify payment on backend
            const verifyResponse = await axios.post(
              'https://rdidealbridge.com/api/verify-payment',
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                userId: user?._id, // Add user ID
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );

            if (verifyResponse.data.success) {
              // Redirect to appropriate dashboard
              navigate(user?.role === 'entrepreneur' ? '/entrepreneur-dashboard' : '/investor-dashboard');
            } else {
              setError('Payment verification failed. Please contact support.');
            }
          } catch (err: any) {
            setError('Payment verification failed. Please contact support.');
            console.error('Payment verification error:', err);
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || '9999999999',
        },
        theme: {
          color: '#1e40af',
        },
        modal: {
          ondismiss: function() {
            setProcessing(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response: any) {
        setError(`Payment failed: ${response.error.description}`);
        setProcessing(false);
        console.error('Payment failed:', response.error);
      });

      rzp.open();
      
    } catch (err: any) {
      setError('Failed to initiate payment. Please try again.');
      console.error('Payment initiation error:', err);
      setProcessing(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">Please log in to access payment page</p>
          <Link to="/login" className="text-blue-600 hover:text-blue-700">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/register" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Payment</h1>
          <p className="text-gray-600">Secure payment powered by Razorpay</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center space-x-2 mb-6">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Information */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Payment Information</h2>

              {/* Razorpay Notice */}
              <div className="p-4 bg-blue-50 rounded-lg mb-6">
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-blue-900">Secure Payment</p>
                    <p className="text-sm text-blue-700">
                      Your payment is processed securely via Razorpay. We never store your card details.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <CreditCard className="w-5 h-5 text-gray-600 mr-3" />
                  <span className="text-gray-900">Credit/Debit Card</span>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-5 h-5 bg-orange-500 rounded text-white text-xs flex items-center justify-center mr-3">
                    U
                  </div>
                  <span className="text-gray-900">UPI</span>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-5 h-5 bg-green-500 rounded text-white text-xs flex items-center justify-center mr-3">
                    N
                  </div>
                  <span className="text-gray-900">Net Banking</span>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Plan:</span>
                  <span className="font-medium text-gray-900">{getPlan()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">User:</span>
                  <span className="font-medium text-gray-900">{user.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium text-gray-900">{user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Billing:</span>
                  <span className="font-medium text-gray-900">{getPeriod()}</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between text-lg">
                  <span className="font-semibold text-gray-900">Total:</span>
                  <span className="font-bold text-gray-900">₹{getPrice().toLocaleString()}</span>
                </div>
              </div>
              
              {!razorpayLoaded && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800 text-sm">Payment service is loading. Please wait...</p>
                </div>
              )}
              
              <button
                onClick={handlePayment}
                disabled={processing || !razorpayLoaded}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-6 flex items-center justify-center"
              >
                {processing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing...
                  </>
                ) : !razorpayLoaded ? (
                  'Loading Payment...'
                ) : (
                  <>
                    <Shield className="w-5 h-5 mr-2" />
                    Pay Now
                  </>
                )}
              </button>
              
              <div className="mt-4 text-center">
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Secure SSL encrypted payment</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;