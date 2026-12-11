import React, { memo, useEffect, useState } from 'react';
import {
    Box,
    Button,
    Divider,
    FormControlLabel,
    MenuItem,
    Paper,
    Slider,
    Stack,
    Switch,
    Tab,
    Tabs,
    TextField,
    Typography,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import SettingsApplicationsOutlinedIcon from '@mui/icons-material/SettingsApplicationsOutlined';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';

import { configActions } from '../redux/reducers/configuration-slice';
import { elementActions } from '../redux/reducers/elements-slice';
import { FIELD_VARIANTS } from '../constants/formComponents';
import ElementConfiguration from './ElementConfiguration';

const Configuration = ({ selectedComponent, setSelectedComponent, onNotify }) => {
    const dispatch = useDispatch();
    const configurations = useSelector((state) => state.configuration);
    const elements = useSelector((state) => state.elements.items);
    const [tab, setTab] = useState(selectedComponent ? 0 : 1);

    useEffect(() => {
        if (selectedComponent?.id) {
            setTab(0);
        }
    }, [selectedComponent?.id]);

    const handleChange = (name, value) => {
        dispatch(configActions.setConfig({ [name]: value }));

        if (name === 'small_size') {
            dispatch(
                elementActions.orderElements(
                    elements.map((el) => ({
                        ...el,
                        props: {
                            ...el.props,
                            size: el.component === 'Button' ? (value ? 'medium' : 'large') : (value ? 'small' : 'medium'),
                        },
                    }))
                )
            );
        }

        if (name === 'field_variant') {
            dispatch(
                elementActions.orderElements(
                    elements.map((el) => ({
                        ...el,
                        props: {
                            ...el.props,
                            variant: FIELD_VARIANTS[value],
                        },
                    }))
                )
            );
        }
    };

    return (
        <Paper
            sx={{
                height: '100%',
                width: { xs: '100%', md: 356 },
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                borderRadius: 0,
                borderTop: 0,
                borderBottom: 0,
                borderRight: 0,
            }}
        >
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 1.5 }}>
                <Tabs
                    value={tab}
                    onChange={(_, v) => setTab(v)}
                    variant="fullWidth"
                    sx={{ minHeight: 46 }}
                >
                    <Tab
                        icon={<TuneRoundedIcon fontSize="small" />}
                        iconPosition="start"
                        label="Field"
                        sx={{ minHeight: 46, textTransform: 'none', fontWeight: 600 }}
                    />
                    <Tab
                        icon={<SettingsApplicationsOutlinedIcon fontSize="small" />}
                        iconPosition="start"
                        label="Form"
                        sx={{ minHeight: 46, textTransform: 'none', fontWeight: 600 }}
                    />
                </Tabs>
            </Box>

            <Box sx={{ flex: 1, overflowY: 'auto', p: 2.25 }}>
                {tab === 0 ? (
                    <ElementConfiguration
                        selectedComponentId={selectedComponent?.id || null}
                        onDeleted={() => {
                            setSelectedComponent?.(null);
                            onNotify?.('Field removed');
                        }}
                        onDuplicated={() => onNotify?.('Field duplicated')}
                    />
                ) : (
                    <Stack spacing={2.5}>
                        <Box>
                            <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
                                Form Header
                            </Typography>
                            <Stack spacing={1.5}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label="Form Title"
                                    placeholder="e.g. Contact Us"
                                    value={configurations.form_title || ''}
                                    onChange={(e) => handleChange('form_title', e.target.value)}
                                />
                                <TextField
                                    fullWidth
                                    size="small"
                                    multiline
                                    rows={2}
                                    label="Form Subtitle"
                                    placeholder="Optional description shown above fields"
                                    value={configurations.form_subtitle || ''}
                                    onChange={(e) => handleChange('form_subtitle', e.target.value)}
                                />
                            </Stack>
                        </Box>

                        <Divider />

                        <Box>
                            <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
                                Layout & Appearance
                            </Typography>
                            <Stack spacing={1.5}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            size="small"
                                            checked={Boolean(configurations.grid)}
                                            onChange={(e) => handleChange('grid', e.target.checked)}
                                        />
                                    }
                                    label={
                                        <Box>
                                            <Typography variant="body2" fontWeight={600}>
                                                Enable MUI v9 Grid
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Responsive 12-column grid layout
                                            </Typography>
                                        </Box>
                                    }
                                />

                                <FormControlLabel
                                    control={
                                        <Switch
                                            size="small"
                                            checked={Boolean(configurations.background)}
                                            onChange={(e) => handleChange('background', e.target.checked)}
                                        />
                                    }
                                    label={
                                        <Box>
                                            <Typography variant="body2" fontWeight={600}>
                                                Paper Surface Card
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Wrap exported form in elevated Paper
                                            </Typography>
                                        </Box>
                                    }
                                />

                                <FormControlLabel
                                    control={
                                        <Switch
                                            size="small"
                                            checked={Boolean(configurations.small_size)}
                                            onChange={(e) => handleChange('small_size', e.target.checked)}
                                        />
                                    }
                                    label={
                                        <Box>
                                            <Typography variant="body2" fontWeight={600}>
                                                Compact (Small) Inputs
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Applies small size across form fields
                                            </Typography>
                                        </Box>
                                    }
                                />

                                <Box sx={{ pt: 0.5 }}>
                                    <Stack direction="row" justifyContent="space-between">
                                        <Typography variant="body2" fontWeight={600}>
                                            Grid Spacing
                                        </Typography>
                                        <Typography variant="caption" fontWeight={700} color="primary.main">
                                            {configurations.spacing} ({configurations.spacing * 8}px)
                                        </Typography>
                                    </Stack>
                                    <Slider
                                        size="small"
                                        min={1}
                                        max={5}
                                        step={1}
                                        marks
                                        value={Number(configurations.spacing || 2)}
                                        onChange={(_, val) => handleChange('spacing', val)}
                                    />
                                </Box>

                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    label="Default Field Variant"
                                    value={configurations.field_variant}
                                    onChange={(e) => handleChange('field_variant', Number(e.target.value))}
                                >
                                    <MenuItem value={1}>Outlined</MenuItem>
                                    <MenuItem value={2}>Standard</MenuItem>
                                    <MenuItem value={3}>Filled</MenuItem>
                                    <MenuItem value={4}>Labeled Top</MenuItem>
                                </TextField>

                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    label="Default Grid Columns"
                                    value={configurations.grid_item_size}
                                    onChange={(e) => handleChange('grid_item_size', Number(e.target.value))}
                                >
                                    <MenuItem value={12}>12 Columns (Full Width)</MenuItem>
                                    <MenuItem value={6}>6 Columns (Half Width)</MenuItem>
                                    <MenuItem value={4}>4 Columns (One Third)</MenuItem>
                                    <MenuItem value={3}>3 Columns (Quarter)</MenuItem>
                                </TextField>
                            </Stack>
                        </Box>

                        <Divider />

                        <Box>
                            <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
                                Code Generation
                            </Typography>
                            <FormControlLabel
                                control={
                                    <Switch
                                        size="small"
                                        checked={Boolean(configurations.formik)}
                                        onChange={(e) => handleChange('formik', e.target.checked)}
                                    />
                                }
                                label={
                                    <Box>
                                        <Typography variant="body2" fontWeight={600}>
                                            Enable Formik Integration
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Generate Formik state, validation & submit handler
                                        </Typography>
                                    </Box>
                                }
                            />
                        </Box>

                        <Button
                            variant="outlined"
                            color="inherit"
                            size="small"
                            startIcon={<RestartAltRoundedIcon />}
                            onClick={() => {
                                dispatch(configActions.resetConfig());
                                onNotify?.('Form settings reset to defaults');
                            }}
                        >
                            Reset Form Settings
                        </Button>
                    </Stack>
                )}
            </Box>
        </Paper>
    );
};

export default memo(Configuration);
