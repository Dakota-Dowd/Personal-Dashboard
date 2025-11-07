// storage.js - localStorage utility wrapper

const LS = {
  get(key, fallback) { 
    try { 
      const v = localStorage.getItem(key); 
      return v ? JSON.parse(v) : fallback; 
    } catch(e) { 
      return fallback;
    } 
  },
  set(key, val) { 
    try { 
      localStorage.setItem(key, JSON.stringify(val));
    } catch(e) {
      console.error('localStorage.setItem failed:', e);
    }
  }
};

// Flag to prevent auto-save during programmatic clearing
let isClearing = false;
