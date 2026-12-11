import React from 'react';
import {
    Box,
    Button,
    Chip,
    Divider,
    FormControlLabel,
    Grid,
    IconButton,
    MenuItem,
    Stack,
    Switch,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';

import { elementActions } from '../redux/reducers/elements-slice';
import { FIELD_VARIANTS } from '../constants/formComponents';
import { ADORNMENT_ICONS } from '../constants/adornmentIcons';
import { slugifyName } from '../utils/utils';

const TEXT_LIKE_COMPONENTS = [
    'TextField',
    'Select',
    'Autocomplete',
    'InputGroupLeft',
    'InputGroupRight',
    'DatePicker',
    'TimePicker',
    'PhoneInput',
];

const LABELED_COMPONENTS = [
    ...TEXT_LIKE_COMPONENTS,
    'CheckboxWithLabel',
    'SwitchWithLabel',
    'RadioGroup',
    'RadioGroupWithLabel',
    'Slider',
    'Rating',
    'Heading',
    'Paragraph',
    'Divider',
];

const OPTION_COMPONENTS = ['Select', 'Autocomplete', 'RadioGroup', 'RadioGroupWithLabel'];

const VALIDATION_COMPONENTS = [
    ...TEXT_LIKE_COMPONENTS,
    'CheckboxWithLabel',
    'SwitchWithLabel',
    'RadioGroup',
    'RadioGroupWithLabel',
    'Slider',
    'Rating',
];

const ElementConfiguration = ({ selectedComponentId, onDeleted, onDuplicated }) => {
    const dispatch = useDispatch();
    const configurations = useSelector((state) => state.configuration);
    const elements = useSelector((state) => state.elements.items);

    const element = elements.find((el) => el.id === selectedComponentId);

    if (!element) {
        return (
            <Box sx={{ py: 6, px: 2, textAlign: 'center' }}>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    No Field Selected
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Click any element on the canvas to configure its label, layout span, options, and validation rules.
                </Typography>
            </Box>
        );
    }

    const props = element.props || {};
    const comp = element.component;

    const updateTopLevel = (patch) => {
        dispatch(
            elementActions.updateElement({
                id: element.id,
                values: { ...element, ...patch },
            })
        );
    };

    const updateProps = (patch, { skipHistory = false } = {}) => {
        dispatch(
            elementActions.updateElement({
                id: element.id,
                skipHistory,
                values: {
                    ...element,
                    props: {
                        ...props,
                        ...patch,
                    },
                },
            })
        );
    };

    const handleLabelChange = (newLabel) => {
        const autoName = slugifyName(newLabel);
        const shouldSyncPlaceholder =
            !props.placeholder ||
            props.placeholder.startsWith('Enter ');

        updateProps(
            {
                label: newLabel,
                ...(TEXT_LIKE_COMPONENTS.includes(comp) || comp.includes('WithLabel') || comp.includes('RadioGroup')
                    ? { name: autoName }
                    : {}),
                ...(shouldSyncPlaceholder && TEXT_LIKE_COMPONENTS.includes(comp)
                    ? { placeholder: `Enter ${newLabel.toLowerCase()}` }
                    : {}),
            },
            { skipHistory: true }
        );
    };

    const handleOptionChange = (idx, key, val) => {
        const nextOptions = [...(props.options || [])];
        const updated = { ...nextOptions[idx], [key]: val };
        if (key === 'label') {
            updated.value = slugifyName(val);
        }
        nextOptions[idx] = updated;
        updateProps({ options: nextOptions });
    };

    const handleAddOption = () => {
        const count = (props.options?.length || 0) + 1;
        const nextOptions = [
            ...(props.options || []),
            { label: `Option ${count}`, value: `option_${count}` },
        ];
        updateProps({ options: nextOptions });
    };

    const handleRemoveOption = (idx) => {
        const nextOptions = (props.options || []).filter((_, i) => i !== idx);
        updateProps({ options: nextOptions });
    };

    return (
        <Stack spacing={2.5}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="subtitle1" fontWeight={700}>
                        {comp}
                    </Typography>
                    <Chip label="Selected" size="small" color="primary" variant="outlined" />
                </Stack>
                <Stack direction="row" spacing={0.5}>
                    <Tooltip title="Duplicate Field">
                        <IconButton
                            size="small"
                            onClick={() => {
                                dispatch(elementActions.duplicateElement(element.id));
                                onDuplicated?.();
                            }}
                        >
                            <ContentCopyRoundedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Field">
                        <IconButton
                            size="small"
                            color="error"
                            onClick={() => {
                                dispatch(elementActions.removeElement(element.id));
                                onDeleted?.();
                            }}
                        >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Stack>

            {/* Layout & Sizing */}
            <Box>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
                    Layout & Size
                </Typography>
                <Stack spacing={1.5}>
                    {configurations.grid && (
                        <Box>
                            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                Grid Column Span (12-col)
                            </Typography>
                            <ToggleButtonGroup
                                fullWidth
                                size="small"
                                exclusive
                                value={element.grid_item_size || 6}
                                onChange={(_, val) => {
                                    if (val !== null) updateTopLevel({ grid_item_size: val });
                                }}
                            >
                                {[3, 4, 6, 8, 12].map((col) => (
                                    <ToggleButton key={col} value={col}>
                                        {col}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Box>
                    )}

                    {!['Heading', 'Paragraph', 'Divider'].includes(comp) && (
                        <Grid container spacing={1.5}>
                            <Grid size={{ xs: comp === 'Button' || !TEXT_LIKE_COMPONENTS.includes(comp) ? 12 : 6 }}>
                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    label="Size"
                                    value={props.size || 'small'}
                                    onChange={(e) => updateProps({ size: e.target.value })}
                                >
                                    <MenuItem value="small">Small</MenuItem>
                                    <MenuItem value="medium">Medium</MenuItem>
                                    {comp === 'Button' && <MenuItem value="large">Large</MenuItem>}
                                </TextField>
                            </Grid>
                            {TEXT_LIKE_COMPONENTS.includes(comp) && (
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        select
                                        fullWidth
                                        size="small"
                                        label="Variant"
                                        value={props.variant || 'outlined'}
                                        onChange={(e) => updateProps({ variant: e.target.value })}
                                    >
                                        {Object.values(FIELD_VARIANTS).map((v) => (
                                            <MenuItem key={v} value={v} sx={{ textTransform: 'capitalize' }}>
                                                {v}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>
                            )}
                        </Grid>
                    )}
                </Stack>
            </Box>

            <Divider />

            {/* General Content */}
            <Box>
                <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
                    General
                </Typography>
                <Stack spacing={1.5}>
                    {LABELED_COMPONENTS.includes(comp) && (
                        <TextField
                            fullWidth
                            size="small"
                            label={comp === 'Heading' || comp === 'Paragraph' ? 'Text Content' : 'Label'}
                            multiline={comp === 'Paragraph'}
                            rows={comp === 'Paragraph' ? 3 : undefined}
                            value={props.label || ''}
                            onChange={(e) => handleLabelChange(e.target.value)}
                        />
                    )}

                    {!['Heading', 'Paragraph', 'Divider', 'Button'].includes(comp) && (
                        <TextField
                            fullWidth
                            size="small"
                            label="Field Name (key)"
                            value={props.name || ''}
                            onChange={(e) => updateProps({ name: e.target.value }, { skipHistory: true })}
                        />
                    )}

                    {['TextField', 'InputGroupLeft', 'InputGroupRight', 'PhoneInput', 'Autocomplete'].includes(comp) && (
                        <TextField
                            fullWidth
                            size="small"
                            label="Placeholder"
                            value={props.placeholder || ''}
                            onChange={(e) => updateProps({ placeholder: e.target.value }, { skipHistory: true })}
                        />
                    )}

                    {['TextField', 'Select', 'InputGroupLeft', 'InputGroupRight'].includes(comp) && (
                        <TextField
                            fullWidth
                            size="small"
                            label="Default Value"
                            value={props.defaultValue ?? ''}
                            onChange={(e) => updateProps({ defaultValue: e.target.value }, { skipHistory: true })}
                        />
                    )}

                    {VALIDATION_COMPONENTS.includes(comp) && (
                        <TextField
                            fullWidth
                            size="small"
                            label="Helper Text"
                            value={props.helperText || ''}
                            onChange={(e) => updateProps({ helperText: e.target.value }, { skipHistory: true })}
                        />
                    )}

                    {['TextField', 'InputGroupLeft', 'InputGroupRight'].includes(comp) && (
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label="Input Type"
                            value={props.type || 'text'}
                            onChange={(e) => updateProps({ type: e.target.value })}
                        >
                            {['text', 'email', 'password', 'number', 'tel', 'url'].map((t) => (
                                <MenuItem key={t} value={t}>
                                    {t}
                                </MenuItem>
                            ))}
                        </TextField>
                    )}

                    {comp === 'PhoneInput' && (
                        <TextField
                            fullWidth
                            size="small"
                            label="Country Code Prefix"
                            value={props.prefixText || '+1'}
                            onChange={(e) => updateProps({ prefixText: e.target.value })}
                        />
                    )}

                    {['Heading', 'Paragraph'].includes(comp) && (
                        <Grid container spacing={1.5}>
                            <Grid size={{ xs: 6 }}>
                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    label="Typography"
                                    value={props.typography_variant || (comp === 'Heading' ? 'h5' : 'body2')}
                                    onChange={(e) => updateProps({ typography_variant: e.target.value })}
                                >
                                    {['h4', 'h5', 'h6', 'subtitle1', 'body1', 'body2'].map((tv) => (
                                        <MenuItem key={tv} value={tv}>
                                            {tv}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    label="Align"
                                    value={props.text_align || 'left'}
                                    onChange={(e) => updateProps({ text_align: e.target.value })}
                                >
                                    <MenuItem value="left">Left</MenuItem>
                                    <MenuItem value="center">Center</MenuItem>
                                    <MenuItem value="right">Right</MenuItem>
                                </TextField>
                            </Grid>
                        </Grid>
                    )}

                    {comp === 'Divider' && (
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label="Label Alignment"
                            value={props.text_align || 'center'}
                            onChange={(e) => updateProps({ text_align: e.target.value })}
                        >
                            <MenuItem value="left">Left</MenuItem>
                            <MenuItem value="center">Center</MenuItem>
                            <MenuItem value="right">Right</MenuItem>
                        </TextField>
                    )}
                </Stack>
            </Box>

            {/* TextField Multiline & Adornment */}
            {['TextField', 'InputGroupLeft', 'InputGroupRight'].includes(comp) && (
                <>
                    <Divider />
                    <Box>
                        <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
                            Icon & Multiline
                        </Typography>
                        <Stack spacing={1.25}>
                            {comp === 'TextField' && (
                                <FormControlLabel
                                    control={
                                        <Switch
                                            size="small"
                                            checked={Boolean(props.icon)}
                                            onChange={(e) => updateProps({ icon: e.target.checked })}
                                        />
                                    }
                                    label={<Typography variant="body2">Show Adornment Icon</Typography>}
                                />
                            )}
                            {(props.icon || comp === 'InputGroupLeft' || comp === 'InputGroupRight') && (
                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    label="Adornment Icon"
                                    value={props.iconName || 'mail'}
                                    onChange={(e) => updateProps({ iconName: e.target.value })}
                                >
                                    {Object.entries(ADORNMENT_ICONS).map(([key, item]) => (
                                        <MenuItem key={key} value={key}>
                                            {item.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            )}
                            {comp === 'TextField' && (
                                <>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                size="small"
                                                checked={Boolean(props.multiline)}
                                                onChange={(e) => updateProps({ multiline: e.target.checked })}
                                            />
                                        }
                                        label={<Typography variant="body2">Multiline (Textarea)</Typography>}
                                    />
                                    {props.multiline && (
                                        <TextField
                                            fullWidth
                                            size="small"
                                            type="number"
                                            label="Rows"
                                            value={props.rows || 4}
                                            onChange={(e) => updateProps({ rows: Number(e.target.value) || 4 })}
                                        />
                                    )}
                                </>
                            )}
                        </Stack>
                    </Box>
                </>
            )}

            {/* Slider & Rating Range */}
            {['Slider', 'Rating'].includes(comp) && (
                <>
                    <Divider />
                    <Box>
                        <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
                            Range Settings
                        </Typography>
                        <Grid container spacing={1.25}>
                            {comp === 'Slider' && (
                                <Grid size={{ xs: 4 }}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        type="number"
                                        label="Min"
                                        value={props.min ?? 0}
                                        onChange={(e) => updateProps({ min: Number(e.target.value) })}
                                    />
                                </Grid>
                            )}
                            <Grid size={{ xs: comp === 'Slider' ? 4 : 6 }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    type="number"
                                    label="Max"
                                    value={props.max ?? (comp === 'Rating' ? 5 : 100)}
                                    onChange={(e) => updateProps({ max: Number(e.target.value) })}
                                />
                            </Grid>
                            {comp === 'Slider' && (
                                <Grid size={{ xs: 4 }}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        type="number"
                                        label="Step"
                                        value={props.step ?? 1}
                                        onChange={(e) => updateProps({ step: Number(e.target.value) || 1 })}
                                    />
                                </Grid>
                            )}
                            <Grid size={{ xs: comp === 'Slider' ? 12 : 6 }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    type="number"
                                    label="Default Value"
                                    value={props.defaultValue ?? 0}
                                    onChange={(e) => updateProps({ defaultValue: Number(e.target.value) })}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </>
            )}

            {/* Options Editor for Select, Autocomplete, RadioGroup */}
            {OPTION_COMPONENTS.includes(comp) && (
                <>
                    <Divider />
                    <Box>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                            <Typography variant="overline" color="text.secondary" fontWeight={700}>
                                Options ({(props.options || []).length})
                            </Typography>
                            <Button
                                size="small"
                                variant="text"
                                startIcon={<AddRoundedIcon />}
                                onClick={handleAddOption}
                            >
                                Add
                            </Button>
                        </Stack>
                        <Stack spacing={1}>
                            {(props.options || []).map((opt, idx) => (
                                <Stack key={idx} direction="row" spacing={1} alignItems="center">
                                    <TextField
                                        size="small"
                                        fullWidth
                                        placeholder="Label"
                                        value={opt.label}
                                        onChange={(e) => handleOptionChange(idx, 'label', e.target.value)}
                                    />
                                    <IconButton
                                        size="small"
                                        color="error"
                                        disabled={(props.options || []).length <= 1}
                                        onClick={() => handleRemoveOption(idx)}
                                    >
                                        <DeleteOutlineRoundedIcon fontSize="small" />
                                    </IconButton>
                                </Stack>
                            ))}
                        </Stack>
                        {comp.includes('RadioGroup') && (
                            <FormControlLabel
                                sx={{ mt: 1 }}
                                control={
                                    <Switch
                                        size="small"
                                        checked={Boolean(props.radio_group_row)}
                                        onChange={(e) => updateProps({ radio_group_row: e.target.checked })}
                                    />
                                }
                                label={<Typography variant="body2">Horizontal Row Layout</Typography>}
                            />
                        )}
                    </Box>
                </>
            )}

            {/* Button Config */}
            {comp === 'Button' && (
                <>
                    <Divider />
                    <Box>
                        <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
                            Button Settings
                        </Typography>
                        <Stack spacing={1.5}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Button Text"
                                value={props.button_text || ''}
                                onChange={(e) => updateProps({ button_text: e.target.value }, { skipHistory: true })}
                            />
                            <Grid container spacing={1.5}>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        select
                                        fullWidth
                                        size="small"
                                        label="Variant"
                                        value={props.button_variant || 'contained'}
                                        onChange={(e) => updateProps({ button_variant: e.target.value })}
                                    >
                                        <MenuItem value="contained">Contained</MenuItem>
                                        <MenuItem value="outlined">Outlined</MenuItem>
                                        <MenuItem value="text">Text</MenuItem>
                                    </TextField>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        select
                                        fullWidth
                                        size="small"
                                        label="Color"
                                        value={props.button_color || 'primary'}
                                        onChange={(e) => updateProps({ button_color: e.target.value })}
                                    >
                                        {['primary', 'secondary', 'success', 'error', 'info', 'warning'].map((c) => (
                                            <MenuItem key={c} value={c} sx={{ textTransform: 'capitalize' }}>
                                                {c}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        select
                                        fullWidth
                                        size="small"
                                        label="Type"
                                        value={props.button_type || 'submit'}
                                        onChange={(e) => updateProps({ button_type: e.target.value })}
                                    >
                                        <MenuItem value="submit">Submit</MenuItem>
                                        <MenuItem value="button">Button</MenuItem>
                                        <MenuItem value="reset">Reset</MenuItem>
                                    </TextField>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        select
                                        fullWidth
                                        size="small"
                                        label="Alignment"
                                        value={props.button_alignment || 'right'}
                                        onChange={(e) => updateProps({ button_alignment: e.target.value })}
                                    >
                                        <MenuItem value="left">Left</MenuItem>
                                        <MenuItem value="center">Center</MenuItem>
                                        <MenuItem value="right">Right</MenuItem>
                                    </TextField>
                                </Grid>
                            </Grid>
                            <FormControlLabel
                                control={
                                    <Switch
                                        size="small"
                                        checked={Boolean(props.button_full_width)}
                                        onChange={(e) => updateProps({ button_full_width: e.target.checked })}
                                    />
                                }
                                label={<Typography variant="body2">Full Width Button</Typography>}
                            />
                        </Stack>
                    </Box>
                </>
            )}

            {/* Validation & State */}
            {VALIDATION_COMPONENTS.includes(comp) && (
                <>
                    <Divider />
                    <Box>
                        <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
                            Validation & State
                        </Typography>
                        <Stack spacing={1}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        size="small"
                                        checked={Boolean(props.required)}
                                        onChange={(e) => updateProps({ required: e.target.checked })}
                                    />
                                }
                                label={<Typography variant="body2">Required Field</Typography>}
                            />
                            <FormControlLabel
                                control={
                                    <Switch
                                        size="small"
                                        checked={Boolean(props.disabled)}
                                        onChange={(e) => updateProps({ disabled: e.target.checked })}
                                    />
                                }
                                label={<Typography variant="body2">Disabled</Typography>}
                            />
                            {['Checkbox', 'CheckboxWithLabel', 'Switch', 'SwitchWithLabel'].includes(comp) && (
                                <FormControlLabel
                                    control={
                                        <Switch
                                            size="small"
                                            checked={Boolean(props.defaultChecked)}
                                            onChange={(e) => updateProps({ defaultChecked: e.target.checked })}
                                        />
                                    }
                                    label={<Typography variant="body2">Checked by Default</Typography>}
                                />
                            )}
                            {['TextField', 'InputGroupLeft', 'InputGroupRight'].includes(comp) && (
                                <Grid container spacing={1.25} sx={{ pt: 0.5 }}>
                                    <Grid size={{ xs: 6 }}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            type="number"
                                            label="Min Length"
                                            value={props.minLength ?? ''}
                                            onChange={(e) =>
                                                updateProps({ minLength: e.target.value === '' ? '' : Number(e.target.value) })
                                            }
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 6 }}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            type="number"
                                            label="Max Length"
                                            value={props.maxLength ?? ''}
                                            onChange={(e) =>
                                                updateProps({ maxLength: e.target.value === '' ? '' : Number(e.target.value) })
                                            }
                                        />
                                    </Grid>
                                </Grid>
                            )}
                        </Stack>
                    </Box>
                </>
            )}
        </Stack>
    );
};

export default ElementConfiguration;
