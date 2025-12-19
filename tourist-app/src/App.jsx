import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import SafeNavigation from './pages/SafeNavigation';
import EmergencyLocator from './pages/EmergencyLocator';
import ReportUnsafeZone from './pages/ReportUnsafeZone';
import SoloTravelPage from './pages/SoloTravelPage';
import VolunteerPage from './pages/VolunteerPage';
import GroupSafetyPage from './pages/GroupSafetyPage';
import AIHelpPage from './pages/AIHelpPage';
import Places3DExplorer from './pages/Places3DExplorer';
import PanoramaViewer from './pages/PanoramaViewer';
import BackgroundSlideshow from './components/BackgroundSlideshow';
import ScamDetectorPage from './pages/ScamDetectorPage';
import VerificationPage from './pages/VerificationPage';
import DigitalWitnessPage from './pages/DigitalWitnessPage';
import DigitalIDPage from './pages/DigitalIDPage';

// Create theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#667eea',
    },
    secondary: {
      main: '#764ba2',
    },
    error: {
      main: '#f44336',
    },
    success: {
      main: '#4caf50',
    },
    background: {
      default: 'transparent',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

// Auth wrapper components
const ProtectedRoute = ({ children }) => {
  const isRegistered = !!localStorage.getItem('touristData');
  return isRegistered ? children : <Navigate to="/" />;
};

const PublicRoute = ({ children }) => {
  const isRegistered = !!localStorage.getItem('touristData');
  return isRegistered ? <Navigate to="/home" /> : children;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BackgroundSlideshow />
      <Router>
        <Routes>
          <Route path="/" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/navigation" element={<ProtectedRoute><SafeNavigation /></ProtectedRoute>} />
          <Route path="/emergency" element={<ProtectedRoute><EmergencyLocator /></ProtectedRoute>} />
          <Route path="/report-zone" element={<ProtectedRoute><ReportUnsafeZone /></ProtectedRoute>} />
          <Route path="/solo" element={<ProtectedRoute><SoloTravelPage /></ProtectedRoute>} />
          <Route path="/volunteer" element={<ProtectedRoute><VolunteerPage /></ProtectedRoute>} />
          <Route path="/group-safety" element={<ProtectedRoute><GroupSafetyPage /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><AIHelpPage /></ProtectedRoute>} />
          <Route path="/explore3d" element={<ProtectedRoute><Places3DExplorer /></ProtectedRoute>} />
          <Route path="/360-view" element={<ProtectedRoute><PanoramaViewer /></ProtectedRoute>} />

          {/* NEW FEATURE ROUTES */}
          <Route path="/scam-detector" element={<ProtectedRoute><ScamDetectorPage /></ProtectedRoute>} />
          <Route path="/verify-id" element={<ProtectedRoute><VerificationPage /></ProtectedRoute>} />
          <Route path="/digital-witness" element={<ProtectedRoute><DigitalWitnessPage /></ProtectedRoute>} />
          <Route path="/digital-id" element={<ProtectedRoute><DigitalIDPage /></ProtectedRoute>} />

          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
