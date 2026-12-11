# MUI v9 Form Studio

A visual drag-and-drop **React + Material UI (MUI v9)** form builder studio for designing responsive forms, testing live interactive validation, importing JSON schemas, and exporting clean React + MUI v9 JSX code.

## Features

- **MUI v9 Architecture & Theme System**: Built with `@mui/material@^9.6.0` and `@mui/icons-material@^9.6.0`, using `cssVariables`, `colorSchemes` (`light` / `dark`), `useColorScheme()`, `Grid` (`size={{ xs, sm }}`), and `slotProps`.
- **3-Mode Studio Workspace**:
  - **Design**: Drag components from the searchable palette onto the canvas, drop directly **in between existing elements** (edge-aware before/after insertion indicators), reorder via drag-and-drop or Up/Down controls, duplicate, and adjust 12-column grid spans.
  - **Preview**: Interactive `useFormik` live form preview with real-time validation (`required`, `email`, `minLength`, `maxLength`) and a live JSON Values & Errors inspector.
  - **Code**: Live CodeMirror editor showing formatted React + MUI v9 code (`useFormik` or `useState`) alongside the exportable JSON schema, with one-click copy and `.jsx` / `.json` download.
- **21 Built-in Components**:
  - **Text & Inputs**: `TextField`, `Textarea`, `InputGroupLeft`, `InputGroupRight`, `DatePicker`, `TimePicker`, `PhoneInput`
  - **Choices & Toggles**: `Select`, `Autocomplete`, `CheckboxWithLabel`, `Checkbox`, `SwitchWithLabel`, `Switch`, `RadioGroupWithLabel`, `RadioGroup`, `Slider`, `Rating`
  - **Layout & Actions**: `Heading`, `Paragraph`, `Divider`, `Button`
- **10 Predefined Form Templates**:
  - *Contact Us*, *User Registration*, *Sign In*, *Checkout & Shipping*, *Job Application*, *Support Ticket*, *Product Feedback*, *Event Booking*, *Patient Intake*, and *Newsletter & Preferences*.
- **Client-Side JSON / Schema Importer**: Paste JSON, JS object literals with inline type comments (`// checkbox`, `// switch`, `// select`, `// radio`, `// textarea`, `// date`, `// time`, `// phone`, `// rating`, `// slider`), or exported builder schemas to generate or append fields locally in the browser.
- **Responsive Viewport Switcher**: Preview layouts at **Desktop**, **Tablet (`768px`)**, and **Mobile (`400px`)** widths.
- **Undo / Redo & Auto-Persistence**: Up to 40 history steps with `Ctrl+Z` / `Ctrl+Y` (`Ctrl+Shift+Z`) shortcuts and automatic `localStorage` persistence.

## Tech Stack

- **React 19** + **Vite**
- **Material UI v9** (`@mui/material`, `@mui/icons-material`) + **Emotion**
- **Redux Toolkit** & **React Redux**
- **Formik**
- **CodeMirror** (`@uiw/react-codemirror`, `@codemirror/lang-javascript`)
- **react-easy-sort**

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation & Development

```bash
npm install
npm run dev
```

If you upgraded dependencies while a dev server was already running, restart Vite with a clean cache:

```bash
npx vite --force
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `build/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

## JSON Import Example

Open **Import JSON** in the top bar and paste an object with optional inline type hints:

```js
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
}
```

## Project Structure

```text
src/
├── App.jsx                        # MUI v9 ThemeProvider, cssVariables & light/dark colorSchemes
├── main.jsx                       # App entry point with Redux Provider
├── index.css                      # Studio dot-grid canvas & scrollbar styles
├── constants/
│   ├── adornmentIcons.js          # MUI icon registry for input adornments
│   └── formComponents.js          # Component catalog, default factories & 10 templates
├── layout/
│   └── MainLayout.jsx             # Studio AppBar, workspace switcher, templates & drawers
├── components/
│   ├── Components.jsx             # Searchable categorized component palette
│   ├── Canvas.jsx                 # Sortable canvas with drop-between-elements indicators
│   ├── FieldRenderer.jsx          # Unified MUI v9 renderer for canvas & live preview
│   ├── Configuration.jsx          # Tabbed Field / Form settings sidebar
│   ├── ElementConfiguration.jsx   # Live field inspector, options & validation editor
│   ├── LiveFormPreview.jsx        # Interactive Formik preview & state inspector
│   ├── FormPreview.jsx            # Export dialog & CodePanel (.jsx / .json)
│   └── UploadTextEditor.jsx       # Client-side JSON/schema import modal
├── redux/
│   ├── store.js
│   └── reducers/
│       ├── configuration-slice.js # Form settings state + localStorage persistence
│       └── elements-slice.js      # Elements state + undo/redo history stack
└── utils/
    ├── codeGenerator.js           # React + MUI v9 JSX & JSON schema generator
    ├── jsonFormParser.js          # Client-side JSON/JS-with-comments parser
    └── utils.js                   # ID generation & string helpers
```

## Author

- **Thamarai selvam T** (`thamaraiselvam578@gmail.com`)
