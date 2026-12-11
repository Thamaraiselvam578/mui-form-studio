import React, { useMemo, useState } from 'react';
import {
    Box,
    Chip,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import TextFieldsRoundedIcon from '@mui/icons-material/TextFieldsRounded';
import NotesRoundedIcon from '@mui/icons-material/NotesRounded';
import ArrowDropDownCircleOutlinedIcon from '@mui/icons-material/ArrowDropDownCircleOutlined';
import ManageSearchRoundedIcon from '@mui/icons-material/ManageSearchRounded';
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined';
import ToggleOnOutlinedIcon from '@mui/icons-material/ToggleOnOutlined';
import RadioButtonCheckedOutlinedIcon from '@mui/icons-material/RadioButtonCheckedOutlined';
import InputRoundedIcon from '@mui/icons-material/InputRounded';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import LinearScaleRoundedIcon from '@mui/icons-material/LinearScaleRounded';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import TitleRoundedIcon from '@mui/icons-material/TitleRounded';
import SubjectRoundedIcon from '@mui/icons-material/SubjectRounded';
import HorizontalRuleRoundedIcon from '@mui/icons-material/HorizontalRuleRounded';
import SmartButtonRoundedIcon from '@mui/icons-material/SmartButtonRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';

import { elementActions } from '../redux/reducers/elements-slice';
import {
    COMPONENT_CATALOG,
    COMPONENT_CATEGORIES,
    createDefaultElement,
} from '../constants/formComponents';

const PALETTE_ICONS = {
    text: TextFieldsRoundedIcon,
    textarea: NotesRoundedIcon,
    select: ArrowDropDownCircleOutlinedIcon,
    autocomplete: ManageSearchRoundedIcon,
    checkbox: CheckBoxOutlinedIcon,
    switch: ToggleOnOutlinedIcon,
    radio: RadioButtonCheckedOutlinedIcon,
    prefix: InputRoundedIcon,
    suffix: InputRoundedIcon,
    date: CalendarMonthOutlinedIcon,
    time: AccessTimeOutlinedIcon,
    phone: PhoneOutlinedIcon,
    slider: LinearScaleRoundedIcon,
    rating: StarOutlineRoundedIcon,
    heading: TitleRoundedIcon,
    paragraph: SubjectRoundedIcon,
    divider: HorizontalRuleRoundedIcon,
    button: SmartButtonRoundedIcon,
};

const Components = ({ onSelectElement }) => {
    const dispatch = useDispatch();
    const configurations = useSelector((state) => state.configuration);
    const [search, setSearch] = useState('');

    const filteredByCategory = useMemo(() => {
        const query = search.trim().toLowerCase();
        return COMPONENT_CATEGORIES.map((cat) => {
            const items = COMPONENT_CATALOG.filter(
                (item) =>
                    item.category === cat.id &&
                    (!query ||
                        item.title.toLowerCase().includes(query) ||
                        item.name.toLowerCase().includes(query) ||
                        item.description.toLowerCase().includes(query))
            );
            return { ...cat, items };
        }).filter((cat) => cat.items.length > 0);
    }, [search]);

    const handleDragStart = (e, component) => {
        e.dataTransfer.setData('component', component.name);
        e.dataTransfer.effectAllowed = 'copy';
    };

    const addComponent = (component) => {
        const newElement = createDefaultElement(component.name, configurations);
        dispatch(elementActions.addElement(newElement));
        onSelectElement?.(newElement);
    };

    return (
        <Paper
            sx={{
                height: '100%',
                width: { xs: '100%', md: 284 },
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                borderRadius: 0,
                borderTop: 0,
                borderBottom: 0,
                borderLeft: 0,
            }}
        >
            <Box sx={{ p: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider' }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                        Components
                    </Typography>
                    <Chip label={`${COMPONENT_CATALOG.length}`} size="small" variant="outlined" />
                </Stack>
                <TextField
                    fullWidth
                    size="small"
                    placeholder="Search components..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchRoundedIcon fontSize="small" color="action" />
                                </InputAdornment>
                            ),
                            endAdornment: search ? (
                                <InputAdornment position="end">
                                    <IconButton size="small" onClick={() => setSearch('')}>
                                        <ClearRoundedIcon fontSize="small" />
                                    </IconButton>
                                </InputAdornment>
                            ) : null,
                        },
                    }}
                />
            </Box>

            <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
                {filteredByCategory.length === 0 ? (
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            No components match &ldquo;{search}&rdquo;
                        </Typography>
                    </Box>
                ) : (
                    <Stack spacing={2.25}>
                        {filteredByCategory.map((category) => (
                            <Box key={category.id}>
                                <Typography
                                    variant="overline"
                                    color="text.secondary"
                                    sx={{
                                        px: 0.75,
                                        mb: 0.75,
                                        display: 'block',
                                        fontWeight: 700,
                                        letterSpacing: '0.08em',
                                        fontSize: 11,
                                    }}
                                >
                                    {category.label}
                                </Typography>
                                <Stack spacing={0.85}>
                                    {category.items.map((component) => {
                                        const IconComp = PALETTE_ICONS[component.iconKey] || TextFieldsRoundedIcon;
                                        return (
                                            <Paper
                                                key={component.name}
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, component)}
                                                onClick={() => addComponent(component)}
                                                sx={{
                                                    p: 1.1,
                                                    px: 1.25,
                                                    borderRadius: 2,
                                                    cursor: 'grab',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1.25,
                                                    transition: 'all 0.16s ease',
                                                    '&:hover': {
                                                        borderColor: 'primary.main',
                                                        bgcolor: 'action.hover',
                                                        transform: 'translateY(-1px)',
                                                        '& .add-btn': {
                                                            opacity: 1,
                                                            color: 'primary.main',
                                                        },
                                                    },
                                                    '&:active': {
                                                        cursor: 'grabbing',
                                                    },
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        width: 32,
                                                        height: 32,
                                                        borderRadius: 1.5,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        bgcolor: 'action.selected',
                                                        color: 'primary.main',
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    <IconComp fontSize="small" />
                                                </Box>
                                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                                    <Typography variant="body2" fontWeight={600} noWrap>
                                                        {component.title}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                                                        {component.description}
                                                    </Typography>
                                                </Box>
                                                <Tooltip title="Click to add">
                                                    <IconButton
                                                        size="small"
                                                        className="add-btn"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            addComponent(component);
                                                        }}
                                                        sx={{ opacity: 0.45, transition: 'opacity 0.15s' }}
                                                    >
                                                        <AddRoundedIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <DragIndicatorRoundedIcon
                                                    sx={{ fontSize: 16, color: 'text.disabled', ml: -0.5 }}
                                                />
                                            </Paper>
                                        );
                                    })}
                                </Stack>
                            </Box>
                        ))}
                    </Stack>
                )}
            </Box>
        </Paper>
    );
};

export default Components;
