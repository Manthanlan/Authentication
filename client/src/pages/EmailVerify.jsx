import React from 'react'
import { assets } from '../assets/assets.js'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { AppContext } from '../context/AppContext'
import { toast } from 'react-toastify'
import { useContext } from 'react'
import { useEffect } from 'react'


const EmailVerify = () => {

  axios.defaults.withCredentials = true; //to send cookies with this request
  const {backendUrl, isLoggedin, userData, getUserData} = useContext(AppContext);  

  const navigate = useNavigate();

  const inputRefs = React.useRef([]); // to store references to the input fields -- OTP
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
  };


  const onSubmitHandler = async (e) => {
    try{
      e.preventDefault();
      const otpArray = inputRefs.current.map(input => input.value); // Get the values from the input fields
      const otp = otpArray.join(''); // Combine the values to form the OTP

      const {data} = await axios.post(backendUrl + '/api/auth/verify-account', {otp}) // Send the OTP to the backend for verification

      if(data.success){
        toast.success(data.message);
        getUserData(); // Fetch the user data after successful verification
        navigate('/'); // Navigate to the home page after successful verification
      }
      else{
        toast.error(data.message);
      }

    }catch(error){
      toast.error(error.message);
    }
  }

  useEffect(() => {
    isLoggedin && userData && userData.isAcountVerified && navigate('/'); // If the user is already logged in and verified, navigate to the home page
  }, [isLoggedin, navigate]);

  return (
    <div className='flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 to bg-purple-400'>
      <img onClick={()=>navigate('/')} src={assets.logo} alt="" className='absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer'/>
      <form className='bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm' onSubmit={onSubmitHandler}>
        <h1 className='text-white text-2xl font-semibold text-center mb-4'>Email Verify OTP</h1>
        <p className='text-center mb-6 text-indigo-300'>Enter the 6-digit code sent to your email id.</p>
        <div className='flex justify-between mb-8' onPaste={handlePaste}>
          {Array(6).fill(0).map((_,index) => (
            <input type='text' maxLength={1} key={index} required className='w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md ' ref={(el) => inputRefs.current[index] = el} onInput={(e) => handleInput(e,index)} 
            onKeyDown={(e) => handleKeyDown(e,index)}
          />  
          ))}
        </div>
        <button className='w-full bg-gradient-to-br from-blue-500 to-purple-500 text-white py-2 rounded-md hover:from-blue-600 hover:to-purple-600 transition-colors'>Verify Email</button>
      </form>
    </div>
  )
}

export default EmailVerify
