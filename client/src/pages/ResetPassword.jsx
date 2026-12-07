import React from 'react'
import { assets } from '../assets/assets.js'
import { data, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { AppContext } from '../context/AppContext'
import { toast } from 'react-toastify'
import { useRef, useState, useEffect, useContext } from 'react'


const ResetPassword = () =>{

  const {backendUrl} = useContext(AppContext);
  axios.defaults.withCredentials = true; // to include cookies in requests

  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isEmailSent, setIsEmailSent] = useState('');// To track if the OTP email has been sent
  const [otp, setOtp] = useState(''); // To store the OTP entered by the user
  const [isotpSubmitted, setIsOtpSubmitted] = useState(false); // To track if the OTP has been submitted


  const inputRefs = useRef([]); // to store references to the input fields -- OTP
  const handleInput = (e, index) => {
    const value = e.target.value;
    if (value.length > 0 && index < inputRefs.current.length - 1) { // Move to the next input field if the current one is filled
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !e.target.value && index > 0) { // Move to the previous input field if Backspace is pressed and the current one is empty
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text');
    const pastearray = pasteData.split('').slice(0, 6); // Get the pasted data and limit it to 6 characters
    pastearray.forEach((char, index) => { // Fill the input fields with the pasted characters
      if (index < inputRefs.current.length) {
        inputRefs.current[index].value = char; // Fill the input fields with the pasted characters
      }
    });
    if (pastearray.length > 0 && pastearray.length <= inputRefs.current.length) {
      inputRefs.current[Math.min(pastearray.length, inputRefs.current.length - 1)].focus(); // Move focus to the next field after pasting
    }
  }

  const onSubmitEmail = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(backendUrl+'/api/auth/send-reset-otp', { email });
      data.success ? toast.success(data.message) : toast.error(data.message);
      response.data.success && setIsEmailSent(true); // Set the state to indicate that the email has been sent
    } catch (error) {
      toast.error(error.response?.data?.message || 'An error occurred while sending the reset password email.');
    }
  }

  const onSubmitOtp = async (e) => {
    e.preventDefault();
    const otpArray = inputRefs.current.map(input => input.value)
    const otpValue = otpArray.join(''); // Combine the values from the input fields to get the complete OTP
    setOtp(otpValue); // Store the OTP in the state
    setIsOtpSubmitted(true); // Set the state to indicate that the OTP has been submitted
  }

  const onSubmitNewPassword = async (e) => {
    e.preventDefault();
    try{
      const {data} = await axios.post(backendUrl+'/api/auth/reset-password', { email, otp, newPassword });
      data.success ? toast.success(data.message) : toast.error(data.message);
      data.success && navigate('/login');
    }catch(error){
      toast.error(error.message);
    }
  }

  return (
    <div className='flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 to bg-purple-400'>
      <img onSubmit={() => navigate('/')} src={assets.logo} alt="" className='absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer' />
    {!isEmailSent  &&
      <form onClick={onSubmitEmail} className='bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'>
        <h1 className='text-white text-2xl font-semibold text-center mb-4'>Reset Password</h1>
        <p className='text-center mb-6 text-indigo-300'>Enter Registered Email address.</p>
        <div className='w-full flex items-center gap-3 bg-[#333A5C] mb-4 px-5 py-2.5 rounded-full'>
          <img src={assets.mail_icon} alt="Email" className='w-3 h-3' />
          <input type="email" placeholder='Email' className='bg-transparent outline-none text-white' value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <button className='w-full bg-gradient-to-br from-blue-500 to-purple-500 text-white py-2 rounded-full hover:from-blue-600 hover:to-purple-600 transition-colors'>Submit</button>
      </form>
    }

      {/* OTP Input form */}
    {!isotpSubmitted && isEmailSent &&
      <form onSubmit={onSubmitOtp} className='bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'>
        <h1 className='text-white text-2xl font-semibold text-center mb-4'>Reset password OTP</h1>
        <p className='text-center mb-6 text-indigo-300'>Enter the 6-digit code sent to your email id.</p>
        <div className='flex justify-between mb-8' onPaste={handlePaste}>
          {Array(6).fill(0).map((_, index) => (
            <input type='text' maxLength={1} key={index} required className='w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md ' ref={(el) => inputRefs.current[index] = el} onInput={(e) => handleInput(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            />
          ))}
        </div>
        <button className='w-full bg-gradient-to-br from-blue-500 to-purple-500 text-white py-2.5 rounded-full hover:from-blue-600 hover:to-purple-600 transition-colors'>Submit</button>
      </form>
    }
      {/* New password input form */}

    {isotpSubmitted && isEmailSent && 
      <form onSubmit={onSubmitNewPassword} className='bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'>
        <h1 className='text-white text-2xl font-semibold text-center mb-4'>New Password</h1>
        <p className='text-center mb-6 text-indigo-300'>Enter your new password.</p>
        <div className='w-full flex items-center gap-3 bg-[#333A5C] mb-4 px-5 py-2.5 rounded-full'>
          <img src={assets.lock_icon} alt="Email" className='w-3 h-3' />
          <input type="password" placeholder='New Password' className='bg-transparent outline-none text-white' value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        </div>
        <button className='w-full bg-gradient-to-br from-blue-500 to-purple-500 text-white py-2 rounded-full hover:from-blue-600 hover:to-purple-600 transition-colors'>Submit</button>
      </form>
    }
    </div>
  )
}

export default ResetPassword
