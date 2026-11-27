import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import LoginForm from './components/LoginForm';
import View from './components/View';
import NotFound from './components/NotFound';
import './App.css';

// Фирменная палитра Remzona.by
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#009944', // Фирменный зелёный Remzona (кнопки, акценты, фокусы полей)
      dark: '#007a36',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#212529', // Тёмно-графитовый / угольный (как шапка и футер сайта)
      contrastText: '#ffffff',
    },
    background: {
      default: '#f5f6f8', // Светло-серый фон страницы
      paper: '#ffffff',   // Чисто белые карточки и формы
    },
    text: {
      primary: '#212529',
      secondary: '#6c757d',
    },
  },
  shape: {
    borderRadius: 6, // Аккуратное скругление кнопок и карточек как на Remzona.by
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#212529', // Тёмная шапка как на Remzona.by
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none', // Текст на кнопках без принудительного КАПСА
          fontWeight: 600,
        },
      },
    },
  },
});

const App = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <div className="app">
      <Header />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/view" element={<ProtectedRoute><View /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  </ThemeProvider>
);

export default App;
