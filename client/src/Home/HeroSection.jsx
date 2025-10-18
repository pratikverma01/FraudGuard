import React from 'react';
import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
    const navigate = useNavigate();

    return (
        <section className="bg-gradient-to-r from-blue-100 to-blue-300 text-blue-900 pt-16 pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative">
                    <div 
                        className="absolute inset-0 opacity-20 bg-no-repeat bg-center bg-contain"
                        style={{ backgroundImage: "url('/placeholder-map.png')" }} 
                    ></div>

                    <div className="relative max-w-4xl mx-auto text-center z-10">
                        <h1 className="text-5xl md:text-6xl font-extrabold mb-4 leading-tight text-center">
                            FRAUDGUARD 
                            <div className='text-2xl md:text-3xl font-bold mb-4 text-center'>
                                <span className="text-blue-800 text-3xl">Your Shield</span> <br/>Against Financial Crime
                            </div>
                        </h1>
                        <p className="text-xl text-blue-900 mb-8">
                            Leverage AI-powered insights against financial nefarious activities.
                        </p>

                        <button 
                            onClick={() => navigate("/signup")}
                            className="bg-gradient-to-r from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white font-bold py-3 px-10 rounded-lg text-lg transition duration-300 transform hover:scale-105 shadow-xl"
                        >
                            Get Started for Free
                        </button>

                        <p className="mt-4 text-sm text-blue-900">
                            Trusted by over 1,000 businesses worldwide
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;