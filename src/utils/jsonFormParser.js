import { createDefaultElement } from '../constants/formComponents';
import { humanizeName, slugifyName } from './utils';

const HINT_MAP = {
    checkbox: 'CheckboxWithLabel',
    check: 'CheckboxWithLabel',
    switch: 'SwitchWithLabel',
    toggle: 'SwitchWithLabel',
    select: 'Select',
    dropdown: 'Select',
    autocomplete: 'Autocomplete',
    radio: 'RadioGroupWithLabel',
    textarea: 'Textarea',
    multiline: 'Textarea',
    date: 'DatePicker',
    time: 'TimePicker',
    phone: 'PhoneInput',
    tel: 'PhoneInput',
    slider: 'Slider',
    range: 'Slider',
    rating: 'Rating',
    stars: 'Rating',
    button: 'Button',
    submit: 'Button',
    heading: 'Heading',
    paragraph: 'Paragraph',
    divider: 'Divider',
    password: 'TextField',
    email: 'InputGroupLeft',
    number: 'TextField',
    text: 'TextField',
    textfield: 'TextField',
};

const inferComponentFromKeyValue = (key, value, hint) => {
    if (hint && HINT_MAP[hint]) {
        return { component: HINT_MAP[hint], hint };
    }
    const lowerKey = key.toLowerCase();
    if (typeof value === 'boolean') return { component: 'SwitchWithLabel', hint: null };
    if (Array.isArray(value)) return { component: 'Select', hint: null };
    if (typeof value === 'number') return { component: 'TextField', hint: 'number' };
    if (lowerKey.includes('email')) return { component: 'InputGroupLeft', hint: 'email' };
    if (lowerKey.includes('password')) return { component: 'TextField', hint: 'password' };
    if (lowerKey.includes('phone') || lowerKey.includes('mobile')) return { component: 'PhoneInput', hint: 'phone' };
    if (lowerKey.includes('date') || lowerKey.includes('dob')) return { component: 'DatePicker', hint: 'date' };
    if (lowerKey.includes('time')) return { component: 'TimePicker', hint: 'time' };
    if (
        lowerKey.includes('message') ||
        lowerKey.includes('description') ||
        lowerKey.includes('bio') ||
        lowerKey.includes('address') ||
        lowerKey.includes('comment')
    ) {
        return { component: 'Textarea', hint: 'textarea' };
    }
    if (lowerKey.includes('rating')) return { component: 'Rating', hint: 'rating' };
    return { component: 'TextField', hint: null };
};

const normalizeJsObjectString = (rawText) => {
    const lines = rawText.split(/\r?\n/);
    const lineHints = {};

    const cleanedLines = lines.map((line) => {
        const commentMatch = line.match(/\/\/\s*([a-zA-Z_-]+)/);
        const keyMatch = line.match(/^\s*["']?([a-zA-Z0-9_$-]+)["']?\s*:/);
        if (commentMatch && keyMatch) {
            lineHints[keyMatch[1]] = commentMatch[1].toLowerCase();
        }
        // Strip // comments outside of URLs
        return line.replace(/(^|[^:])\/\/.*$/, '$1');
    });

    let normalized = cleanedLines
        .join('\n')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .trim();

    // Quote unquoted object keys: { name: "" } -> { "name": "" }
    normalized = normalized.replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$-]*)\s*:/g, '$1"$2":');
    // Replace single-quoted strings with double quotes safely for simple cases
    normalized = normalized.replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (_, inner) => {
        return `"${inner.replace(/"/g, '\\"')}"`;
    });
    // Remove trailing commas before } or ]
    normalized = normalized.replace(/,\s*([}\]])/g, '$1');

    return { jsonString: normalized, lineHints };
};

export const parseJsonToFormElements = (rawInput, configurations) => {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed) {
        throw new Error('Please paste a JSON object or exported form schema.');
    }

    const { jsonString, lineHints } = normalizeJsObjectString(trimmed);
    let parsed;
    try {
        parsed = JSON.parse(jsonString);
    } catch {
        throw new Error('Invalid JSON syntax. Please check braces, quotes, and commas.');
    }

    // Support direct schema import ({ elements: [...], configuration?: {...} })
    if (parsed && Array.isArray(parsed.elements)) {
        return {
            elements: parsed.elements,
            configuration: parsed.configuration || null,
        };
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Root JSON value must be an object of key/value fields.');
    }

    const elements = Object.entries(parsed).map(([key, val]) => {
        const hint = lineHints[key] || null;
        const { component, hint: inferredHint } = inferComponentFromKeyValue(key, val, hint);
        const label = humanizeName(key);
        const fieldName = slugifyName(key);

        const overrides = {
            label,
            name: fieldName,
        };

        if (inferredHint === 'password') {
            overrides.type = 'password';
            overrides.icon = true;
            overrides.iconName = 'lock';
        } else if (inferredHint === 'email') {
            overrides.type = 'email';
            overrides.icon = true;
            overrides.iconName = 'mail';
        } else if (inferredHint === 'number') {
            overrides.type = 'number';
        }

        if (typeof val === 'boolean') {
            overrides.defaultChecked = val;
        } else if (typeof val === 'string' && val.trim() !== '') {
            overrides.defaultValue = val;
        } else if (typeof val === 'number') {
            overrides.defaultValue = val;
        } else if (Array.isArray(val) && val.length > 0) {
            overrides.options = val.map((item) => {
                if (typeof item === 'object' && item !== null) {
                    return {
                        label: String(item.label ?? item.name ?? item.value ?? 'Option'),
                        value: slugifyName(String(item.value ?? item.label ?? 'option')),
                    };
                }
                return {
                    label: String(item),
                    value: slugifyName(String(item)),
                };
            });
        }

        const el = createDefaultElement(component, configurations, overrides);
        if (component === 'Textarea') {
            el.grid_item_size = 12;
        }
        return el;
    });

    return {
        elements,
        configuration: null,
    };
};
