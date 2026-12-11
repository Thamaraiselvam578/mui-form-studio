import { createSlice } from "@reduxjs/toolkit";
import { generateRandId } from "../../utils/utils";

const STORAGE_KEY = "mui9_form_builder_elements_v1";
const MAX_HISTORY = 40;

const loadElements = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const persistElements = (items) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
        // Ignore storage quota errors
    }
};

const pushHistory = (state, nextItems) => {
    const nextPast = [...state.past, state.items].slice(-MAX_HISTORY);
    persistElements(nextItems);
    return {
        items: nextItems,
        past: nextPast,
        future: [],
    };
};

const initialState = {
    items: loadElements(),
    past: [],
    future: [],
};

const elementsSlice = createSlice({
    name: "element",
    initialState,
    reducers: {
        addElement: (state, action) => {
            const newItem = {
                ...action.payload,
                id: action.payload.id || generateRandId(8),
            };
            return pushHistory(state, [...state.items, newItem]);
        },
        insertElement: (state, action) => {
            const { element, index } = action.payload;
            const newItem = {
                ...element,
                id: element.id || generateRandId(8),
            };
            const nextItems = [...state.items];
            const safeIndex = Math.max(0, Math.min(Number(index ?? nextItems.length), nextItems.length));
            nextItems.splice(safeIndex, 0, newItem);
            return pushHistory(state, nextItems);
        },
        removeElement: (state, action) => {
            const nextItems = state.items.filter((el) => el.id !== action.payload);
            return pushHistory(state, nextItems);
        },
        duplicateElement: (state, action) => {
            const index = state.items.findIndex((el) => el.id === action.payload);
            if (index === -1) return state;
            const source = state.items[index];
            const copy = {
                ...JSON.parse(JSON.stringify(source)),
                id: generateRandId(8),
                props: {
                    ...source.props,
                    name: `${source.props?.name || "field"}_copy_${generateRandId(2).toLowerCase()}`,
                },
            };
            const nextItems = [...state.items];
            nextItems.splice(index + 1, 0, copy);
            return pushHistory(state, nextItems);
        },
        moveElement: (state, action) => {
            const { id, direction } = action.payload;
            const index = state.items.findIndex((el) => el.id === id);
            if (index === -1) return state;
            const targetIndex = direction === "up" ? index - 1 : index + 1;
            if (targetIndex < 0 || targetIndex >= state.items.length) return state;
            const nextItems = [...state.items];
            const [moved] = nextItems.splice(index, 1);
            nextItems.splice(targetIndex, 0, moved);
            return pushHistory(state, nextItems);
        },
        updateElement: (state, action) => {
            const { id, values, skipHistory = false } = action.payload;
            const nextItems = state.items.map((el) => (el.id === id ? { ...values } : el));
            if (skipHistory) {
                persistElements(nextItems);
                return {
                    ...state,
                    items: nextItems,
                };
            }
            return pushHistory(state, nextItems);
        },
        orderElements: (state, action) => {
            const nextItems = [...action.payload];
            return pushHistory(state, nextItems);
        },
        setElements: (state, action) => {
            const nextItems = [...action.payload];
            return pushHistory(state, nextItems);
        },
        clearElements: (state) => {
            if (state.items.length === 0) return state;
            return pushHistory(state, []);
        },
        undo: (state) => {
            if (state.past.length === 0) return state;
            const previous = state.past[state.past.length - 1];
            const nextPast = state.past.slice(0, -1);
            persistElements(previous);
            return {
                items: previous,
                past: nextPast,
                future: [state.items, ...state.future].slice(0, MAX_HISTORY),
            };
        },
        redo: (state) => {
            if (state.future.length === 0) return state;
            const next = state.future[0];
            const nextFuture = state.future.slice(1);
            persistElements(next);
            return {
                items: next,
                past: [...state.past, state.items].slice(-MAX_HISTORY),
                future: nextFuture,
            };
        },
    },
});

export const elementActions = elementsSlice.actions;

export default elementsSlice;
