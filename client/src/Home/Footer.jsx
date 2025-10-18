import React from 'react';
import { Shield } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-gradient-to-r from-blue-100 to-blue-300 border-t border-blue-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center text-sm text-blue-900">
                <div className="flex items-center space-x-2 font-bold text-lg">
                    <Shield className="w-5 h-5 text-blue-500" />
                    <span>FRAUDGUARD</span>
                </div>

                <div className="space-x-4">
                    <a href="#privacy" className="hover:text-white transition duration-200">Privacy</a>
                    <a href="#terms" className="hover:text-white transition duration-200">Terms</a>
                    <a href="#contact" className="hover:text-white transition duration-200">Contact</a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;