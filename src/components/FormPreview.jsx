import React, { useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Tab,
    Tabs,
    Typography,
    useColorScheme,
} from '@mui/material';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';

export const CodePanel = ({ code, schemaJson, onNotify }) => {
    const { mode } = useColorScheme();
    const [tab, setTab] = useState(0);
    const [copied, setCopied] = useState(false);

    const activeContent = tab === 0 ? code : schemaJson;
    const filename = tab === 0 ? 'GeneratedForm.jsx' : 'form-schema.json';

    const handleCopy = async () => {
        await navigator.clipboard.writeText(activeContent);
        setCopied(true);
        onNotify?.('Copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const blob = new Blob([activeContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        onNotify?.(`Downloaded ${filename}`);
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'stretch', sm: 'center' }}
                justifyContent="space-between"
                spacing={1}
                sx={{ px: 2, py: 1, borderBottom: 1, borderColor: 'divider' }}
            >
                <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ minHeight: 40 }}>
                    <Tab label="React + MUI v9 (.jsx)" sx={{ minHeight: 40, textTransform: 'none', fontWeight: 600 }} />
                    <Tab label="Form Schema (.json)" sx={{ minHeight: 40, textTransform: 'none', fontWeight: 600 }} />
                </Tabs>
                <Stack direction="row" spacing={1}>
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<DownloadRoundedIcon />}
                        onClick={handleDownload}
                    >
                        Download
                    </Button>
                    <Button
                        size="small"
                        startIcon={copied ? <CheckRoundedIcon /> : <ContentCopyRoundedIcon />}
                        onClick={handleCopy}
                    >
                        {copied ? 'Copied' : 'Copy Code'}
                    </Button>
                </Stack>
            </Stack>
            <Box sx={{ flex: 1, overflow: 'auto' }}>
                <CodeMirror
                    value={activeContent}
                    readOnly
                    theme={mode === 'dark' ? 'dark' : 'light'}
                    height="100%"
                    extensions={[javascript({ jsx: true })]}
                />
            </Box>
        </Box>
    );
};

export default function FormPreview({ open, onClose, code, schemaJson, onNotify }) {
    return (
        <Dialog open={open} onClose={onClose} scroll="paper" maxWidth="lg" fullWidth>
            <DialogTitle sx={{ pb: 1 }}>
                <Typography variant="h6" fontWeight={700}>
                    Export MUI v9 Form Code
                </Typography>
            </DialogTitle>
            <DialogContent dividers sx={{ p: 0, height: '70vh', display: 'flex', flexDirection: 'column' }}>
                <CodePanel code={code} schemaJson={schemaJson} onNotify={onNotify} />
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 1.5 }}>
                <Button onClick={onClose} variant="outlined" color="inherit">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
}
