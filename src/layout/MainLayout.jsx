import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Alert,
    AppBar,
    Box,
    Button,
    Chip,
    Divider,
    Drawer,
    IconButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Paper,
    Snackbar,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Toolbar,
    Tooltip,
    Typography,
    useColorScheme,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import DesignServicesRoundedIcon from '@mui/icons-material/DesignServicesRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import UndoRoundedIcon from '@mui/icons-material/UndoRounded';
import RedoRoundedIcon from '@mui/icons-material/RedoRounded';
import LaptopMacRoundedIcon from '@mui/icons-material/LaptopMacRounded';
import TabletMacRoundedIcon from '@mui/icons-material/TabletMacRounded';
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import DataObjectRoundedIcon from '@mui/icons-material/DataObjectRounded';
import DeleteSweepRoundedIcon from '@mui/icons-material/DeleteSweepRounded';
import WidgetsRoundedIcon from '@mui/icons-material/WidgetsRounded';
import ViewSidebarOutlinedIcon from '@mui/icons-material/ViewSidebarOutlined';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';

import Components from '@components/Components';
import Canvas from '../components/Canvas';
import Configuration from '../components/Configuration';
import FormPreview, { CodePanel } from '../components/FormPreview';
import UploadTextEditor from '../components/UploadTextEditor';
import LiveFormPreview from '../components/LiveFormPreview';
import { elementActions } from '../redux/reducers/elements-slice';
import { configActions } from '../redux/reducers/configuration-slice';
import { FORM_TEMPLATES } from '../constants/formComponents';
import { generateJsonSchema, generateReactMuiCode } from '../utils/codeGenerator';

const MainLayout = () => {
    const dispatch = useDispatch();
    const { mode, setMode } = useColorScheme();

    const elementsState = useSelector((state) => state.elements);
    const elements = elementsState.items;
    const canUndo = elementsState.past.length > 0;
    const canRedo = elementsState.future.length > 0;
    const configurations = useSelector((state) => state.configuration);

    const [workspaceMode, setWorkspaceMode] = useState('design');
    const [viewport, setViewport] = useState('desktop');
    const [selectedComponent, setSelectedComponent] = useState(null);
    const [jsonModalOpen, setJsonModalOpen] = useState(false);
    const [codeModalOpen, setCodeModalOpen] = useState(false);
    const [templateAnchor, setTemplateAnchor] = useState(null);
    const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
    const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
    const [toast, setToast] = useState({ open: false, message: '' });

    const notify = useCallback((message) => {
        setToast({ open: true, message });
    }, []);

    const generatedCode = useMemo(
        () => generateReactMuiCode(elements, configurations),
        [elements, configurations]
    );

    const schemaJson = useMemo(
        () => generateJsonSchema(elements, configurations),
        [elements, configurations]
    );

    // Keyboard shortcuts for Undo / Redo
    useEffect(() => {
        const handleKeyDown = (e) => {
            const tag = document.activeElement?.tagName?.toLowerCase();
            if (tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable) {
                return;
            }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    if (canRedo) dispatch(elementActions.redo());
                } else {
                    if (canUndo) dispatch(elementActions.undo());
                }
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                if (canRedo) dispatch(elementActions.redo());
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [canUndo, canRedo, dispatch]);

    const handleLoadTemplate = (template) => {
        const items = template.build(configurations);
        dispatch(elementActions.setElements(items));
        dispatch(
            configActions.setConfig({
                form_title: template.title,
                form_subtitle: template.subtitle,
            })
        );
        setSelectedComponent(null);
        setTemplateAnchor(null);
        notify(`Loaded "${template.name}" template`);
    };

    const handleClearCanvas = () => {
        dispatch(elementActions.clearElements());
        dispatch(configActions.setConfig({ form_title: '', form_subtitle: '' }));
        setSelectedComponent(null);
        setTemplateAnchor(null);
        notify('Canvas cleared');
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', bgcolor: 'background.default' }}>
            <AppBar
                position="static"
                color="inherit"
                elevation={0}
                sx={{
                    borderBottom: 1,
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    zIndex: 10,
                }}
            >
                <Toolbar variant="dense" sx={{ minHeight: 58, gap: 1.5, justifyContent: 'space-between', flexWrap: 'wrap', py: 0.75 }}>
                    {/* Left Brand */}
                    <Stack direction="row" alignItems="center" spacing={1.25}>
                        {workspaceMode === 'design' && (
                            <IconButton
                                size="small"
                                onClick={() => setMobilePaletteOpen(true)}
                                sx={{ display: { xs: 'inline-flex', md: 'none' } }}
                            >
                                <ViewSidebarOutlinedIcon fontSize="small" />
                            </IconButton>
                        )}
                        <Box
                            sx={{
                                width: 34,
                                height: 34,
                                borderRadius: 2,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: 'primary.main',
                                color: 'primary.contrastText',
                            }}
                        >
                            <WidgetsRoundedIcon fontSize="small" />
                        </Box>
                        <Box>
                            <Stack direction="row" alignItems="center" spacing={0.75}>
                                <Typography variant="subtitle1" fontWeight={700} lineHeight={1.1}>
                                    Form Studio
                                </Typography>
                                <Chip
                                    label="MUI v9"
                                    size="small"
                                    color="primary"
                                    sx={{ height: 20, fontSize: 10.5, fontWeight: 700 }}
                                />
                            </Stack>
                            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                                {elements.length} {elements.length === 1 ? 'field' : 'fields'}
                            </Typography>
                        </Box>
                    </Stack>

                    {/* Center Workspace & Viewport Controls */}
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                        <ToggleButtonGroup
                            size="small"
                            exclusive
                            value={workspaceMode}
                            onChange={(_, val) => val && setWorkspaceMode(val)}
                        >
                            <ToggleButton value="design" sx={{ px: 1.5, gap: 0.75, textTransform: 'none', fontWeight: 600 }}>
                                <DesignServicesRoundedIcon sx={{ fontSize: 17 }} />
                                Design
                            </ToggleButton>
                            <ToggleButton value="preview" sx={{ px: 1.5, gap: 0.75, textTransform: 'none', fontWeight: 600 }}>
                                <PlayArrowRoundedIcon sx={{ fontSize: 18 }} />
                                Preview
                            </ToggleButton>
                            <ToggleButton value="code" sx={{ px: 1.5, gap: 0.75, textTransform: 'none', fontWeight: 600 }}>
                                <CodeRoundedIcon sx={{ fontSize: 17 }} />
                                Code
                            </ToggleButton>
                        </ToggleButtonGroup>

                        {workspaceMode !== 'code' && (
                            <ToggleButtonGroup
                                size="small"
                                exclusive
                                value={viewport}
                                onChange={(_, val) => val && setViewport(val)}
                                sx={{ display: { xs: 'none', md: 'inline-flex' } }}
                            >
                                <ToggleButton value="desktop" aria-label="Desktop Width">
                                    <Tooltip title="Desktop Width">
                                        <Box component="span" sx={{ display: 'inline-flex' }}>
                                            <LaptopMacRoundedIcon sx={{ fontSize: 18 }} />
                                        </Box>
                                    </Tooltip>
                                </ToggleButton>
                                <ToggleButton value="tablet" aria-label="Tablet Width (768px)">
                                    <Tooltip title="Tablet Width (768px)">
                                        <Box component="span" sx={{ display: 'inline-flex' }}>
                                            <TabletMacRoundedIcon sx={{ fontSize: 18 }} />
                                        </Box>
                                    </Tooltip>
                                </ToggleButton>
                                <ToggleButton value="mobile" aria-label="Mobile Width (400px)">
                                    <Tooltip title="Mobile Width (400px)">
                                        <Box component="span" sx={{ display: 'inline-flex' }}>
                                            <PhoneIphoneRoundedIcon sx={{ fontSize: 18 }} />
                                        </Box>
                                    </Tooltip>
                                </ToggleButton>
                            </ToggleButtonGroup>
                        )}
                    </Stack>

                    {/* Right Actions */}
                    <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Tooltip title="Undo (Ctrl+Z)">
                            <span>
                                <IconButton
                                    size="small"
                                    disabled={!canUndo}
                                    onClick={() => dispatch(elementActions.undo())}
                                >
                                    <UndoRoundedIcon fontSize="small" />
                                </IconButton>
                            </span>
                        </Tooltip>
                        <Tooltip title="Redo (Ctrl+Y)">
                            <span>
                                <IconButton
                                    size="small"
                                    disabled={!canRedo}
                                    onClick={() => dispatch(elementActions.redo())}
                                >
                                    <RedoRoundedIcon fontSize="small" />
                                </IconButton>
                            </span>
                        </Tooltip>

                        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

                        <Button
                            size="small"
                            variant="outlined"
                            color="inherit"
                            startIcon={<AutoAwesomeRoundedIcon />}
                            onClick={(e) => setTemplateAnchor(e.currentTarget)}
                            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                        >
                            Templates
                        </Button>

                        <Button
                            size="small"
                            variant="outlined"
                            color="inherit"
                            startIcon={<DataObjectRoundedIcon />}
                            onClick={() => setJsonModalOpen(true)}
                            sx={{ display: { xs: 'none', md: 'inline-flex' } }}
                        >
                            Import JSON
                        </Button>

                        <Button
                            size="small"
                            startIcon={<CodeRoundedIcon />}
                            onClick={() => setCodeModalOpen(true)}
                        >
                            Export
                        </Button>

                        <Tooltip title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                            <IconButton
                                size="small"
                                onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
                            >
                                {mode === 'dark' ? <LightModeRoundedIcon fontSize="small" /> : <DarkModeRoundedIcon fontSize="small" />}
                            </IconButton>
                        </Tooltip>
                        {workspaceMode === 'design' && (
                            <IconButton
                                size="small"
                                onClick={() => setMobileInspectorOpen(true)}
                                sx={{ display: { xs: 'inline-flex', md: 'none' } }}
                            >
                                <TuneRoundedIcon fontSize="small" />
                            </IconButton>
                        )}
                    </Stack>
                </Toolbar>
            </AppBar>

            {/* Templates Menu */}
            <Menu
                anchorEl={templateAnchor}
                open={Boolean(templateAnchor)}
                onClose={() => setTemplateAnchor(null)}
                slotProps={{ paper: { sx: { width: 330, maxHeight: 440, mt: 1 } } }}
            >
                {FORM_TEMPLATES.map((tpl) => (
                    <MenuItem key={tpl.id} onClick={() => handleLoadTemplate(tpl)} sx={{ py: 1 }}>
                        <ListItemIcon>
                            <AutoAwesomeRoundedIcon fontSize="small" color="primary" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                                    <Typography variant="body2" fontWeight={600} noWrap>
                                        {tpl.name}
                                    </Typography>
                                    {tpl.category && (
                                        <Chip
                                            size="small"
                                            label={tpl.category}
                                            variant="outlined"
                                            sx={{ height: 18, fontSize: 10, '& .MuiChip-label': { px: 0.75 } }}
                                        />
                                    )}
                                </Stack>
                            }
                            secondary={tpl.description}
                            slotProps={{
                                secondary: { variant: 'caption', noWrap: true },
                            }}
                        />
                    </MenuItem>
                ))}
                <Divider />
                <MenuItem onClick={handleClearCanvas} disabled={elements.length === 0}>
                    <ListItemIcon>
                        <DeleteSweepRoundedIcon fontSize="small" color="error" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Clear Canvas"
                        slotProps={{ primary: { variant: 'body2', color: 'error.main', fontWeight: 600 } }}
                    />
                </MenuItem>
            </Menu>

            {/* Main Workspace Body */}
            <Box sx={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden', flexDirection: { xs: 'column', md: 'row' } }}>
                {workspaceMode === 'design' && (
                    <>
                        <Box sx={{ display: { xs: 'none', md: 'block' }, height: '100%' }}>
                            <Components onSelectElement={(el) => setSelectedComponent(el)} />
                        </Box>
                        <Canvas
                            selectedCompId={selectedComponent?.id || null}
                            setSelectedComponent={setSelectedComponent}
                            viewport={viewport}
                            onOpenJsonImport={() => setJsonModalOpen(true)}
                            onNotify={notify}
                        />
                        <Box sx={{ display: { xs: 'none', md: 'block' }, height: '100%' }}>
                            <Configuration
                                selectedComponent={selectedComponent}
                                setSelectedComponent={setSelectedComponent}
                                onNotify={notify}
                            />
                        </Box>
                    </>
                )}

                {workspaceMode === 'preview' && (
                    <LiveFormPreview
                        viewport={viewport}
                        onSwitchToDesign={() => setWorkspaceMode('design')}
                    />
                )}

                {workspaceMode === 'code' && (
                    <Box sx={{ flex: 1, p: { xs: 1.5, md: 3 }, display: 'flex', minHeight: 0 }}>
                        <Paper sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
                            <CodePanel code={generatedCode} schemaJson={schemaJson} onNotify={notify} />
                        </Paper>
                    </Box>
                )}
            </Box>

            <FormPreview
                open={codeModalOpen}
                onClose={() => setCodeModalOpen(false)}
                code={generatedCode}
                schemaJson={schemaJson}
                onNotify={notify}
            />

            <UploadTextEditor
                open={jsonModalOpen}
                onClose={() => setJsonModalOpen(false)}
                onNotify={notify}
            />

            <Drawer
                anchor="left"
                open={mobilePaletteOpen}
                onClose={() => setMobilePaletteOpen(false)}
                sx={{ display: { xs: 'block', md: 'none' } }}
            >
                <Box sx={{ width: 290, height: '100%' }}>
                    <Components
                        onSelectElement={(el) => {
                            setSelectedComponent(el);
                            setMobilePaletteOpen(false);
                        }}
                    />
                </Box>
            </Drawer>

            <Drawer
                anchor="right"
                open={mobileInspectorOpen}
                onClose={() => setMobileInspectorOpen(false)}
                sx={{ display: { xs: 'block', md: 'none' } }}
            >
                <Box sx={{ width: 320, height: '100%' }}>
                    <Configuration
                        selectedComponent={selectedComponent}
                        setSelectedComponent={setSelectedComponent}
                        onNotify={notify}
                    />
                </Box>
            </Drawer>

            <Snackbar
                open={toast.open}
                autoHideDuration={2400}
                onClose={() => setToast((prev) => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setToast((prev) => ({ ...prev, open: false }))}
                    severity="success"
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {toast.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default MainLayout;
