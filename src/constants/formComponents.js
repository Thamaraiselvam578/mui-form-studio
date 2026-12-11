import { generateRandId } from '../utils/utils';

export const FIELD_VARIANTS = {
    1: 'outlined',
    2: 'standard',
    3: 'filled',
    4: 'labeled top',
};

export const COMPONENT_CATEGORIES = [
    { id: 'inputs', label: 'Text & Inputs' },
    { id: 'choices', label: 'Choices & Toggles' },
    { id: 'layout', label: 'Layout & Actions' },
];

export const COMPONENT_CATALOG = [
    {
        name: 'TextField',
        title: 'Text Field',
        description: 'Single-line or multiline text input',
        category: 'inputs',
        iconKey: 'text',
    },
    {
        name: 'Textarea',
        title: 'Textarea',
        description: 'Multi-line text area input',
        category: 'inputs',
        iconKey: 'textarea',
    },
    {
        name: 'InputGroupLeft',
        title: 'Prefix Input',
        description: 'Text field with leading adornment',
        category: 'inputs',
        iconKey: 'prefix',
    },
    {
        name: 'InputGroupRight',
        title: 'Suffix Input',
        description: 'Text field with trailing adornment',
        category: 'inputs',
        iconKey: 'suffix',
    },
    {
        name: 'DatePicker',
        title: 'Date Picker',
        description: 'Native calendar date input',
        category: 'inputs',
        iconKey: 'date',
    },
    {
        name: 'TimePicker',
        title: 'Time Picker',
        description: 'Clock time selector input',
        category: 'inputs',
        iconKey: 'time',
    },
    {
        name: 'PhoneInput',
        title: 'Phone Input',
        description: 'Telephone input with country prefix',
        category: 'inputs',
        iconKey: 'phone',
    },
    {
        name: 'Select',
        title: 'Select Dropdown',
        description: 'Dropdown menu with custom options',
        category: 'choices',
        iconKey: 'select',
    },
    {
        name: 'Autocomplete',
        title: 'Autocomplete',
        description: 'Searchable combobox with options',
        category: 'choices',
        iconKey: 'autocomplete',
    },
    {
        name: 'CheckboxWithLabel',
        title: 'Checkbox',
        description: 'Checkbox control with label',
        category: 'choices',
        iconKey: 'checkbox',
    },
    {
        name: 'Checkbox',
        title: 'Checkbox Only',
        description: 'Compact unlabeled checkbox',
        category: 'choices',
        iconKey: 'checkbox',
    },
    {
        name: 'SwitchWithLabel',
        title: 'Switch',
        description: 'Toggle switch with label',
        category: 'choices',
        iconKey: 'switch',
    },
    {
        name: 'Switch',
        title: 'Switch Only',
        description: 'Compact unlabeled toggle switch',
        category: 'choices',
        iconKey: 'switch',
    },
    {
        name: 'RadioGroupWithLabel',
        title: 'Radio Group',
        description: 'Labeled radio option group',
        category: 'choices',
        iconKey: 'radio',
    },
    {
        name: 'RadioGroup',
        title: 'Radio Options',
        description: 'Radio group without outer heading',
        category: 'choices',
        iconKey: 'radio',
    },
    {
        name: 'Slider',
        title: 'Slider',
        description: 'Numeric range slider control',
        category: 'choices',
        iconKey: 'slider',
    },
    {
        name: 'Rating',
        title: 'Rating',
        description: 'Interactive star rating input',
        category: 'choices',
        iconKey: 'rating',
    },
    {
        name: 'Heading',
        title: 'Heading',
        description: 'Section title or header text',
        category: 'layout',
        iconKey: 'heading',
    },
    {
        name: 'Paragraph',
        title: 'Description',
        description: 'Informational body or helper text',
        category: 'layout',
        iconKey: 'paragraph',
    },
    {
        name: 'Divider',
        title: 'Divider',
        description: 'Horizontal section separator',
        category: 'layout',
        iconKey: 'divider',
    },
    {
        name: 'Button',
        title: 'Button',
        description: 'Submit, reset, or action button',
        category: 'layout',
        iconKey: 'button',
    },
];

export const DEFAULT_SELECT_OPTIONS = [
    { label: 'Option 1', value: 'option_1' },
    { label: 'Option 2', value: 'option_2' },
    { label: 'Option 3', value: 'option_3' },
];

export const DEFAULT_RADIO_OPTIONS = [
    { label: 'Option A', value: 'option_a' },
    { label: 'Option B', value: 'option_b' },
];

export const createDefaultElement = (componentName, configurations, overrides = {}) => {
    const isTextarea = componentName === 'Textarea';
    const normalizedComponent = isTextarea ? 'TextField' : componentName;
    const isButton = normalizedComponent === 'Button';
    const isLayoutText = ['Heading', 'Paragraph', 'Divider'].includes(normalizedComponent);
    const hasOptions = ['Select', 'Autocomplete', 'RadioGroup', 'RadioGroupWithLabel'].includes(normalizedComponent);
    const defaultSize = configurations.small_size ? 'small' : 'medium';

    const defaultLabelMap = {
        TextField: isTextarea ? 'Message' : 'Text Field',
        Select: 'Select Option',
        Autocomplete: 'Autocomplete',
        Checkbox: 'Checkbox',
        CheckboxWithLabel: 'Accept Terms & Conditions',
        Switch: 'Switch',
        SwitchWithLabel: 'Enable Notifications',
        RadioGroup: 'Choose Option',
        RadioGroupWithLabel: 'Select Preference',
        InputGroupLeft: 'Email Address',
        InputGroupRight: 'Website / Handle',
        DatePicker: 'Select Date',
        TimePicker: 'Select Time',
        PhoneInput: 'Phone Number',
        Slider: 'Budget Range',
        Rating: 'Experience Rating',
        Heading: 'Section Heading',
        Paragraph: 'Provide additional details below to complete your submission.',
        Divider: 'Section Divider',
        Button: 'Submit Form',
    };

    const label = overrides.label ?? defaultLabelMap[componentName] ?? componentName;
    const baseName = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'field';

    return {
        id: generateRandId(8),
        grid_item_size: isLayoutText || isTextarea || isButton ? 12 : (configurations.grid_item_size || 6),
        component: normalizedComponent,
        props: {
            size: isButton ? (configurations.small_size ? 'medium' : 'large') : defaultSize,
            name: `${baseName}_${generateRandId(3).toLowerCase()}`,
            variant: FIELD_VARIANTS[configurations.field_variant] || 'outlined',
            label,
            placeholder: isTextarea ? 'Enter detailed message...' : `Enter ${label.toLowerCase()}`,
            helperText: '',
            icon: normalizedComponent === 'InputGroupLeft' || normalizedComponent === 'InputGroupRight',
            iconName: normalizedComponent === 'PhoneInput' ? 'phone' : 'mail',
            prefixText: normalizedComponent === 'PhoneInput' ? '+1' : '',
            required: false,
            disabled: false,
            readOnly: false,
            defaultValue: normalizedComponent === 'Slider' ? 50 : normalizedComponent === 'Rating' ? 4 : '',
            defaultChecked: false,
            type: normalizedComponent === 'DatePicker'
                ? 'date'
                : normalizedComponent === 'TimePicker'
                    ? 'time'
                    : normalizedComponent === 'PhoneInput'
                        ? 'tel'
                        : 'text',
            multiline: isTextarea,
            rows: isTextarea ? 4 : 3,
            minLength: '',
            maxLength: '',
            pattern: '',
            min: 0,
            max: normalizedComponent === 'Rating' ? 5 : 100,
            step: normalizedComponent === 'Slider' ? 5 : 1,
            options: hasOptions
                ? (normalizedComponent.includes('RadioGroup') ? DEFAULT_RADIO_OPTIONS : DEFAULT_SELECT_OPTIONS)
                : [],
            button_text: 'Submit',
            button_variant: 'contained',
            button_color: 'primary',
            button_type: 'submit',
            button_alignment: isButton ? 'right' : 'left',
            button_full_width: false,
            radio_group_row: true,
            typography_variant: normalizedComponent === 'Heading' ? 'h5' : 'body2',
            text_align: 'left',
            ...overrides,
        },
    };
};

export const FORM_TEMPLATES = [
    {
        id: 'contact',
        name: 'Contact Us',
        category: 'Business',
        description: 'Customer inquiry form with email, phone, topic & message',
        title: 'Get in Touch',
        subtitle: 'Fill out the form below and our team will get back to you within 24 hours.',
        build: (config) => [
            createDefaultElement('TextField', config, { label: 'Full Name', name: 'full_name', placeholder: 'Jane Doe', required: true, icon: true, iconName: 'person' }),
            createDefaultElement('InputGroupLeft', config, { label: 'Email Address', name: 'email', type: 'email', placeholder: 'jane@company.com', required: true, icon: true, iconName: 'mail' }),
            createDefaultElement('PhoneInput', config, { label: 'Phone Number', name: 'phone', placeholder: '(555) 000-0000' }),
            createDefaultElement('Select', config, {
                label: 'Topic',
                name: 'topic',
                required: true,
                options: [
                    { label: 'General Inquiry', value: 'general' },
                    { label: 'Sales & Pricing', value: 'sales' },
                    { label: 'Technical Support', value: 'support' },
                ],
            }),
            {
                ...createDefaultElement('Textarea', config, { label: 'Message', name: 'message', placeholder: 'Tell us about your project or question...', required: true }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('SwitchWithLabel', config, { label: 'Subscribe to product updates', name: 'subscribe' }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Button', config, { button_text: 'Send Message', button_variant: 'contained', button_color: 'primary', button_alignment: 'right' }),
                grid_item_size: 12,
            },
        ],
    },
    {
        id: 'signup',
        name: 'User Registration',
        category: 'Auth',
        description: 'Account creation with role autocomplete and terms consent',
        title: 'Create Your Account',
        subtitle: 'Start building modern MUI v9 interfaces in seconds.',
        build: (config) => [
            createDefaultElement('TextField', config, { label: 'First Name', name: 'first_name', placeholder: 'Alex', required: true }),
            createDefaultElement('TextField', config, { label: 'Last Name', name: 'last_name', placeholder: 'Morgan', required: true }),
            {
                ...createDefaultElement('InputGroupLeft', config, { label: 'Work Email', name: 'email', type: 'email', placeholder: 'alex@acme.dev', required: true, icon: true, iconName: 'mail' }),
                grid_item_size: 12,
            },
            createDefaultElement('InputGroupLeft', config, { label: 'Password', name: 'password', type: 'password', placeholder: 'Minimum 8 characters', required: true, minLength: 8, icon: true, iconName: 'lock' }),
            createDefaultElement('Autocomplete', config, {
                label: 'Role',
                name: 'role',
                required: true,
                options: [
                    { label: 'Frontend Engineer', value: 'frontend' },
                    { label: 'Product Designer', value: 'designer' },
                    { label: 'Engineering Manager', value: 'manager' },
                    { label: 'Full Stack Developer', value: 'fullstack' },
                ],
            }),
            {
                ...createDefaultElement('CheckboxWithLabel', config, { label: 'I agree to the Terms of Service and Privacy Policy', name: 'accept_terms', required: true }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Button', config, { button_text: 'Create Account', button_variant: 'contained', button_color: 'primary', button_full_width: true, button_alignment: 'center' }),
                grid_item_size: 12,
            },
        ],
    },
    {
        id: 'login',
        name: 'Sign In',
        category: 'Auth',
        description: 'Compact login form with email, password & remember me',
        title: 'Welcome Back',
        subtitle: 'Sign in to access your workspace and saved forms.',
        build: (config) => [
            {
                ...createDefaultElement('InputGroupLeft', config, { label: 'Email Address', name: 'email', type: 'email', placeholder: 'you@example.com', required: true, icon: true, iconName: 'mail' }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('InputGroupLeft', config, { label: 'Password', name: 'password', type: 'password', placeholder: 'Enter your password', required: true, minLength: 6, icon: true, iconName: 'lock' }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('CheckboxWithLabel', config, { label: 'Keep me signed in', name: 'remember_me', defaultChecked: true }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Button', config, { button_text: 'Sign In', button_variant: 'contained', button_color: 'primary', button_full_width: true, button_alignment: 'center' }),
                grid_item_size: 12,
            },
        ],
    },
    {
        id: 'checkout',
        name: 'Checkout & Shipping',
        category: 'E-Commerce',
        description: 'Shipping address, delivery method radio & order confirmation',
        title: 'Shipping & Delivery',
        subtitle: 'Enter your shipping details to complete your order.',
        build: (config) => [
            createDefaultElement('TextField', config, { label: 'Recipient Name', name: 'recipient_name', placeholder: 'Jordan Lee', required: true, icon: true, iconName: 'person' }),
            createDefaultElement('PhoneInput', config, { label: 'Contact Phone', name: 'contact_phone', placeholder: '(555) 234-5678', required: true }),
            {
                ...createDefaultElement('TextField', config, { label: 'Street Address', name: 'street_address', placeholder: '742 Evergreen Terrace, Apt 4B', required: true }),
                grid_item_size: 12,
            },
            createDefaultElement('TextField', config, { label: 'City', name: 'city', placeholder: 'San Francisco', required: true }),
            createDefaultElement('Select', config, {
                label: 'Country',
                name: 'country',
                required: true,
                options: [
                    { label: 'United States', value: 'us' },
                    { label: 'Canada', value: 'ca' },
                    { label: 'United Kingdom', value: 'uk' },
                    { label: 'India', value: 'in' },
                    { label: 'Germany', value: 'de' },
                ],
            }),
            {
                ...createDefaultElement('Divider', config, { label: 'Delivery Options' }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('RadioGroupWithLabel', config, {
                    label: 'Shipping Speed',
                    name: 'shipping_speed',
                    radio_group_row: true,
                    options: [
                        { label: 'Standard (Free)', value: 'standard' },
                        { label: 'Express ($12)', value: 'express' },
                        { label: 'Overnight ($29)', value: 'overnight' },
                    ],
                }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('SwitchWithLabel', config, { label: 'Save address for faster checkout next time', name: 'save_address', defaultChecked: true }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Button', config, { button_text: 'Continue to Payment', button_color: 'primary', button_alignment: 'right' }),
                grid_item_size: 12,
            },
        ],
    },
    {
        id: 'job_application',
        name: 'Job Application',
        category: 'HR',
        description: 'Candidate profile, experience slider, availability & cover note',
        title: 'Apply for Open Role',
        subtitle: 'Share your background and links so our hiring team can review your profile.',
        build: (config) => [
            createDefaultElement('TextField', config, { label: 'Full Name', name: 'candidate_name', required: true, icon: true, iconName: 'person' }),
            createDefaultElement('InputGroupLeft', config, { label: 'Email', name: 'candidate_email', type: 'email', required: true, icon: true, iconName: 'mail' }),
            createDefaultElement('PhoneInput', config, { label: 'Phone', name: 'candidate_phone', required: true }),
            createDefaultElement('Autocomplete', config, {
                label: 'Position',
                name: 'position',
                required: true,
                options: [
                    { label: 'Senior React Engineer', value: 'senior_react' },
                    { label: 'UI/UX Product Designer', value: 'product_designer' },
                    { label: 'Backend Node.js Engineer', value: 'backend_node' },
                    { label: 'QA Automation Lead', value: 'qa_lead' },
                ],
            }),
            createDefaultElement('InputGroupLeft', config, { label: 'Portfolio / GitHub URL', name: 'portfolio_url', type: 'url', placeholder: 'https://github.com/username', icon: true, iconName: 'link' }),
            createDefaultElement('DatePicker', config, { label: 'Earliest Start Date', name: 'start_date', required: true }),
            {
                ...createDefaultElement('Slider', config, { label: 'Years of Experience', name: 'experience_years', min: 0, max: 15, step: 1, defaultValue: 4 }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Textarea', config, { label: 'Cover Letter / Summary', name: 'cover_letter', placeholder: 'Highlight relevant projects and impact...' }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Button', config, { button_text: 'Submit Application', button_alignment: 'right' }),
                grid_item_size: 12,
            },
        ],
    },
    {
        id: 'support_ticket',
        name: 'Support Ticket',
        category: 'Support',
        description: 'Bug report & helpdesk form with priority radio and urgency',
        title: 'Submit a Support Ticket',
        subtitle: 'Describe the issue you encountered and our engineering support team will assist you.',
        build: (config) => [
            {
                ...createDefaultElement('TextField', config, { label: 'Ticket Subject', name: 'subject', placeholder: 'Brief summary of the issue', required: true }),
                grid_item_size: 12,
            },
            createDefaultElement('Select', config, {
                label: 'Category',
                name: 'category',
                required: true,
                options: [
                    { label: 'Bug Report', value: 'bug' },
                    { label: 'Billing & Account', value: 'billing' },
                    { label: 'Feature Request', value: 'feature' },
                    { label: 'Performance / Outage', value: 'outage' },
                ],
            }),
            createDefaultElement('TextField', config, { label: 'App Version', name: 'app_version', placeholder: 'e.g. v2.4.1' }),
            {
                ...createDefaultElement('RadioGroupWithLabel', config, {
                    label: 'Priority Level',
                    name: 'priority',
                    radio_group_row: true,
                    options: [
                        { label: 'Low', value: 'low' },
                        { label: 'Medium', value: 'medium' },
                        { label: 'High', value: 'high' },
                        { label: 'Critical', value: 'critical' },
                    ],
                }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Textarea', config, { label: 'Steps to Reproduce', name: 'steps', placeholder: '1. Navigate to...\n2. Click on...', required: true }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('SwitchWithLabel', config, { label: 'Send me email status updates', name: 'notify_email', defaultChecked: true }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Button', config, { button_text: 'Create Ticket', button_color: 'warning', button_alignment: 'right' }),
                grid_item_size: 12,
            },
        ],
    },
    {
        id: 'feedback',
        name: 'Product Feedback',
        category: 'Survey',
        description: 'Rating, slider satisfaction score, and radio choices',
        title: 'Share Your Feedback',
        subtitle: 'Help us improve your experience with a quick 1-minute survey.',
        build: (config) => [
            createDefaultElement('Rating', config, { label: 'Overall Rating', name: 'overall_rating', defaultValue: 4 }),
            createDefaultElement('Slider', config, { label: 'Likelihood to Recommend (NPS)', name: 'nps_score', min: 0, max: 10, step: 1, defaultValue: 8 }),
            {
                ...createDefaultElement('RadioGroupWithLabel', config, {
                    label: 'Primary Use Case',
                    name: 'use_case',
                    radio_group_row: true,
                    options: [
                        { label: 'Personal', value: 'personal' },
                        { label: 'Startup', value: 'startup' },
                        { label: 'Enterprise', value: 'enterprise' },
                    ],
                }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Textarea', config, { label: 'Additional Comments', name: 'comments', placeholder: 'What did you love or what could be better?' }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Button', config, { button_text: 'Submit Feedback', button_color: 'secondary', button_alignment: 'right' }),
                grid_item_size: 12,
            },
        ],
    },
    {
        id: 'booking',
        name: 'Event Booking',
        category: 'Scheduling',
        description: 'Date, time, guest count & session focus preferences',
        title: 'Schedule a Demo',
        subtitle: 'Choose a date and time that works best for your team.',
        build: (config) => [
            createDefaultElement('TextField', config, { label: 'Attendee Name', name: 'attendee_name', required: true }),
            createDefaultElement('TextField', config, { label: 'Company Email', name: 'company_email', type: 'email', required: true }),
            createDefaultElement('DatePicker', config, { label: 'Preferred Date', name: 'preferred_date', required: true }),
            createDefaultElement('TimePicker', config, { label: 'Preferred Time', name: 'preferred_time', required: true }),
            createDefaultElement('TextField', config, { label: 'Team Size', name: 'team_size', type: 'number', defaultValue: '5' }),
            createDefaultElement('Select', config, {
                label: 'Session Focus',
                name: 'session_focus',
                options: [
                    { label: 'Architecture Walkthrough', value: 'architecture' },
                    { label: 'Enterprise Security', value: 'security' },
                    { label: 'Custom Pricing', value: 'pricing' },
                ],
            }),
            {
                ...createDefaultElement('Button', config, { button_text: 'Confirm Booking', button_alignment: 'right' }),
                grid_item_size: 12,
            },
        ],
    },
    {
        id: 'patient_intake',
        name: 'Patient Intake',
        category: 'Healthcare',
        description: 'Medical intake with DOB, emergency contact & consent',
        title: 'New Patient Intake Form',
        subtitle: 'Please complete your personal and medical history details prior to your visit.',
        build: (config) => [
            createDefaultElement('TextField', config, { label: 'First Name', name: 'first_name', required: true }),
            createDefaultElement('TextField', config, { label: 'Last Name', name: 'last_name', required: true }),
            createDefaultElement('DatePicker', config, { label: 'Date of Birth', name: 'dob', required: true }),
            createDefaultElement('PhoneInput', config, { label: 'Mobile Number', name: 'mobile_number', required: true }),
            createDefaultElement('TextField', config, { label: 'Emergency Contact Name', name: 'emergency_contact', required: true }),
            createDefaultElement('PhoneInput', config, { label: 'Emergency Phone', name: 'emergency_phone', required: true }),
            {
                ...createDefaultElement('Textarea', config, { label: 'Known Allergies & Medications', name: 'medical_notes', placeholder: 'List any allergies, chronic conditions, or current medications...' }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('CheckboxWithLabel', config, { label: 'I confirm the information provided is accurate and consent to treatment', name: 'patient_consent', required: true }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Button', config, { button_text: 'Submit Intake Form', button_color: 'success', button_alignment: 'right' }),
                grid_item_size: 12,
            },
        ],
    },
    {
        id: 'newsletter',
        name: 'Newsletter & Preferences',
        category: 'Marketing',
        description: 'Email digest signup with frequency & topic preferences',
        title: 'Weekly Engineering Digest',
        subtitle: 'Curated UI patterns, release notes, and frontend deep dives delivered to your inbox.',
        build: (config) => [
            {
                ...createDefaultElement('InputGroupLeft', config, { label: 'Email Address', name: 'subscriber_email', type: 'email', placeholder: 'alex@studio.dev', required: true, icon: true, iconName: 'mail' }),
                grid_item_size: 12,
            },
            createDefaultElement('Select', config, {
                label: 'Digest Frequency',
                name: 'frequency',
                options: [
                    { label: 'Weekly Summary', value: 'weekly' },
                    { label: 'Bi-Weekly', value: 'biweekly' },
                    { label: 'Monthly Roundup', value: 'monthly' },
                ],
            }),
            createDefaultElement('RadioGroupWithLabel', config, {
                label: 'Preferred Format',
                name: 'format',
                radio_group_row: true,
                options: [
                    { label: 'HTML Rich', value: 'html' },
                    { label: 'Plain Text', value: 'text' },
                ],
            }),
            {
                ...createDefaultElement('SwitchWithLabel', config, { label: 'Also send occasional workshop & event invitations', name: 'event_invites', defaultChecked: false }),
                grid_item_size: 12,
            },
            {
                ...createDefaultElement('Button', config, { button_text: 'Subscribe Now', button_color: 'primary', button_full_width: true, button_alignment: 'center' }),
                grid_item_size: 12,
            },
        ],
    },
];
