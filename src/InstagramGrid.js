import React, { useState, useRef, useEffect } from 'react';
import { Plus, X, Trash2, Moon, Sun, Shell } from 'lucide-react';

const InstagramGrid = () => {
  // Load photos from localStorage or default to 9 empty slots
  const [photos, setPhotos] = useState(() => {
    const savedPhotos = localStorage.getItem('instagram-grid-photos');
    return savedPhotos ? JSON.parse(savedPhotos) : Array(9).fill(null);
  });
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    const savedDarkMode = localStorage.getItem('instagram-grid-darkmode');
    return savedDarkMode === 'true';
  });
  const fileInputRef = useRef(null);

  // Save photos to localStorage with error handling
  useEffect(() => {
    try {
      localStorage.setItem('instagram-grid-photos', JSON.stringify(photos));
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.warn('Storage quota exceeded. Clearing old data and trying again...');
        // Clear existing data and try to save current photos
        localStorage.removeItem('instagram-grid-photos');
        try {
          localStorage.setItem('instagram-grid-photos', JSON.stringify(photos));
        } catch (secondError) {
          console.error('Still unable to save after clearing. Photos won\'t persist on refresh.');
        }
      }
    }
  }, [photos]);

  // Save dark mode preference to localStorage
  useEffect(() => {
    localStorage.setItem('instagram-grid-darkmode', darkMode);
  }, [darkMode]);

  // Compress image to reduce storage size
  const compressImage = (file, maxWidth = 800, quality = 0.8) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions maintaining aspect ratio
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      
      img.src = URL.createObjectURL(file);
    });
  };

  const handleFileUpload = async (file, index) => {
    if (file && file.type.startsWith('image/')) {
      try {
        // Compress the image before storing
        const compressedUrl = await compressImage(file);
        const newPhotos = [...photos];
        newPhotos[index] = {
          id: Date.now() + Math.random(),
          url: compressedUrl,
          name: file.name
        };
        setPhotos(newPhotos);
      } catch (error) {
        console.error('Error compressing image:', error);
        // Fallback to original method if compression fails
        const reader = new FileReader();
        reader.onload = (e) => {
          const newPhotos = [...photos];
          newPhotos[index] = {
            id: Date.now() + Math.random(),
            url: e.target.result,
            name: file.name
          };
          setPhotos(newPhotos);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleDrop = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverIndex(null);

    if (draggedIndex !== null) {
      // Rearranging existing photos
      const newPhotos = [...photos];
      const draggedPhoto = newPhotos[draggedIndex];
      newPhotos[draggedIndex] = newPhotos[index];
      newPhotos[index] = draggedPhoto;
      setPhotos(newPhotos);
      setDraggedIndex(null);
    } else {
      // Dropping new files
      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        handleFileUpload(files[0], index);
      }
    }
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOverIndex(null);
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const removePhoto = (index) => {
    const newPhotos = [...photos];
    newPhotos[index] = null;
    setPhotos(newPhotos);
  };

  const removeSlot = (index) => {
    const newPhotos = [...photos];
    newPhotos.splice(index, 1);
    setPhotos(newPhotos);
  };

  const addMoreSlots = () => {
    setPhotos([null, ...photos]);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const triggerFileInput = (index) => {
    fileInputRef.current?.click();
    fileInputRef.current.onchange = (e) => {
      if (e.target.files[0]) {
        handleFileUpload(e.target.files[0], index);
      }
    };
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <div className="flex justify-end mb-4">
          <button
            onClick={toggleDarkMode}
            className={`p-2 rounded-lg transition-all ${
              darkMode 
                ? 'bg-zinc-800 hover:bg-zinc-700 text-gray-200' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
        <div className="flex justify-center mb-4">
          <Shell className={`h-12 w-12 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`} />
        </div>
        <h1 className={`text-2xl font-medium mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>a no bs instagram feed planner</h1>
        <small className={`mb-16 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Drag photos between slots to rearrange • Drop new images to replace • Click + to add more rows</small>
      </div>
      <div className="mb-8 flex justify-center">
        <button
          onClick={addMoreSlots}
          className={`flex items-center gap-2 px-2 py-2 rounded-lg text-sm font-medium transition-all border ${
            darkMode 
              ? 'bg-gray-900 hover:bg-gray-800 text-gray-200 border-gray-900' 
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-200'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>add another slot</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-0">
        {photos.map((photo, index) => (
          <div
            key={index}
            style={{ aspectRatio: '4/5' }}
            className={`relative w-full rounded-none overflow-hidden border transition-all duration-200 ${
              dragOverIndex === index
                ? darkMode 
                  ? 'border-gray-500 bg-zinc-800 scale-105' 
                  : 'border-gray-400 bg-gray-100 scale-105'
                : draggedIndex === index
                ? darkMode 
                  ? 'border-zinc-500 opacity-50' 
                  : 'border-gray-400 opacity-50'
                : darkMode 
                  ? 'border-gray-800 hover:border-zinc-600' 
                  : 'border-gray-200 hover:border-gray-300'
            } ${
              photo
                ? darkMode 
                  ? 'bg-gray-900 shadow-sm hover:shadow-md cursor-move group' 
                  : 'bg-white shadow-sm hover:shadow-md cursor-move group'
                : darkMode 
                  ? 'bg-stone-900 hover:bg-stone-800 border-dashed cursor-pointer group' 
                  : 'bg-gray-50 hover:bg-gray-100 border-dashed cursor-pointer group'
            }`}
            draggable={photo !== null}
            onDrop={(e) => handleDrop(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnd={handleDragEnd}
            onClick={() => !photo && triggerFileInput(index)}
          >
            {/* Remove slot button (appears on all slots) */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeSlot(index);
              }}
              className="absolute top-2 left-2 bg-red-600 bg-opacity-70 hover:bg-opacity-90 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg z-10"
              title="Remove slot"
            >
              <Trash2 className="w-3 h-3" />
            </button>
            
            {photo ? (
              <>
                <img
                  src={photo.url}
                  alt={photo.name}
                  className="absolute inset-0 w-full h-full object-cover"
                  draggable={false}
                />
                {/* Clear photo button (only on photos) */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removePhoto(index);
                  }}
                  className="absolute top-2 right-2 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg z-10"
                  title="Clear photo"
                >
                  <X className="w-3 h-3" />
                </button>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200" />
              </>
            ) : (
              <div className={`flex flex-col items-center justify-center h-full ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                <Plus className="w-4 h-4 mb-2" />
                <span className="text-xs">Drop photo here</span>
                <span className="text-xs mt-1">or click to browse</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
      />

      <div className={`mt-8 text-center text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
        <p>Drag photos between slots to rearrange • Drop new images to replace • Click + to add more rows</p>
      </div>
    </div>
  );
};

export default InstagramGrid;