import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { partsAPI } from '../../services/api';

export const loadParts = createAsyncThunk('parts/loadParts', async (_, { rejectWithValue }) => {
  try {
    return await partsAPI.fetchParts();
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const createPart = createAsyncThunk('parts/createPart', async (partData, { rejectWithValue }) => {
  try {
    return await partsAPI.addPart(partData);
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const updatePart = createAsyncThunk(
  'parts/updatePart',
  async ({ id, price, quantity }, { rejectWithValue }) => {
    try {
      return await partsAPI.updatePart(id, { price, quantity });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removePart = createAsyncThunk('parts/removePart', async (id, { rejectWithValue }) => {
  try {
    await partsAPI.deletePart(id);
    return id;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const partsSlice = createSlice({
  name: 'parts',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadParts.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadParts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadParts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createPart.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updatePart.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(removePart.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      });
  },
});

export default partsSlice.reducer;
