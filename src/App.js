import InstagramGrid from './InstagramGrid';
import React, { useState, useEffect } from 'react';

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const savedDarkMode = localStorage.getItem('instagram-grid-darkmode');
    return savedDarkMode === 'true';
  });

  useEffect(() => {
    const handleStorageChange = () => {
      const savedDarkMode = localStorage.getItem('instagram-grid-darkmode');
      setDarkMode(savedDarkMode === 'true');
    };
    
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(handleStorageChange, 100);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className={`App min-h-screen ${darkMode ? 'bg-black' : 'bg-gray-50'}`}>
      <InstagramGrid />
    </div>
  );
}

export default App;