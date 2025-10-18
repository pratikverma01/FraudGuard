import React from 'react';
import { Search, Users, CheckSquare, Lock } from 'lucide-react';

const mainFeatures = [
    { 
        icon: Search, 
        title: "Interactive Dashboard", 
        description: "Visualize all your financial data in real-time with interactive charts, filters, and insights to make informed decisions instantly." 
    },
    { 
        icon: Users, 
        title: "Generative Analytics", 
        description: "Leverage AI-powered predictions and trend analysis to anticipate financial risks and opportunities for your business." 
    },
    { 
        icon: CheckSquare, 
        title: "Fraud Detection", 
        description: "Automatically detect anomalies and suspicious transactions using advanced AI models, keeping your assets secure." 
    },
    { 
        icon: Lock, 
        title: "Enhanced Security", 
        description: "Protect sensitive data with robust encryption and monitoring tools to ensure your platform remains secure." 
    },
];

const FeaturesSection = () => {
    return (
        <section className="bg-gradient-to-r from-blue-100 to-blue-300 pt-16 pb-12 text-blue-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">
                    Powerful Features Designed to Safeguard Your Business
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {mainFeatures.map((feature, index) => (
                        <div key={index} className="bg-white p-6 rounded-lg shadow-xl border border-blue-200 hover:scale-105 transition-transform duration-300">
                            <feature.icon className="w-10 h-10 text-blue-500 mb-4" />
                            <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                            <p className="text-blue-900 text-sm">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FeaturesSection;