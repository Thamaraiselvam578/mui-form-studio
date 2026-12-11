import React, { useState } from 'react';
import {
    Box,
    Button,
    Chip,
    Grid,
    IconButton,
    Paper,
    Stack,
    Tooltip,
    Typography,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import SortableList, { SortableItem } from 'react-easy-sort';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import DataObjectRoundedIcon from '@mui/icons-material/DataObjectRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';

import { elementActions } from '../redux/reducers/elements-slice';
import { configActions } from '../redux/reducers/configuration-slice';
import {
    COMPONENT_CATALOG,
    FORM_TEMPLATES,
    createDefaultElement,
} from '../constants/formComponents';
import FieldRenderer from './FieldRenderer';

const VIEWPORT_WIDTHS = {
    desktop: '100%',
    tablet: 768,
    mobile: 400,
};

const isPaletteDrag = (e) => {
    const types = Array.from(e.dataTransfer?.types || []);
    return types.some((t) => t.toLowerCase() === 'component');
};

const Canvas = ({
    selectedCompId,
    setSelectedComponent,
    viewport = 'desktop',
    onOpenJsonImport,
    onNotify,
}) => {
    const dispatch = useDispatch();
    const configurations = useSelector((state) => state.configuration);
    const elements = useSelector((state) => state.elements.items);
    const [draggingOver, setDraggingOver] = useState(false);
    const [dropTarget, setDropTarget] = useState(null); // { index: number, position: 'before' | 'after' }

    const insertComponentAt = (componentName, insertIndex) => {
        const catalogItem = COMPONENT_CATALOG.find((item) => item.name === componentName);
        if (!catalogItem) return;

        const newElement = createDefaultElement(catalogItem.name, configurations);
        dispatch(
            elementActions.insertElement({
                element: newElement,
                index: insertIndex,
            })
        );
        setSelectedComponent(newElement);
        onNotify?.(`Inserted ${catalogItem.title}`);
    };

    const handleCanvasDragOver = (e) => {
        if (!isPaletteDrag(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        if (!draggingOver) setDraggingOver(true);
    };

    const handleCanvasDragLeave = (e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
            setDraggingOver(false);
            setDropTarget(null);
        }
    };

    const handleCanvasDrop = (e) => {
        if (!isPaletteDrag(e)) return;
        e.preventDefault();
        const componentName = e.dataTransfer.getData('component');
        const targetIndex = dropTarget
            ? dropTarget.position === 'before'
                ? dropTarget.index
                : dropTarget.index + 1
            : elements.length;

        setDraggingOver(false);
        setDropTarget(null);

        if (componentName) {
            insertComponentAt(componentName, targetIndex);
        }
    };

    const handleCardDragOver = (e, index, element) => {
        if (!isPaletteDrag(e)) return;
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = 'copy';
        if (!draggingOver) setDraggingOver(true);

        const rect = e.currentTarget.getBoundingClientRect();
        const isHorizontalSplit = configurations.grid && (element.grid_item_size || 6) < 12;
        const position = isHorizontalSplit
            ? e.clientX - rect.left < rect.width / 2
                ? 'before'
                : 'after'
            : e.clientY - rect.top < rect.height / 2
                ? 'before'
                : 'after';

        if (!dropTarget || dropTarget.index !== index || dropTarget.position !== position) {
            setDropTarget({ index, position });
        }
    };

    const handleCardDrop = (e, index, element) => {
        if (!isPaletteDrag(e)) return;
        e.preventDefault();
        e.stopPropagation();
        const componentName = e.dataTransfer.getData('component');

        const rect = e.currentTarget.getBoundingClientRect();
        const isHorizontalSplit = configurations.grid && (element.grid_item_size || 6) < 12;
        const position = isHorizontalSplit
            ? e.clientX - rect.left < rect.width / 2
                ? 'before'
                : 'after'
            : e.clientY - rect.top < rect.height / 2
                ? 'before'
                : 'after';

        const insertIndex = position === 'before' ? index : index + 1;
        setDraggingOver(false);
        setDropTarget(null);

        if (componentName) {
            insertComponentAt(componentName, insertIndex);
        }
    };

    const onSortEnd = (oldIndex, newIndex) => {
        if (oldIndex === newIndex) return;
        const nodes = [...elements];
        const [removed] = nodes.splice(oldIndex, 1);
        nodes.splice(newIndex, 0, removed);
        dispatch(elementActions.orderElements(nodes));
    };

    const handleApplyTemplate = (template) => {
        const items = template.build(configurations);
        dispatch(elementActions.setElements(items));
        dispatch(
            configActions.setConfig({
                form_title: template.title,
                form_subtitle: template.subtitle,
            })
        );
        setSelectedComponent(null);
        onNotify?.(`Loaded "${template.name}" template`);
    };

    const renderDropIndicator = (element, index) => {
        if (!draggingOver || dropTarget?.index !== index) return null;
        const isHorizontalSplit = configurations.grid && (element.grid_item_size || 6) < 12;
        const isBefore = dropTarget.position === 'before';

        if (isHorizontalSplit) {
            return (
                <Box
                    sx={{
                        position: 'absolute',
                        top: 4,
                        bottom: 4,
                        [isBefore ? 'left' : 'right']: -10,
                        width: 4,
                        borderRadius: 99,
                        bgcolor: 'primary.main',
                        boxShadow: '0 0 0 3px rgba(79, 70, 229, 0.22)',
                        zIndex: 5,
                        pointerEvents: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Chip
                        size="small"
                        color="primary"
                        icon={<AddRoundedIcon sx={{ fontSize: 14 }} />}
                        label="Drop"
                        sx={{
                            height: 20,
                            fontSize: 10,
                            fontWeight: 700,
                            '& .MuiChip-label': { px: 0.6 },
                            '& .MuiChip-icon': { ml: 0.4, mr: -0.2 },
                        }}
                    />
                </Box>
            );
        }

        return (
            <Box
                sx={{
                    position: 'absolute',
                    left: 8,
                    right: 8,
                    [isBefore ? 'top' : 'bottom']: -10,
                    height: 4,
                    borderRadius: 99,
                    bgcolor: 'primary.main',
                    boxShadow: '0 0 0 3px rgba(79, 70, 229, 0.22)',
                    zIndex: 5,
                    pointerEvents: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Chip
                    size="small"
                    color="primary"
                    icon={<AddRoundedIcon sx={{ fontSize: 14 }} />}
                    label="Drop here"
                    sx={{
                        height: 20,
                        fontSize: 10.5,
                        fontWeight: 700,
                        '& .MuiChip-label': { px: 0.75 },
                    }}
                />
            </Box>
        );
    };

    const renderElementCard = (element, index) => {
        const isSelected = selectedCompId === element.id;

        return (
            <Paper
                id={element.id}
                onClick={(e) => {
                    e.stopPropagation();
                    setSelectedComponent(element);
                }}
                onDragOver={(e) => handleCardDragOver(e, index, element)}
                onDrop={(e) => handleCardDrop(e, index, element)}
                sx={{
                    p: 1.75,
                    pt: 2.25,
                    borderRadius: 2.5,
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'all 0.16s ease',
                    border: '2px solid',
                    borderColor: isSelected ? 'primary.main' : 'transparent',
                    bgcolor: isSelected ? 'action.selected' : 'background.paper',
                    '&:hover': {
                        borderColor: isSelected ? 'primary.main' : 'divider',
                        '& .field-toolbar': {
                            opacity: 1,
                            transform: 'translateY(0)',
                            pointerEvents: 'auto',
                        },
                    },
                }}
            >
                {renderDropIndicator(element, index)}

                <Stack
                    direction="row"
                    alignItems="center"
                    spacing={0.5}
                    className="field-toolbar"
                    onClick={(e) => e.stopPropagation()}
                    sx={{
                        position: 'absolute',
                        top: -13,
                        right: 10,
                        zIndex: 3,
                        px: 0.75,
                        py: 0.25,
                        borderRadius: 99,
                        bgcolor: 'background.paper',
                        border: 1,
                        borderColor: isSelected ? 'primary.main' : 'divider',
                        boxShadow: 2,
                        opacity: isSelected ? 1 : 0,
                        transform: isSelected ? 'translateY(0)' : 'translateY(4px)',
                        pointerEvents: isSelected ? 'auto' : 'none',
                        transition: 'all 0.15s ease',
                    }}
                >
                    <DragIndicatorRoundedIcon sx={{ fontSize: 15, color: 'text.disabled', cursor: 'grab' }} />
                    <Chip
                        size="small"
                        label={
                            configurations.grid
                                ? `${element.component} • ${element.grid_item_size}/12`
                                : element.component
                        }
                        sx={{
                            height: 20,
                            fontSize: 10.5,
                            fontWeight: 600,
                            '& .MuiChip-label': { px: 0.75 },
                        }}
                    />
                    <Tooltip title="Move Up">
                        <span>
                            <IconButton
                                size="small"
                                disabled={index === 0}
                                onClick={() =>
                                    dispatch(elementActions.moveElement({ id: element.id, direction: 'up' }))
                                }
                                sx={{ p: 0.35 }}
                            >
                                <ArrowUpwardRoundedIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Move Down">
                        <span>
                            <IconButton
                                size="small"
                                disabled={index === elements.length - 1}
                                onClick={() =>
                                    dispatch(elementActions.moveElement({ id: element.id, direction: 'down' }))
                                }
                                sx={{ p: 0.35 }}
                            >
                                <ArrowDownwardRoundedIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Duplicate">
                        <IconButton
                            size="small"
                            onClick={() => {
                                dispatch(elementActions.duplicateElement(element.id));
                                onNotify?.('Field duplicated');
                            }}
                            sx={{ p: 0.35 }}
                        >
                            <ContentCopyRoundedIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                        <IconButton
                            size="small"
                            color="error"
                            onClick={() => {
                                if (isSelected) setSelectedComponent(null);
                                dispatch(elementActions.removeElement(element.id));
                            }}
                            sx={{ p: 0.35 }}
                        >
                            <DeleteOutlineRoundedIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                    </Tooltip>
                </Stack>

                <Box sx={{ pointerEvents: 'none' }}>
                    <FieldRenderer element={element} interactive={false} />
                </Box>
            </Paper>
        );
    };

    const formContent = (
        <Box>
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

            <SortableList onSortEnd={onSortEnd} allowDrag draggedItemClassName="drag-item">
                {configurations.grid ? (
                    <Grid container spacing={configurations.spacing || 2}>
                        {elements.map((element, index) => (
                            <SortableItem key={element.id}>
                                <Grid size={{ xs: 12, sm: element.grid_item_size || 6 }}>
                                    {renderElementCard(element, index)}
                                </Grid>
                            </SortableItem>
                        ))}
                    </Grid>
                ) : (
                    <Stack spacing={configurations.spacing || 2}>
                        {elements.map((element, index) => (
                            <SortableItem key={element.id}>
                                <Box>{renderElementCard(element, index)}</Box>
                            </SortableItem>
                        ))}
                    </Stack>
                )}
            </SortableList>

            {/* Explicit trailing drop bar when dragging over canvas */}
            {draggingOver && (
                <Box
                    onDragOver={(e) => {
                        if (!isPaletteDrag(e)) return;
                        e.preventDefault();
                        e.stopPropagation();
                        setDropTarget({ index: elements.length - 1, position: 'after' });
                    }}
                    onDrop={(e) => {
                        if (!isPaletteDrag(e)) return;
                        e.preventDefault();
                        e.stopPropagation();
                        const componentName = e.dataTransfer.getData('component');
                        setDraggingOver(false);
                        setDropTarget(null);
                        if (componentName) insertComponentAt(componentName, elements.length);
                    }}
                    sx={{
                        mt: 2.5,
                        py: 1.5,
                        borderRadius: 2,
                        border: '2px dashed',
                        borderColor:
                            dropTarget?.index === elements.length - 1 && dropTarget?.position === 'after'
                                ? 'primary.main'
                                : 'divider',
                        bgcolor:
                            dropTarget?.index === elements.length - 1 && dropTarget?.position === 'after'
                                ? 'action.selected'
                                : 'transparent',
                        textAlign: 'center',
                        transition: 'all 0.15s ease',
                    }}
                >
                    <Typography variant="caption" fontWeight={600} color="text.secondary">
                        Drop here to append at end — or hover between any two fields to insert
                    </Typography>
                </Box>
            )}
        </Box>
    );

    return (
        <Box
            className="studio-canvas-grid"
            onClick={() => setSelectedComponent(null)}
            sx={{
                flex: 1,
                height: '100%',
                overflowY: 'auto',
                p: { xs: 2, md: 3.5 },
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
            }}
        >
            <Box
                sx={{
                    width: '100%',
                    maxWidth: VIEWPORT_WIDTHS[viewport] || '100%',
                    transition: 'max-width 0.25s ease',
                    mx: 'auto',
                }}
            >
                <Paper
                    onDragOver={handleCanvasDragOver}
                    onDragLeave={handleCanvasDragLeave}
                    onDrop={handleCanvasDrop}
                    sx={{
                        minHeight: 'calc(100vh - 124px)',
                        p: { xs: 2, sm: 3.5 },
                        borderRadius: 3,
                        border: '2px dashed',
                        borderColor: draggingOver ? 'primary.main' : 'divider',
                        bgcolor: draggingOver
                            ? 'action.hover'
                            : configurations.background
                                ? 'background.paper'
                                : 'transparent',
                        boxShadow: configurations.background
                            ? '0 10px 30px -10px rgba(15, 23, 42, 0.08)'
                            : 'none',
                        transition: 'border-color 0.15s ease, background-color 0.15s ease',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    {elements.length > 0 ? (
                        formContent
                    ) : (
                        <Stack
                            spacing={3}
                            alignItems="center"
                            justifyContent="center"
                            sx={{ flex: 1, py: 3, textAlign: 'center' }}
                        >
                            <Box
                                sx={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 3,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    bgcolor: 'action.selected',
                                    color: 'primary.main',
                                }}
                            >
                                <AddCircleOutlineRoundedIcon sx={{ fontSize: 32 }} />
                            </Box>
                            <Box sx={{ maxWidth: 460 }}>
                                <Typography variant="h6" fontWeight={700} gutterBottom>
                                    Drop components here to build your form
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Drag any field from the left palette (including directly between existing fields),
                                    or start from a ready-made template or JSON schema.
                                </Typography>
                            </Box>

                            <Stack direction="row" spacing={1.5} flexWrap="wrap" justifyContent="center">
                                <Button
                                    variant="outlined"
                                    startIcon={<DataObjectRoundedIcon />}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenJsonImport?.();
                                    }}
                                >
                                    Import from JSON
                                </Button>
                            </Stack>

                            <Box sx={{ width: '100%', maxWidth: 760, pt: 1 }}>
                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="center"
                                    spacing={0.75}
                                    sx={{ mb: 1.5 }}
                                >
                                    <AutoAwesomeRoundedIcon fontSize="small" color="primary" />
                                    <Typography variant="caption" fontWeight={700} color="text.secondary" letterSpacing="0.06em">
                                        PREDEFINED FORM TEMPLATES ({FORM_TEMPLATES.length})
                                    </Typography>
                                </Stack>
                                <Grid container spacing={1.5}>
                                    {FORM_TEMPLATES.map((tpl) => (
                                        <Grid key={tpl.id} size={{ xs: 12, sm: 6 }}>
                                            <Paper
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleApplyTemplate(tpl);
                                                }}
                                                sx={{
                                                    p: 1.75,
                                                    textAlign: 'left',
                                                    cursor: 'pointer',
                                                    height: '100%',
                                                    transition: 'all 0.15s ease',
                                                    '&:hover': {
                                                        borderColor: 'primary.main',
                                                        bgcolor: 'action.hover',
                                                        transform: 'translateY(-2px)',
                                                    },
                                                }}
                                            >
                                                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 0.5 }}>
                                                    <Typography variant="subtitle2" fontWeight={700}>
                                                        {tpl.name}
                                                    </Typography>
                                                    {tpl.category && (
                                                        <Chip
                                                            size="small"
                                                            label={tpl.category}
                                                            variant="outlined"
                                                            sx={{ height: 20, fontSize: 10.5 }}
                                                        />
                                                    )}
                                                </Stack>
                                                <Typography variant="caption" color="text.secondary">
                                                    {tpl.description}
                                                </Typography>
                                            </Paper>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Box>
                        </Stack>
                    )}
                </Paper>
            </Box>
        </Box>
    );
};

export default Canvas;
