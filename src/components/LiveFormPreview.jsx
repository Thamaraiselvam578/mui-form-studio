import React, { useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    Grid,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { useFormik } from 'formik';
import { useSelector } from 'react-redux';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';

import FieldRenderer from './FieldRenderer';

const VIEWPORT_WIDTHS = {
    desktop: '100%',
    tablet: 768,
    mobile: 400,
};

const LiveFormPreview = ({ viewport = 'desktop', onSwitchToDesign }) => {
    const configurations = useSelector((state) => state.configuration);
    const elements = useSelector((state) => state.elements.items);
    const [submittedPayload, setSubmittedPayload] = useState(null);

    const initialValues = useMemo(() => {
        const vals = {};
        elements.forEach((el) => {
            const { component, props = {} } = el;
            if (['Heading', 'Paragraph', 'Divider', 'Button'].includes(component)) return;
            const key = props.name || el.id;
            if (['Checkbox', 'CheckboxWithLabel', 'Switch', 'SwitchWithLabel'].includes(component)) {
                vals[key] = Boolean(props.defaultChecked);
            } else if (component === 'Slider') {
                vals[key] = Number(props.defaultValue ?? 50);
            } else if (component === 'Rating') {
                vals[key] = Number(props.defaultValue ?? 0);
            } else {
                vals[key] = props.defaultValue ?? '';
            }
        });
        return vals;
    }, [elements]);

    const validate = (values) => {
        const errors = {};
        elements.forEach((el) => {
            const { component, props = {} } = el;
            if (['Heading', 'Paragraph', 'Divider', 'Button'].includes(component)) return;
            const key = props.name || el.id;
            const label = props.label || key;
            const val = values[key];

            if (props.required) {
                if (['Checkbox', 'CheckboxWithLabel', 'Switch', 'SwitchWithLabel'].includes(component)) {
                    if (!val) errors[key] = `${label} is required`;
                } else if (val === '' || val === null || val === undefined) {
                    errors[key] = `${label} is required`;
                }
            }

            if (props.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val))) {
                errors[key] = 'Enter a valid email address';
            }

            if (props.minLength && val && String(val).length < Number(props.minLength)) {
                errors[key] = `Minimum ${props.minLength} characters required`;
            }

            if (props.maxLength && val && String(val).length > Number(props.maxLength)) {
                errors[key] = `Maximum ${props.maxLength} characters allowed`;
            }
        });
        return errors;
    };

    const formik = useFormik({
        enableReinitialize: true,
        initialValues,
        validate,
        onSubmit: (values) => {
            setSubmittedPayload(values);
        },
    });

    const hasSubmitButton = elements.some((el) => el.component === 'Button');

    if (elements.length === 0) {
        return (
            <Box className="studio-canvas-grid" sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
                <Paper sx={{ p: 4, textAlign: 'center', maxWidth: 420 }}>
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                        Nothing to preview yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                        Add fields in the Design workspace first to test live interaction and validation.
                    </Typography>
                    <Button onClick={onSwitchToDesign}>Back to Designer</Button>
                </Paper>
            </Box>
        );
    }

    return (
        <Box
            className="studio-canvas-grid"
            sx={{
                flex: 1,
                height: '100%',
                overflowY: 'auto',
                p: { xs: 2, md: 3.5 },
            }}
        >
            <Grid container spacing={3} sx={{ maxWidth: 1320, mx: 'auto', alignItems: 'flex-start' }}>
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Box
                        sx={{
                            width: '100%',
                            maxWidth: VIEWPORT_WIDTHS[viewport] || '100%',
                            mx: 'auto',
                            transition: 'max-width 0.25s ease',
                        }}
                    >
                        <Paper
                            sx={{
                                p: { xs: 2.5, sm: 4 },
                                borderRadius: 3,
                                bgcolor: configurations.background ? 'background.paper' : 'transparent',
                            }}
                        >
                            {(configurations.form_title || configurations.form_subtitle) && (
                                <Box sx={{ mb: 3, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
                                    {configurations.form_title && (
                                        <Typography variant="h5" fontWeight={700} gutterBottom>
                                            {configurations.form_title}
                                        </Typography>
                                    )}
                                    {configurations.form_subtitle && (
                                        <Typography variant="body2" color="text.secondary">
                                            {configurations.form_subtitle}
                                        </Typography>
                                    )}
                                </Box>
                            )}

                            <form onSubmit={formik.handleSubmit} noValidate>
                                {configurations.grid ? (
                                    <Grid container spacing={configurations.spacing || 2}>
                                        {elements.map((element) => {
                                            const key = element.props?.name || element.id;
                                            return (
                                                <Grid key={element.id} size={{ xs: 12, sm: element.grid_item_size || 6 }}>
                                                    <FieldRenderer
                                                        element={element}
                                                        interactive
                                                        value={formik.values[key]}
                                                        onChange={(fieldName, val) => formik.setFieldValue(fieldName || key, val)}
                                                        onBlur={(fieldName) => formik.setFieldTouched(fieldName || key, true)}
                                                        error={Boolean(formik.touched[key] && formik.errors[key])}
                                                        helperText={formik.touched[key] ? formik.errors[key] : undefined}
                                                        onReset={() => {
                                                            formik.resetForm();
                                                            setSubmittedPayload(null);
                                                        }}
                                                    />
                                                </Grid>
                                            );
                                        })}
                                    </Grid>
                                ) : (
                                    <Stack spacing={configurations.spacing || 2}>
                                        {elements.map((element) => {
                                            const key = element.props?.name || element.id;
                                            return (
                                                <Box key={element.id}>
                                                    <FieldRenderer
                                                        element={element}
                                                        interactive
                                                        value={formik.values[key]}
                                                        onChange={(fieldName, val) => formik.setFieldValue(fieldName || key, val)}
                                                        onBlur={(fieldName) => formik.setFieldTouched(fieldName || key, true)}
                                                        error={Boolean(formik.touched[key] && formik.errors[key])}
                                                        helperText={formik.touched[key] ? formik.errors[key] : undefined}
                                                        onReset={() => {
                                                            formik.resetForm();
                                                            setSubmittedPayload(null);
                                                        }}
                                                    />
                                                </Box>
                                            );
                                        })}
                                    </Stack>
                                )}

                                {!hasSubmitButton && (
                                    <Box sx={{ mt: 3, textAlign: 'right' }}>
                                        <Button type="submit" startIcon={<SendRoundedIcon />}>
                                            Test Submit
                                        </Button>
                                    </Box>
                                )}
                            </form>
                        </Paper>
                    </Box>
                </Grid>

                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" fontWeight={700}>
                                Live State Inspector
                            </Typography>
                            <Button
                                size="small"
                                variant="text"
                                startIcon={<RestartAltRoundedIcon />}
                                onClick={() => {
                                    formik.resetForm();
                                    setSubmittedPayload(null);
                                }}
                            >
                                Reset
                            </Button>
                        </Stack>

                        {submittedPayload && (
                            <Alert
                                icon={<CheckCircleOutlineRoundedIcon fontSize="inherit" />}
                                severity="success"
                                sx={{ mb: 2 }}
                            >
                                Form validation passed & submitted!
                            </Alert>
                        )}

                        <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 0.75 }}>
                            CURRENT VALUES
                        </Typography>
                        <Box
                            component="pre"
                            sx={{
                                p: 1.5,
                                m: 0,
                                borderRadius: 2,
                                bgcolor: 'action.hover',
                                fontSize: 12,
                                fontFamily: 'monospace',
                                overflowX: 'auto',
                                maxHeight: 260,
                            }}
                        >
                            {JSON.stringify(formik.values, null, 2)}
                        </Box>

                        {Object.keys(formik.errors).length > 0 && (
                            <Box sx={{ mt: 2 }}>
                                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
                                    <Typography variant="caption" color="error.main" fontWeight={700}>
                                        VALIDATION ERRORS
                                    </Typography>
                                    <Chip label={Object.keys(formik.errors).length} size="small" color="error" />
                                </Stack>
                                <Box
                                    component="pre"
                                    sx={{
                                        p: 1.5,
                                        m: 0,
                                        borderRadius: 2,
                                        bgcolor: 'action.hover',
                                        color: 'error.main',
                                        fontSize: 12,
                                        fontFamily: 'monospace',
                                        overflowX: 'auto',
                                    }}
                                >
                                    {JSON.stringify(formik.errors, null, 2)}
                                </Box>
                            </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default LiveFormPreview;
