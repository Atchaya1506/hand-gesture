import React from 'react';

export default function InstructionsModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm p-4 transition-opacity duration-300">
      <div className="bg-[#1a1a24] text-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full border border-gray-700 transform transition-all duration-500 scale-100">
        <h2 className="text-3xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          How to Use Air Doodle ✍️
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-800 p-4 rounded-xl flex items-center gap-4 border border-gray-700 shadow-inner">
            <div className="text-4xl">☝️</div>
            <div>
              <h3 className="font-semibold text-lg text-blue-300">Draw</h3>
              <p className="text-sm text-gray-400">Point your index finger up to draw on the canvas.</p>
            </div>
          </div>
          
          <div className="bg-gray-800 p-4 rounded-xl flex items-center gap-4 border border-gray-700 shadow-inner">
            <div className="text-4xl">👌</div>
            <div>
              <h3 className="font-semibold text-lg text-green-300">Drag & Move</h3>
              <p className="text-sm text-gray-400">Pinch thumb and index together to move your drawing.</p>
            </div>
          </div>
          
          <div className="bg-gray-800 p-4 rounded-xl flex items-center gap-4 border border-gray-700 shadow-inner">
            <div className="text-4xl">🖐️</div>
            <div>
              <h3 className="font-semibold text-lg text-red-300">Erase</h3>
              <p className="text-sm text-gray-400">Open your palm fully (all fingers up) to erase.</p>
            </div>
          </div>
          
          <div className="bg-gray-800 p-4 rounded-xl flex items-center gap-4 border border-gray-700 shadow-inner">
            <div className="text-4xl">👋</div>
            <div>
              <h3 className="font-semibold text-lg text-purple-300">Clear Canvas</h3>
              <p className="text-sm text-gray-400">Swipe your open palm sideways to clear the screen.</p>
            </div>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3 px-4 rounded-xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg"
        >
          Got it! Let's Draw 🚀
        </button>
      </div>
    </div>
  );
}
