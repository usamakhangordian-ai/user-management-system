import React from 'react'
import BookingForm from './BookingForm'; // Import the BookingForm component

const Hero = () => {
  return (
    <div className="relative h-screen w-full bg-cover">
      {/* Background image with opacity */}
      <div className="absolute inset-0 bg-[url(/bg.jpg)] bg-cover opacity-50 z-0"></div>

      {/* Title (content) positioned on top */}
      <div className="absolute inset-0 flex justify-center items-center z-10 text-center">
        <p className="text-white text-4xl font-bold">Book a Car</p>
      </div>

      {/* BookingForm placed inside the background */}
      <div className="absolute inset-x-0 z-10 flex  justify-center px-4">
        <div className="w-full md:w-1/2"> {/* This makes the form take 50% width on medium screens and full width on smaller screens */}
          <BookingForm />
        </div>
      </div>
    </div>
  )
}

export default Hero;
