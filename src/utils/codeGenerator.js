const ICON_IMPORT_MAP = {
    mail: 'MailOutlineRoundedIcon',
    person: 'PersonOutlineRoundedIcon',
    lock: 'LockOutlinedIcon',
    phone: 'PhoneOutlinedIcon',
    search: 'SearchRoundedIcon',
    calendar: 'CalendarTodayRoundedIcon',
    time: 'AccessTimeRoundedIcon',
    link: 'LinkRoundedIcon',
    globe: 'PublicRoundedIcon',
    tag: 'TagRoundedIcon',
};

const ICON_PATH_MAP = {
    mail: '@mui/icons-material/MailOutlineRounded',
    person: '@mui/icons-material/PersonOutlineRounded',
    lock: '@mui/icons-material/LockOutlined',
    phone: '@mui/icons-material/PhoneOutlined',
    search: '@mui/icons-material/SearchRounded',
    calendar: '@mui/icons-material/CalendarTodayRounded',
    time: '@mui/icons-material/AccessTimeRounded',
    link: '@mui/icons-material/LinkRounded',
    globe: '@mui/icons-material/PublicRounded',
    tag: '@mui/icons-material/TagRounded',
};

const esc = (str = '') => String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const indent = (text, spaces = 4) => {
    const pad = ' '.repeat(spaces);
    return text
        .split('\n')
        .map((line) => (line.trim() ? `${pad}${line}` : ''))
        .join('\n');
};

const collectImports = (elements, config) => {
    const mui = new Set();
    const icons = new Set();

    if (config.grid) mui.add('Grid');
    else mui.add('Stack');
    if (config.background) mui.add('Paper');
    if (config.form_title || config.form_subtitle) mui.add('Typography');
    mui.add('Box');

    elements.forEach((el) => {
        const { component, props = {} } = el;
        if (props.variant === 'labeled top') mui.add('FormLabel');

        switch (component) {
            case 'TextField':
            case 'DatePicker':
            case 'TimePicker':
                mui.add('TextField');
                if (props.icon) {
                    mui.add('InputAdornment');
                    icons.add(props.iconName || 'mail');
                }
                break;
            case 'PhoneInput':
                mui.add('TextField');
                mui.add('InputAdornment');
                mui.add('Typography');
                break;
            case 'InputGroupLeft':
            case 'InputGroupRight':
                mui.add('TextField');
                mui.add('InputAdornment');
                icons.add(props.iconName || 'mail');
                break;
            case 'Select':
                mui.add('TextField');
                mui.add('MenuItem');
                break;
            case 'Autocomplete':
                mui.add('Autocomplete');
                mui.add('TextField');
                break;
            case 'Checkbox':
                mui.add('Checkbox');
                break;
            case 'CheckboxWithLabel':
                mui.add('FormControl');
                mui.add('FormControlLabel');
                mui.add('Checkbox');
                if (props.helperText || props.required) mui.add('FormHelperText');
                break;
            case 'Switch':
                mui.add('Switch');
                break;
            case 'SwitchWithLabel':
                mui.add('FormControl');
                mui.add('FormControlLabel');
                mui.add('Switch');
                if (props.helperText || props.required) mui.add('FormHelperText');
                break;
            case 'RadioGroup':
            case 'RadioGroupWithLabel':
                mui.add('FormControl');
                mui.add('FormControlLabel');
                mui.add('RadioGroup');
                mui.add('Radio');
                if (component === 'RadioGroupWithLabel') mui.add('FormLabel');
                if (props.helperText || props.required) mui.add('FormHelperText');
                break;
            case 'Slider':
                mui.add('Slider');
                mui.add('Stack');
                mui.add('Typography');
                break;
            case 'Rating':
                mui.add('FormControl');
                mui.add('FormLabel');
                mui.add('Rating');
                break;
            case 'Heading':
            case 'Paragraph':
                mui.add('Typography');
                break;
            case 'Divider':
                mui.add('Divider');
                break;
            case 'Button':
                mui.add('Button');
                break;
            default:
                break;
        }
    });

    return {
        mui: Array.from(mui).sort(),
        icons: Array.from(icons),
    };
};

const buildInitialValues = (elements) => {
    const entries = [];
    elements.forEach((el) => {
        const { component, props = {} } = el;
        if (['Heading', 'Paragraph', 'Divider', 'Button'].includes(component)) return;
        const name = props.name || 'field';
        if (['Checkbox', 'CheckboxWithLabel', 'Switch', 'SwitchWithLabel'].includes(component)) {
            entries.push(`    ${name}: ${Boolean(props.defaultChecked)}`);
        } else if (component === 'Slider') {
            entries.push(`    ${name}: ${Number(props.defaultValue ?? 50)}`);
        } else if (component === 'Rating') {
            entries.push(`    ${name}: ${Number(props.defaultValue ?? 0)}`);
        } else {
            entries.push(`    ${name}: '${esc(props.defaultValue ?? '')}'`);
        }
    });
    return entries.join(',\n');
};

const buildValidationRules = (elements) => {
    const checks = [];
    elements.forEach((el) => {
        const { component, props = {} } = el;
        if (['Heading', 'Paragraph', 'Divider', 'Button'].includes(component)) return;
        const name = props.name || 'field';
        const label = esc(props.label || name);

        if (props.required) {
            if (['Checkbox', 'CheckboxWithLabel', 'Switch', 'SwitchWithLabel'].includes(component)) {
                checks.push(`    if (!values.${name}) errors.${name} = '${label} is required';`);
            } else {
                checks.push(
                    `    if (values.${name} === '' || values.${name} === null || values.${name} === undefined) errors.${name} = '${label} is required';`
                );
            }
        }
        if (props.type === 'email') {
            checks.push(
                `    if (values.${name} && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(values.${name})) errors.${name} = 'Enter a valid email address';`
            );
        }
        if (props.minLength) {
            checks.push(
                `    if (values.${name} && String(values.${name}).length < ${Number(props.minLength)}) errors.${name} = 'Minimum ${Number(props.minLength)} characters required';`
            );
        }
        if (props.maxLength) {
            checks.push(
                `    if (values.${name} && String(values.${name}).length > ${Number(props.maxLength)}) errors.${name} = 'Maximum ${Number(props.maxLength)} characters allowed';`
            );
        }
    });
    return checks.join('\n');
};

const renderFieldJsx = (el, useFormik) => {
    const { component, props = {} } = el;
    const name = props.name || 'field';
    const isTopLabeled = props.variant === 'labeled top';
    const variant = isTopLabeled ? 'outlined' : (props.variant || 'outlined');
    const inputSize = props.size === 'large' ? 'medium' : (props.size || 'small');

    const topLabel = isTopLabeled && props.label
        ? `<FormLabel htmlFor="${name}"${props.required ? ' required' : ''} sx={{ fontSize: 13, mb: 0.75, fontWeight: 600, display: 'block' }}>${props.label}</FormLabel>\n`
        : '';

    const valueBinding = useFormik
        ? `value={formik.values.${name}}\n  onChange={formik.handleChange}\n  onBlur={formik.handleBlur}\n  error={Boolean(formik.touched.${name} && formik.errors.${name})}\n  helperText={(formik.touched.${name} && formik.errors.${name}) || '${esc(props.helperText || '')}'}`
        : `value={values.${name}}\n  onChange={(e) => setValues((prev) => ({ ...prev, ${name}: e.target.value }))}${props.helperText ? `\n  helperText="${esc(props.helperText)}"` : ''}`;

    switch (component) {
        case 'TextField':
        case 'InputGroupLeft':
        case 'InputGroupRight':
        case 'DatePicker':
        case 'TimePicker':
        case 'PhoneInput': {
            const type =
                component === 'DatePicker'
                    ? 'date'
                    : component === 'TimePicker'
                        ? 'time'
                        : component === 'PhoneInput'
                            ? 'tel'
                            : (props.type || 'text');

            let slotPropsStr = '';
            if (component === 'PhoneInput') {
                slotPropsStr = `\n  slotProps={{\n    input: {\n      startAdornment: (\n        <InputAdornment position="start" sx={{ pr: 1, borderRight: 1, borderColor: 'divider' }}>\n          <Typography variant="body2" color="text.secondary" fontWeight={600}>${esc(props.prefixText || '+1')}</Typography>\n        </InputAdornment>\n      ),\n    },\n  }}`;
            } else if (component === 'DatePicker' || component === 'TimePicker') {
                slotPropsStr = `\n  slotProps={{ inputLabel: { shrink: true } }}`;
            } else if (props.icon || component === 'InputGroupLeft' || component === 'InputGroupRight') {
                const IconName = ICON_IMPORT_MAP[props.iconName || 'mail'];
                const pos = component === 'InputGroupLeft' ? 'start' : 'end';
                const adornKey = pos === 'start' ? 'startAdornment' : 'endAdornment';
                slotPropsStr = `\n  slotProps={{\n    input: {\n      ${adornKey}: (\n        <InputAdornment position="${pos}">\n          <${IconName} fontSize="small" color="action" />\n        </InputAdornment>\n      ),\n    },\n  }}`;
            }

            return `${topLabel}<TextField
  fullWidth
  id="${name}"
  name="${name}"
  size="${inputSize}"
  variant="${variant}"${!isTopLabeled && props.label ? `\n  label="${esc(props.label)}"` : ''}${props.placeholder ? `\n  placeholder="${esc(props.placeholder)}"` : ''}${type !== 'text' ? `\n  type="${type}"` : ''}${props.required ? '\n  required' : ''}${props.disabled ? '\n  disabled' : ''}${props.multiline ? `\n  multiline\n  rows={${Number(props.rows || 4)}}` : ''}
  ${valueBinding}${slotPropsStr}
/>`;
        }

        case 'Select': {
            const options = (props.options || [])
                .map((o) => `  <MenuItem value="${esc(o.value)}">${o.label}</MenuItem>`)
                .join('\n');
            return `${topLabel}<TextField
  select
  fullWidth
  id="${name}"
  name="${name}"
  size="${inputSize}"
  variant="${variant}"${!isTopLabeled && props.label ? `\n  label="${esc(props.label)}"` : ''}${props.required ? '\n  required' : ''}${props.disabled ? '\n  disabled' : ''}
  ${valueBinding}
>
${options}
</TextField>`;
        }

        case 'Autocomplete': {
            const optsJson = JSON.stringify(props.options || []);
            const acValue = useFormik
                ? `${optsJson}.find((o) => o.value === formik.values.${name}) || null`
                : `${optsJson}.find((o) => o.value === values.${name}) || null`;
            const acOnChange = useFormik
                ? `(_, val) => formik.setFieldValue('${name}', val ? val.value : '')`
                : `(_, val) => setValues((prev) => ({ ...prev, ${name}: val ? val.value : '' }))`;
            const acError = useFormik
                ? `error={Boolean(formik.touched.${name} && formik.errors.${name})}\n      helperText={(formik.touched.${name} && formik.errors.${name}) || '${esc(props.helperText || '')}'}`
                : props.helperText
                    ? `helperText="${esc(props.helperText)}"`
                    : '';

            return `${topLabel}<Autocomplete
  fullWidth
  size="${inputSize}"${props.disabled ? '\n  disabled' : ''}
  options={${optsJson}}
  getOptionLabel={(option) => option?.label || ''}
  value={${acValue}}
  onChange={${acOnChange}}
  renderInput={(params) => (
    <TextField
      {...params}
      name="${name}"
      variant="${variant}"${!isTopLabeled && props.label ? `\n      label="${esc(props.label)}"` : ''}${props.placeholder ? `\n      placeholder="${esc(props.placeholder)}"` : ''}${props.required ? '\n      required' : ''}
      ${acError}
    />
  )}
/>`;
        }

        case 'Checkbox':
        case 'CheckboxWithLabel':
        case 'Switch':
        case 'SwitchWithLabel': {
            const isSwitch = component.startsWith('Switch');
            const isLabeled = component.endsWith('WithLabel');
            const Ctrl = isSwitch ? 'Switch' : 'Checkbox';
            const checkedBind = useFormik
                ? `checked={Boolean(formik.values.${name})}\n      onChange={(e) => formik.setFieldValue('${name}', e.target.checked)}`
                : `checked={Boolean(values.${name})}\n      onChange={(e) => setValues((prev) => ({ ...prev, ${name}: e.target.checked }))}`;

            if (!isLabeled) {
                return `<${Ctrl}\n  size="${inputSize}"\n  name="${name}"${props.disabled ? '\n  disabled' : ''}\n  ${checkedBind.replace(/ {6}/g, '  ')}\n/>`;
            }

            return `<FormControl${useFormik ? ` error={Boolean(formik.touched.${name} && formik.errors.${name})}` : ''}>
  <FormControlLabel
    label="${esc(props.label || Ctrl)}"${props.required ? '\n    required' : ''}
    control={
      <${Ctrl}
        size="${inputSize}"
        name="${name}"${props.disabled ? '\n        disabled' : ''}
        ${checkedBind}
      />
    }
  />${useFormik ? `\n  {formik.touched.${name} && formik.errors.${name} && <FormHelperText>{formik.errors.${name}}</FormHelperText>}` : ''}
</FormControl>`;
        }

        case 'RadioGroup':
        case 'RadioGroupWithLabel': {
            const radios = (props.options || [])
                .map(
                    (o) =>
                        `    <FormControlLabel value="${esc(o.value)}" control={<Radio size="${inputSize}" />} label="${esc(o.label)}" />`
                )
                .join('\n');
            const valBind = useFormik
                ? `value={formik.values.${name}}\n    onChange={formik.handleChange}`
                : `value={values.${name}}\n    onChange={(e) => setValues((prev) => ({ ...prev, ${name}: e.target.value }))}`;

            return `<FormControl${props.disabled ? ' disabled' : ''}${useFormik ? ` error={Boolean(formik.touched.${name} && formik.errors.${name})}` : ''}>${component === 'RadioGroupWithLabel' ? `\n  <FormLabel${props.required ? ' required' : ''}>${props.label || 'Options'}</FormLabel>` : ''}
  <RadioGroup${props.radio_group_row ? ' row' : ''} name="${name}"
    ${valBind}
  >
${radios}
  </RadioGroup>${useFormik ? `\n  {formik.touched.${name} && formik.errors.${name} && <FormHelperText>{formik.errors.${name}}</FormHelperText>}` : ''}
</FormControl>`;
        }

        case 'Slider': {
            const valBind = useFormik
                ? `value={Number(formik.values.${name})}\n    onChange={(_, val) => formik.setFieldValue('${name}', val)}`
                : `value={Number(values.${name})}\n    onChange={(_, val) => setValues((prev) => ({ ...prev, ${name}: val }))}`;
            return `<Box>
  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
    <Typography variant="body2" fontWeight={600}>${props.label || 'Slider'}</Typography>
    <Typography variant="caption" color="primary.main" fontWeight={600}>{${useFormik ? `formik.values.${name}` : `values.${name}`}}</Typography>
  </Stack>
  <Slider
    size="${inputSize}"
    min={${Number(props.min ?? 0)}}
    max={${Number(props.max ?? 100)}}
    step={${Number(props.step ?? 1)}}
    valueLabelDisplay="auto"${props.disabled ? '\n    disabled' : ''}
    ${valBind}
  />
</Box>`;
        }

        case 'Rating': {
            const valBind = useFormik
                ? `value={Number(formik.values.${name})}\n    onChange={(_, val) => formik.setFieldValue('${name}', val ?? 0)}`
                : `value={Number(values.${name})}\n    onChange={(_, val) => setValues((prev) => ({ ...prev, ${name}: val ?? 0 }))}`;
            return `<FormControl>
  <FormLabel sx={{ fontSize: 13, fontWeight: 600, mb: 0.5 }}>${props.label || 'Rating'}</FormLabel>
  <Rating
    name="${name}"
    max={${Number(props.max ?? 5)}}
    size="${props.size || 'medium'}"${props.disabled ? '\n    disabled' : ''}
    ${valBind}
  />
</FormControl>`;
        }

        case 'Heading':
            return `<Typography variant="${props.typography_variant || 'h5'}" textAlign="${props.text_align || 'left'}" fontWeight={700}>\n  ${props.label || 'Section Heading'}\n</Typography>`;

        case 'Paragraph':
            return `<Typography variant="${props.typography_variant || 'body2'}" textAlign="${props.text_align || 'left'}" color="text.secondary">\n  ${props.label || ''}\n</Typography>`;

        case 'Divider':
            return props.label
                ? `<Divider textAlign="${props.text_align || 'center'}">${props.label}</Divider>`
                : `<Divider />`;

        case 'Button':
            return `<Box sx={{ textAlign: '${props.button_alignment || 'right'}' }}>
  <Button${props.button_full_width ? '\n    fullWidth' : ''}
    size="${props.size || 'medium'}"
    variant="${props.button_variant || 'contained'}"
    color="${props.button_color || 'primary'}"
    type="${props.button_type || 'submit'}"${props.disabled ? '\n    disabled' : ''}${props.button_type === 'reset' ? `\n    onClick={() => ${useFormik ? 'formik.resetForm()' : 'setValues(initialValues)'}}` : ''}
  >
    ${props.button_text || 'Submit'}
  </Button>
</Box>`;

        default:
            return '';
    }
};

export const generateReactMuiCode = (elements, config) => {
    const { mui, icons } = collectImports(elements, config);
    const useFormik = Boolean(config.formik);

    const iconImports = icons
        .map((key) => `import ${ICON_IMPORT_MAP[key]} from '${ICON_PATH_MAP[key]}';`)
        .join('\n');

    const initialValuesStr = buildInitialValues(elements);
    const validationStr = buildValidationRules(elements);

    const itemsJsx = elements
        .map((el) => {
            const inner = renderFieldJsx(el, useFormik);
            if (config.grid) {
                return `<Grid size={{ xs: 12, sm: ${el.grid_item_size || 6} }}>\n${indent(inner, 2)}\n</Grid>`;
            }
            return `<Box>\n${indent(inner, 2)}\n</Box>`;
        })
        .join('\n');

    const containerJsx = config.grid
        ? `<Grid container spacing={${config.spacing || 2}}>\n${indent(itemsJsx, 2)}\n</Grid>`
        : `<Stack spacing={${config.spacing || 2}}>\n${indent(itemsJsx, 2)}\n</Stack>`;

    const headerJsx =
        config.form_title || config.form_subtitle
            ? `<Box sx={{ mb: 3 }}>${config.form_title ? `\n  <Typography variant="h5" fontWeight={700} gutterBottom>${config.form_title}</Typography>` : ''}${config.form_subtitle ? `\n  <Typography variant="body2" color="text.secondary">${config.form_subtitle}</Typography>` : ''}\n</Box>\n`
            : '';

    const formBody = `${headerJsx}<form onSubmit={${useFormik ? 'formik.handleSubmit' : 'handleSubmit'}} noValidate>\n${indent(containerJsx, 2)}\n</form>`;

    const wrappedBody = config.background
        ? `<Paper sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 3 }}>\n${indent(formBody, 2)}\n</Paper>`
        : formBody;

    const stateSetup = useFormik
        ? `const formik = useFormik({
  initialValues: {
${initialValuesStr}
  },
  validate: (values) => {
    const errors = {};
${validationStr}
    return errors;
  },
  onSubmit: (values) => {
    console.log('Form submitted:', values);
  },
});`
        : `const initialValues = {
${initialValuesStr}
};

const [values, setValues] = useState(initialValues);

const handleSubmit = (e) => {
  e.preventDefault();
  console.log('Form submitted:', values);
};`;

    return `import React${useFormik ? '' : ', { useState }'} from 'react';
${useFormik ? "import { useFormik } from 'formik';\n" : ''}import {
  ${mui.join(',\n  ')},
} from '@mui/material';
${iconImports ? `${iconImports}\n` : ''}
export default function GeneratedForm() {
${indent(stateSetup, 2)}

  return (
${indent(wrappedBody, 4)}
  );
}
`;
};

export const generateJsonSchema = (elements, config) => {
    return JSON.stringify(
        {
            version: 'mui-v9-form-builder',
            configuration: config,
            elements,
        },
        null,
        2
    );
};
