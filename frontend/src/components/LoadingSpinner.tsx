import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'small' | 'medium' | 'large';
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  message = 'Loading...', 
  size = 'medium',
  fullScreen = true 
}) => {
  const sizeClasses = {
    small: 'h-8 w-8',
    medium: 'h-16 w-16',
    large: 'h-24 w-24',
  };

  const containerClasses = fullScreen 
    ? 'flex items-center justify-center min-h-[500px]' 
    : 'flex items-center justify-center p-8';

  return (
    <div className={containerClasses}>
      <div className="text-center">
        <div className="relative inline-block">
          {/* Outer ring */}
          <div className={`${sizeClasses[size]} rounded-full border-4 border-blue-200 animate-spin`} 
               style={{ 
                 borderTopColor: '#3B82F6',
                 animation: 'spin 1s linear infinite' 
               }}>
          </div>
          
          {/* Inner pulsing circle */}
          <div className={`absolute inset-0 flex items-center justify-center`}>
            <div className="h-1/2 w-1/2 bg-blue-500 rounded-full animate-pulse"></div>
          </div>
        </div>
        
        {message && (
          <p className="mt-4 text-gray-600 font-medium animate-pulse">{message}</p>
        )}
        
        {/* Loading dots */}
        <div className="flex justify-center space-x-2 mt-4">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;

