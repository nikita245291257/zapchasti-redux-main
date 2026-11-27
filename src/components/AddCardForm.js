import React from 'react';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Paper,
  Typography,
  TextField,
  Button,
  Box,
} from '@mui/material';
import { createPart } from '../store/slices/partsSlice';
import { partsAPI } from '../services/api';

// Правила валидации полей
const schema = yup.object().shape({
  name: yup
    .string()
    .trim()
    .required('Введите название детали')
    .min(2, 'Минимум 2 символа'),
  article: yup
    .string()
    .trim()
    .required('Введите артикул')
    .test(
      'is-unique',
      'Запчасть с таким артикулом уже существует!',
      (value) => {
        if (!value) return true;
        return partsAPI.isArticleUnique(value);
      }
    ),
  price: yup
    .number()
    .typeError('Введите корректную цену')
    .required('Введите цену')
    .positive('Цена должна быть больше 0'),
  quantity: yup
    .number()
    .typeError('Введите количество')
    .required('Введите количество')
    .integer('Количество должно быть целым числом')
    .min(1, 'Минимум 1 шт.'),
});

const AddCardForm = () => {
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onTouched',
  });

  const onSubmit = (data) => {
    dispatch(
      createPart({
        name: data.name,
        article: data.article,
        price: Number(data.price),
        quantity: Number(data.quantity),
      })
    );
    reset(); // Очищает все поля после успешного добавления
  };

  return (
    <Paper elevation={3} sx={{ p: 3, position: 'sticky', top: 24 }}>
      <Typography variant="h6" component="h3" gutterBottom>
        Добавить запчасть
      </Typography>

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label="Название детали"
          fullWidth
          margin="normal"
          size="small"
          {...register('name')}
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
        />

        <TextField
          label="Артикул (например: TR-100)"
          fullWidth
          margin="normal"
          size="small"
          {...register('article')}
          error={Boolean(errors.article)}
          helperText={errors.article?.message}
        />

        <TextField
          label="Цена ($)"
          type="number"
          fullWidth
          margin="normal"
          size="small"
          inputProps={{ step: '0.01', min: 0 }}
          {...register('price')}
          error={Boolean(errors.price)}
          helperText={errors.price?.message}
        />

        <TextField
          label="Количество (шт.)"
          type="number"
          fullWidth
          margin="normal"
          size="small"
          inputProps={{ min: 1 }}
          {...register('quantity')}
          error={Boolean(errors.quantity)}
          helperText={errors.quantity?.message}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          sx={{ mt: 2 }}
        >
          Добавить в базу
        </Button>
      </Box>
    </Paper>
  );
};

export default AddCardForm;
