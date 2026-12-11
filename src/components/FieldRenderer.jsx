import React from 'react';
import {
    Autocomplete,
    Box,
    Button,
    Checkbox,
    Divider,
    FormControl,
    FormControlLabel,
    FormHelperText,
    FormLabel,
    InputAdornment,
    MenuItem,
    Radio,
    RadioGroup,
    Rating,
    Slider,
    Stack,
    Switch,
    TextField,
    Typography,
} from '@mui/material';
import { ADORNMENT_ICONS } from '../constants/adornmentIcons';

const renderTopLabel = (props, htmlFor) => {
    if (!props.label) return null;
    return (
        <FormLabel
            htmlFor={htmlFor}
            required={Boolean(props.required)}
            sx={{
                fontSize: 13,
                mb: 0.75,
                fontWeight: 600,
                display: 'block',
                color: 'text.primary',
            }}
        >
            {props.label}
        </FormLabel>
    );
};

const FieldRenderer = ({
    element,
    interactive = false,
    value,
    onChange,
    onBlur,
    error,
    helperText,
    onReset,
}) => {
    const { component, props = {} } = element;
    const isTopLabeled = props.variant === 'labeled top';
    const muiVariant = isTopLabeled ? 'outlined' : (props.variant || 'outlined');
    const inputSize = props.size === 'large' ? 'medium' : (props.size || 'small');
    const iconEntry = ADORNMENT_ICONS[props.iconName] || ADORNMENT_ICONS.mail;
    const AdornmentIcon = iconEntry.Icon;

    const effectiveHelperText = error ? helperText : props.helperText;

    const buildInputSlotProps = (position) => {
        if (component === 'PhoneInput') {
            return {
                input: {
                    startAdornment: (
                        <InputAdornment position="start" sx={{ pr: 1, borderRight: 1, borderColor: 'divider' }}>
                            <Typography variant="body2" color="text.secondary" fontWeight={600}>
                                {props.prefixText || '+1'}
                            </Typography>
                        </InputAdornment>
                    ),
                },
            };
        }

        if (component === 'DatePicker' || component === 'TimePicker') {
            return {
                inputLabel: { shrink: true },
            };
        }

        if (!props.icon && component !== 'InputGroupLeft' && component !== 'InputGroupRight') {
            return undefined;
        }

        const pos = component === 'InputGroupLeft' ? 'start' : component === 'InputGroupRight' ? 'end' : (position || 'end');
        const hasDivider = component === 'InputGroupLeft' || component === 'InputGroupRight';

        return {
            input: {
                [`${pos}Adornment`]: (
                    <InputAdornment
                        position={pos}
                        sx={
                            hasDivider
                                ? {
                                      [pos === 'start' ? 'pr' : 'pl']: 1,
                                      [pos === 'start' ? 'borderRight' : 'borderLeft']: 1,
                                      borderColor: 'divider',
                                  }
                                : undefined
                        }
                    >
                        <AdornmentIcon sx={{ color: 'text.secondary' }} fontSize="small" />
                    </InputAdornment>
                ),
            },
        };
    };

    switch (component) {
        case 'TextField':
        case 'InputGroupLeft':
        case 'InputGroupRight':
        case 'DatePicker':
        case 'TimePicker':
        case 'PhoneInput': {
            const inputType =
                component === 'DatePicker'
                    ? 'date'
                    : component === 'TimePicker'
                        ? 'time'
                        : component === 'PhoneInput'
                            ? 'tel'
                            : (props.type || 'text');

            return (
                <Box>
                    {isTopLabeled && renderTopLabel(props, props.name)}
                    <TextField
                        fullWidth
                        id={props.name}
                        name={props.name}
                        size={inputSize}
                        variant={muiVariant}
                        label={isTopLabeled ? undefined : props.label}
                        placeholder={props.placeholder || ''}
                        type={inputType}
                        required={Boolean(props.required)}
                        disabled={Boolean(props.disabled)}
                        multiline={Boolean(props.multiline)}
                        rows={props.multiline ? Number(props.rows || 4) : undefined}
                        error={Boolean(error)}
                        helperText={effectiveHelperText || undefined}
                        value={interactive ? (value ?? '') : (props.defaultValue ?? '')}
                        onChange={interactive ? (e) => onChange?.(props.name, e.target.value) : undefined}
                        onBlur={interactive ? () => onBlur?.(props.name) : undefined}
                        slotProps={{
                            ...buildInputSlotProps('end'),
                            htmlInput: {
                                readOnly: !interactive || Boolean(props.readOnly),
                            },
                        }}
                    />
                </Box>
            );
        }

        case 'Select': {
            const options = Array.isArray(props.options) ? props.options : [];
            const currentVal = interactive ? (value ?? '') : (props.defaultValue ?? '');

            return (
                <Box>
                    {isTopLabeled && renderTopLabel(props, props.name)}
                    <TextField
                        select
                        fullWidth
                        id={props.name}
                        name={props.name}
                        size={inputSize}
                        variant={muiVariant}
                        label={isTopLabeled ? undefined : props.label}
                        required={Boolean(props.required)}
                        disabled={Boolean(props.disabled)}
                        error={Boolean(error)}
                        helperText={effectiveHelperText || undefined}
                        value={currentVal}
                        onChange={interactive ? (e) => onChange?.(props.name, e.target.value) : undefined}
                        onBlur={interactive ? () => onBlur?.(props.name) : undefined}
                        slotProps={{
                            select: {
                                displayEmpty: isTopLabeled,
                            },
                        }}
                    >
                        {isTopLabeled && (
                            <MenuItem value="" disabled>
                                <Typography variant="body2" color="text.secondary">
                                    Select {props.label || 'option'}...
                                </Typography>
                            </MenuItem>
                        )}
                        {options.map((opt, idx) => (
                            <MenuItem key={`${opt.value}-${idx}`} value={opt.value}>
                                {opt.label}
                            </MenuItem>
                        ))}
                    </TextField>
                </Box>
            );
        }

        case 'Autocomplete': {
            const options = Array.isArray(props.options) ? props.options : [];
            const selectedOption = interactive
                ? options.find((opt) => opt.value === value) || null
                : options.find((opt) => opt.value === props.defaultValue) || null;

            return (
                <Box>
                    {isTopLabeled && renderTopLabel(props, props.name)}
                    <Autocomplete
                        fullWidth
                        size={inputSize}
                        disabled={Boolean(props.disabled)}
                        options={options}
                        value={selectedOption}
                        getOptionLabel={(option) => option?.label || ''}
                        isOptionEqualToValue={(option, val) => option.value === val?.value}
                        onChange={
                            interactive
                                ? (_, newVal) => onChange?.(props.name, newVal ? newVal.value : '')
                                : undefined
                        }
                        onBlur={interactive ? () => onBlur?.(props.name) : undefined}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                name={props.name}
                                variant={muiVariant}
                                label={isTopLabeled ? undefined : props.label}
                                placeholder={props.placeholder || 'Search...'}
                                required={Boolean(props.required)}
                                error={Boolean(error)}
                                helperText={effectiveHelperText || undefined}
                            />
                        )}
                    />
                </Box>
            );
        }

        case 'Checkbox':
        case 'CheckboxWithLabel': {
            const checkedVal = interactive ? Boolean(value) : Boolean(props.defaultChecked);
            const checkboxEl = (
                <Checkbox
                    size={inputSize}
                    name={props.name}
                    color="primary"
                    disabled={Boolean(props.disabled)}
                    checked={checkedVal}
                    onChange={interactive ? (e) => onChange?.(props.name, e.target.checked) : undefined}
                />
            );

            if (component === 'Checkbox') {
                return (
                    <FormControl error={Boolean(error)}>
                        {checkboxEl}
                        {effectiveHelperText && <FormHelperText>{effectiveHelperText}</FormHelperText>}
                    </FormControl>
                );
            }

            return (
                <FormControl error={Boolean(error)}>
                    <FormControlLabel
                        control={checkboxEl}
                        label={props.label || 'Checkbox'}
                        required={Boolean(props.required)}
                        sx={{
                            '& .MuiFormControlLabel-label': {
                                fontSize: inputSize === 'small' ? 14 : 15,
                                fontWeight: 500,
                            },
                        }}
                    />
                    {effectiveHelperText && <FormHelperText>{effectiveHelperText}</FormHelperText>}
                </FormControl>
            );
        }

        case 'Switch':
        case 'SwitchWithLabel': {
            const checkedVal = interactive ? Boolean(value) : Boolean(props.defaultChecked);
            const switchEl = (
                <Switch
                    size={inputSize}
                    name={props.name}
                    color="primary"
                    disabled={Boolean(props.disabled)}
                    checked={checkedVal}
                    onChange={interactive ? (e) => onChange?.(props.name, e.target.checked) : undefined}
                />
            );

            if (component === 'Switch') {
                return (
                    <FormControl error={Boolean(error)}>
                        {switchEl}
                        {effectiveHelperText && <FormHelperText>{effectiveHelperText}</FormHelperText>}
                    </FormControl>
                );
            }

            return (
                <FormControl error={Boolean(error)}>
                    <FormControlLabel
                        control={switchEl}
                        label={props.label || 'Switch'}
                        required={Boolean(props.required)}
                        sx={{
                            '& .MuiFormControlLabel-label': {
                                fontSize: inputSize === 'small' ? 14 : 15,
                                fontWeight: 500,
                            },
                        }}
                    />
                    {effectiveHelperText && <FormHelperText>{effectiveHelperText}</FormHelperText>}
                </FormControl>
            );
        }

        case 'RadioGroup':
        case 'RadioGroupWithLabel': {
            const options = Array.isArray(props.options) ? props.options : [];
            const currentVal = interactive ? (value ?? '') : (props.defaultValue || options[0]?.value || '');

            return (
                <FormControl error={Boolean(error)} disabled={Boolean(props.disabled)}>
                    {component === 'RadioGroupWithLabel' && (
                        <FormLabel
                            required={Boolean(props.required)}
                            sx={{ fontSize: 13, fontWeight: 600, mb: 0.5 }}
                        >
                            {props.label || 'Options'}
                        </FormLabel>
                    )}
                    <RadioGroup
                        row={Boolean(props.radio_group_row)}
                        name={props.name}
                        value={currentVal}
                        onChange={interactive ? (e) => onChange?.(props.name, e.target.value) : undefined}
                    >
                        {options.map((opt, idx) => (
                            <FormControlLabel
                                key={`${opt.value}-${idx}`}
                                value={opt.value}
                                control={<Radio size={inputSize} />}
                                label={opt.label}
                                sx={{
                                    '& .MuiFormControlLabel-label': {
                                        fontSize: inputSize === 'small' ? 14 : 15,
                                    },
                                }}
                            />
                        ))}
                    </RadioGroup>
                    {effectiveHelperText && <FormHelperText>{effectiveHelperText}</FormHelperText>}
                </FormControl>
            );
        }

        case 'Slider': {
            const min = Number(props.min ?? 0);
            const max = Number(props.max ?? 100);
            const step = Number(props.step ?? 1) || 1;
            const currentVal = interactive ? Number(value ?? min) : Number(props.defaultValue ?? 50);

            return (
                <Box sx={{ px: 0.5 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={600} color="text.primary">
                            {props.label || 'Slider'}
                            {props.required ? ' *' : ''}
                        </Typography>
                        <Typography variant="caption" fontWeight={600} color="primary.main">
                            {currentVal}
                        </Typography>
                    </Stack>
                    <Slider
                        size={inputSize}
                        disabled={Boolean(props.disabled)}
                        min={min}
                        max={max}
                        step={step}
                        value={currentVal}
                        valueLabelDisplay="auto"
                        onChange={interactive ? (_, val) => onChange?.(props.name, val) : undefined}
                    />
                    {effectiveHelperText && (
                        <FormHelperText error={Boolean(error)}>{effectiveHelperText}</FormHelperText>
                    )}
                </Box>
            );
        }

        case 'Rating': {
            const max = Number(props.max ?? 5);
            const currentVal = interactive ? Number(value ?? 0) : Number(props.defaultValue ?? 4);

            return (
                <FormControl error={Boolean(error)}>
                    <FormLabel sx={{ fontSize: 13, fontWeight: 600, mb: 0.5 }}>
                        {props.label || 'Rating'}
                        {props.required ? ' *' : ''}
                    </FormLabel>
                    <Rating
                        name={props.name}
                        size={props.size || 'medium'}
                        max={max}
                        disabled={Boolean(props.disabled)}
                        value={currentVal}
                        onChange={interactive ? (_, newVal) => onChange?.(props.name, newVal ?? 0) : undefined}
                    />
                    {effectiveHelperText && <FormHelperText>{effectiveHelperText}</FormHelperText>}
                </FormControl>
            );
        }

        case 'Heading':
            return (
                <Typography
                    variant={props.typography_variant || 'h5'}
                    textAlign={props.text_align || 'left'}
                    fontWeight={700}
                    color="text.primary"
                >
                    {props.label || 'Section Heading'}
                </Typography>
            );

        case 'Paragraph':
            return (
                <Typography
                    variant={props.typography_variant || 'body2'}
                    textAlign={props.text_align || 'left'}
                    color="text.secondary"
                    sx={{ lineHeight: 1.6 }}
                >
                    {props.label || 'Helper description text.'}
                </Typography>
            );

        case 'Divider':
            return (
                <Divider textAlign={props.text_align || 'center'} sx={{ my: 0.5 }}>
                    {props.label ? (
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                            {props.label}
                        </Typography>
                    ) : null}
                </Divider>
            );

        case 'Button':
            return (
                <Box sx={{ textAlign: props.button_alignment || 'right', width: '100%' }}>
                    <Button
                        fullWidth={Boolean(props.button_full_width)}
                        size={props.size || 'medium'}
                        variant={props.button_variant || 'contained'}
                        color={props.button_color || 'primary'}
                        type={interactive ? (props.button_type || 'submit') : 'button'}
                        disabled={Boolean(props.disabled)}
                        onClick={
                            interactive && props.button_type === 'reset'
                                ? () => onReset?.()
                                : undefined
                        }
                    >
                        {props.button_text || 'Submit'}
                    </Button>
                </Box>
            );

        default:
            return null;
    }
};

export default FieldRenderer;
