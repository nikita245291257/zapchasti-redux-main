import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  Paper,
  CircularProgress,
} from '@mui/material';
import { loginUser, clearError } from '../store/slices/authSlice';

// Правила валидации полей
const schema = yup.object().shape({
  username: yup
    .string()
    .trim()
    .required('Введите логин')
    .min(3, 'Логин должен содержать минимум 3 символа'),
  password: yup
    .string()
    .required('Введите пароль')
    .min(4, 'Пароль должен содержать минимум 4 символа'),
});

const LoginForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  // Инициализация формы с подключением Yup
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onTouched', // Показывать ошибку сразу после ухода с поля или при отправке
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      navigate('/view');
    }
  }, [user, navigate]);

  // Отправка данных (сработает только если валидация прошла успешно)
  const onSubmit = (data) => {
    dispatch(loginUser(data));
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        px: 2,
      }}
    >
      <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
        <Typography variant="h5" component="h2" align="center" gutterBottom>
          Авторизация
        </Typography>

        {error && (
          <Alert
            severity="error"
            onClose={() => dispatch(clearError())}
            sx={{ mb: 2 }}
          >
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <TextField
            label="Логин"
            fullWidth
            margin="normal"
            autoComplete="username"
            disabled={loading}
            {...register('username')}
            error={Boolean(errors.username)}
            helperText={errors.username?.message}
          />

          <TextField
            label="Пароль"
            type="password"
            fullWidth
            margin="normal"
            autoComplete="current-password"
            disabled={loading}
            {...register('password')}
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            sx={{ mt: 3, height: 48 }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Войти'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default LoginForm;
