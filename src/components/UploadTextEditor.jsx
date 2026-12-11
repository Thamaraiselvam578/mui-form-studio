import React, { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
    useColorScheme,
} from '@mui/material';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { useDispatch, useSelector } from 'react-redux';
import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded';

import { elementActions } from '../redux/reducers/elements-slice';
import { configActions } from '../redux/reducers/configuration-slice';
import { parseJsonToFormElements } from '../utils/jsonFormParser';

const DEFAULT_JSON_SAMPLE = `// Paste JSON or a JS object below.
// Add inline comments like // checkbox, // switch, // select, // radio, // textarea, // date, // rating
{
  full_name: "",
  email: "", // email
  phone: "", // phone
  birth_date: "", // date
  role: ["Developer", "Designer", "Product Manager"], // select
  experience_rating: 4, // rating
  is_admin: false, // checkbox
  receive_updates: true, // switch
  bio: "" // textarea
}`;

export default function UploadTextEditor({ open, onClose, onNotify }) {
    const { mode } = useColorScheme();
    const configurations = useSelector((state) => state.configuration);
    const existingElements = useSelector((state) => state.elements.items);
    const dispatch = useDispatch();

    const [value, setValue] = useState(DEFAULT_JSON_SAMPLE);

    useEffect(() => {
        if (open) {
            setValue(DEFAULT_JSON_SAMPLE);
        }
    }, [open]);

    const parseResult = useMemo(() => {
        try {
            const res = parseJsonToFormElements(value, configurations);
            return { ...res, error: null };
        } catch (err) {
            return { elements: [], configuration: null, error: err.message };
        }
    }, [value, configurations]);

    const handleApply = (replace = true) => {
        if (parseResult.error || parseResult.elements.length === 0) return;

        if (replace) {
            dispatch(elementActions.setElements(parseResult.elements));
            if (parseResult.configuration) {
                dispatch(configActions.setConfig(parseResult.configuration));
            }
            onNotify?.(`Generated ${parseResult.elements.length} fields from JSON`);
        } else {
            dispatch(elementActions.setElements([...existingElements, ...parseResult.elements]));
            onNotify?.(`Appended ${parseResult.elements.length} fields from JSON`);
        }
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} scroll="paper" maxWidth="md" fullWidth>
            <DialogTitle>
                <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            Import Form from JSON / Schema
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Supports JSON, JS objects with type comments (// switch, // select, // textarea), or exported builder schemas
                        </Typography>
                    </Box>
                </Stack>
            </DialogTitle>
            <DialogContent dividers sx={{ p: 0 }}>
                <Box sx={{ maxHeight: '48vh', overflow: 'auto', borderBottom: 1, borderColor: 'divider' }}>
                    <CodeMirror
                        value={value}
                        onChange={(val) => setValue(val)}
                        height="320px"
                        theme={mode === 'dark' ? 'dark' : 'light'}
                        extensions={[javascript({ jsx: true })]}
                    />
                </Box>
                <Box sx={{ p: 2 }}>
                    {parseResult.error ? (
                        <Alert severity="warning">{parseResult.error}</Alert>
                    ) : (
                        <Box>
                            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                DETECTED FIELDS ({parseResult.elements.length})
                            </Typography>
                            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                {parseResult.elements.map((el) => (
                                    <Chip
                                        key={el.id}
                                        size="small"
                                        label={`${el.props?.label || el.props?.name} (${el.component})`}
                                        variant="outlined"
                                        color="primary"
                                    />
                                ))}
                            </Stack>
                        </Box>
                    )}
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 1.5, justifyContent: 'space-between' }}>
                <Button onClick={onClose} variant="outlined" color="inherit">
                    Cancel
                </Button>
                <Stack direction="row" spacing={1}>
                    {existingElements.length > 0 && (
                        <Button
                            variant="outlined"
                            disabled={Boolean(parseResult.error) || parseResult.elements.length === 0}
                            onClick={() => handleApply(false)}
                        >
                            Append to Form
                        </Button>
                    )}
                    <Button
                        startIcon={<AutoFixHighRoundedIcon />}
                        disabled={Boolean(parseResult.error) || parseResult.elements.length === 0}
                        onClick={() => handleApply(true)}
                    >
                        Generate Form
                    </Button>
                </Stack>
            </DialogActions>
        </Dialog>
    );
}
