import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  CircularProgress,
  Box,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { loadParts, removePart, updatePart } from '../store/slices/partsSlice';
import AddCardForm from './AddCardForm';

const editSchema = yup.object().shape({
  price: yup
    .number()
    .typeError('Введите корректную цену')
    .required('Укажите стоимость')
    .positive('Стоимость должна быть больше 0'),
  quantity: yup
    .number()
    .typeError('Введите количество')
    .required('Укажите количество')
    .integer('Количество должно быть целым числом')
    .min(0, 'Количество не может быть отрицательным'),
});

const View = () => {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.parts);

  const [deleteId, setDeleteId] = useState(null);
  const [editingPart, setEditingPart] = useState(null);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [prevQuantities, setPrevQuantities] = useState({});

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(editSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    dispatch(loadParts());
  }, [dispatch]);

  const handleToggleAvailability = (part) => {
    const isCurrentlyInStock = Number(part.quantity) > 0;

    if (isCurrentlyInStock) {
      setPrevQuantities((prev) => ({ ...prev, [part.id]: part.quantity }));
      dispatch(
        updatePart({
          id: part.id,
          price: Number(part.price),
          quantity: 0,
        })
      );
    } else {
      const restoredQty = prevQuantities[part.id] || 1;
      dispatch(
        updatePart({
          id: part.id,
          price: Number(part.price),
          quantity: restoredQty,
        })
      );
    }
  };

  const handleOpenEdit = (part) => {
    setEditingPart(part);
    reset({
      price: part.price,
      quantity: part.quantity,
    });
  };

  const onEditSubmit = (data) => {
    if (editingPart) {
      dispatch(
        updatePart({
          id: editingPart.id,
          price: Number(data.price),
          quantity: Number(data.quantity),
        })
      );
      setEditingPart(null);
    }
  };

  const handleConfirmDelete = () => {
    if (deleteId) {
      dispatch(removePart(deleteId));
      setDeleteId(null);
    }
  };

  const filteredItems = onlyInStock
    ? items.filter((part) => Number(part.quantity) > 0)
    : items;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 2,
              mb: 3,
            }}
          >
            <Typography variant="h4" component="h2">
              Каталог автозапчастей
            </Typography>

            <FormControlLabel
              control={
                <Switch
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  color="primary"
                />
              }
              label="Только в наличии"
            />
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}>
              <CircularProgress />
            </Box>
          ) : filteredItems.length === 0 ? (
            <Typography color="text.secondary">
              {onlyInStock
                ? 'На складе сейчас нет доступных деталей.'
                : 'Каталог пуст. Добавьте первую запчасть.'}
            </Typography>
          ) : (
            <Grid container spacing={2}>
              {filteredItems.map((part) => {
                const isInStock = Number(part.quantity) > 0;

                return (
                  <Grid item xs={12} sm={6} key={part.id}>
                    <Card
                      elevation={2}
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        opacity: isInStock ? 1 : 0.7,
                        borderLeft: isInStock ? '4px solid #009944' : '4px solid #d32f2f',
                      }}
                    >
                      <CardContent>
                        <Typography variant="h6" component="h3" gutterBottom>
                          {part.name}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                          Артикул: <strong>{part.article}</strong>
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                          <Chip
                            label={`$${part.price}`}
                            color="primary"
                            variant="outlined"
                            size="small"
                          />
                          <Chip
                            label={isInStock ? `В наличии: ${part.quantity} шт.` : 'Нет в наличии'}
                            color={isInStock ? 'success' : 'error'}
                            size="small"
                          />
                        </Box>
                      </CardContent>

                      <CardActions sx={{ px: 2, pb: 2, flexDirection: 'column', gap: 1 }}>
                        <Button
                          size="small"
                          color={isInStock ? 'warning' : 'success'}
                          variant="outlined"
                          fullWidth
                          onClick={() => handleToggleAvailability(part)}
                        >
                          {isInStock ? 'Убрать из наличия' : 'Вернуть в наличие'}
                        </Button>

                        <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                          <Button
                            size="small"
                            color="primary"
                            variant="contained"
                            fullWidth
                            onClick={() => handleOpenEdit(part)}
                          >
                            Изменить
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            variant="outlined"
                            fullWidth
                            onClick={() => setDeleteId(part.id)}
                          >
                            Удалить
                          </Button>
                        </Box>
                      </CardActions>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <AddCardForm />
        </Grid>
      </Grid>

      <Dialog
        open={Boolean(editingPart)}
        onClose={() => setEditingPart(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Редактировать: {editingPart?.name}</DialogTitle>
        <Box component="form" onSubmit={handleSubmit(onEditSubmit)} noValidate>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Артикул: <strong>{editingPart?.article}</strong>
            </Typography>

            <TextField
              label="Стоимость ($)"
              type="number"
              fullWidth
              margin="normal"
              inputProps={{ step: '0.01', min: 0.01 }}
              {...register('price')}
              error={Boolean(errors.price)}
              helperText={errors.price?.message}
            />

            <TextField
              label="Количество на складе (шт.)"
              type="number"
              fullWidth
              margin="normal"
              inputProps={{ min: 0 }}
              {...register('quantity')}
              error={Boolean(errors.quantity)}
              helperText={errors.quantity?.message}
            />
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setEditingPart(null)}>Отмена</Button>
            <Button type="submit" variant="contained" color="primary">
              Сохранить
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)}>
        <DialogTitle>Подтверждение удаления</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Вы действительно хотите удалить эту запчасть из каталога?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Отмена</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default View;
