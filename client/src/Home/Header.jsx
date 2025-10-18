import React from 'react';
import { Shield, ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = ['Home', 'Features', 'About Us'];
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <header className="bg-gradient-to-r from-blue-100 to-blue-300 border-b border-blue-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        
        {/* Logo / Back */}
        <div
          className="flex items-center space-x-2 text-blue-800 font-bold text-xl cursor-pointer"
          onClick={() => isAuthPage && navigate('/')}
        >
          {isAuthPage && <ArrowLeft className="w-6 h-6 text-blue-700" />}
          <Shield className="w-6 h-6 text-blue-600" />
          <span>FRAUDGUARD</span>
        </div>

        {/* Navigation */}
        {!isAuthPage && (
          <nav className="hidden lg:flex space-x-6">
            {navItems.map((item, index) => (
              <button
                key={index}
                onClick={() => navigate(`/${item.toLowerCase().replace(/\s/g, '-')}`)}
                className="text-blue-800 hover:text-white transition duration-200 font-medium"
              >
                {item}
              </button>
            ))}
          </nav>
        )}

        {/* Auth buttons */}
        {!isAuthPage && (
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/login')}
              className="text-blue-800 font-medium py-2 px-4 rounded-md border border-blue-300 hover:border-white transition duration-200"
            >
              Log In
            </button>
            <button
              onClick={() => navigate('/register')}
              className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-200"
            >
              Sign Up
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
