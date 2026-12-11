import { configureStore } from '@reduxjs/toolkit'
import configurationSlice from './reducers/configuration-slice'
import elementsSlice from './reducers/elements-slice'

const store = configureStore({
    reducer: {
        configuration: configurationSlice.reducer,
        elements: elementsSlice.reducer
    }
})

export default store