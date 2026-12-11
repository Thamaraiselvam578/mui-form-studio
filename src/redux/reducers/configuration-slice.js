import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "mui9_form_builder_config_v1";

const defaultConfig = {
    grid: true,
    formik: true,
    spacing: 2,
    background: true,
    small_size: true,
    field_variant: 1,
    grid_item_size: 6,
    form_title: "",
    form_subtitle: "",
    max_width: "md",
};

const loadConfig = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultConfig;
        return { ...defaultConfig, ...JSON.parse(raw) };
    } catch {
        return defaultConfig;
    }
};

const persistConfig = (state) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Ignore storage quota errors
    }
};

const configurationSlice = createSlice({
    name: "configuration",
    initialState: loadConfig(),
    reducers: {
        setConfig: (state, action) => {
            const next = { ...state, ...action.payload };
            persistConfig(next);
            return next;
        },
        resetConfig: () => {
            persistConfig(defaultConfig);
            return defaultConfig;
        },
    },
});

export const configActions = configurationSlice.actions;

export default configurationSlice;
