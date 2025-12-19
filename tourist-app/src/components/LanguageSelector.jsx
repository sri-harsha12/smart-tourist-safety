import React, { useState } from 'react';
import { IconButton, Menu, MenuItem, Tooltip } from '@mui/material';
import { Translate as TranslateIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

const LanguageSelector = () => {
    const { i18n } = useTranslation();
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
        localStorage.setItem('language', lng);
        handleClose();
    };

    const languages = [
        { code: 'en', name: 'English', flag: '🇬🇧', native: 'English' },
        { code: 'es', name: 'Spanish', flag: '🇪🇸', native: 'Español' },
        { code: 'fr', name: 'French', flag: '🇫🇷', native: 'Français' },
        { code: 'de', name: 'German', flag: '🇩🇪', native: 'Deutsch' },
        { code: 'zh', name: 'Chinese', flag: '🇨🇳', native: '中文' },
        { code: 'ja', name: 'Japanese', flag: '🇯🇵', native: '日本語' },
        { code: 'ru', name: 'Russian', flag: '🇷🇺', native: 'Русский' },
        { code: 'ar', name: 'Arabic', flag: '🇸🇦', native: 'العربية' },
        { code: 'pt', name: 'Portuguese', flag: '🇵🇹', native: 'Português' }
    ];

    return (
        <>
            <Tooltip title="Change Language">
                <IconButton
                    color="inherit"
                    onClick={handleClick}
                    size="large"
                    sx={{ ml: 1 }}
                >
                    <TranslateIcon />
                </IconButton>
            </Tooltip>
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                onClick={handleClose}
                PaperProps={{
                    elevation: 0,
                    sx: {
                        overflow: 'visible',
                        filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                        mt: 1.5,
                        '& .MuiAvatar-root': {
                            width: 32,
                            height: 32,
                            ml: -0.5,
                            mr: 1,
                        },
                        '&:before': {
                            content: '""',
                            display: 'block',
                            position: 'absolute',
                            top: 0,
                            right: 14,
                            width: 10,
                            height: 10,
                            bgcolor: 'background.paper',
                            transform: 'translateY(-50%) rotate(45deg)',
                            zIndex: 0,
                        },
                    },
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
                {languages.map((lang) => (
                    <MenuItem
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        selected={i18n.language === lang.code}
                    >
                        <span style={{ marginRight: '10px', fontSize: '1.2rem' }}>{lang.flag}</span>
                        <span style={{ fontWeight: i18n.language === lang.code ? 'bold' : 'normal' }}>
                            {lang.native}
                        </span>
                        <span style={{ marginLeft: '8px', fontSize: '0.85rem', color: '#666' }}>
                            ({lang.name})
                        </span>
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
};

export default LanguageSelector;
