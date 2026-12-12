import React from "react";
import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import { usePageTitle } from "./usePageTitle"; // novo

const MenuItem = ({
  to,
  icon: Icon,
  label,
  colorSelected = "#1976d2",
  onNavigate,
  compact = false,
}) => {
  const location = useLocation();
  const isSelected = location.pathname === to;
  const { setTitle } = usePageTitle();

  const handleClick = () => {
    setTitle(label);
    onNavigate?.();
  };
  return (
    <ListItem disablePadding>
      <Tooltip title={compact ? label : ""} placement="right"><ListItemButton
        component={Link}
        to={to}
        selected={isSelected}
        aria-current={isSelected ? "page" : undefined}
        sx={{
          minHeight: 40,
          justifyContent: compact ? "center" : "flex-start",
          py: 0.5,
          px: 1.5,
          mb: 0.25,
          borderRadius: 1,
          borderLeft: "3px solid",
          borderLeftColor: isSelected ? "primary.main" : "transparent",
          "&.Mui-selected": {
            bgcolor: (theme) =>
              theme.palette.mode === "dark" ? "#2b3c2e" : "#edf5ee",
          },
          "&.Mui-selected:hover": {
            bgcolor: (theme) =>
              theme.palette.mode === "dark" ? "#334837" : "#e4f0e6",
          },
        }}
        onClick={handleClick} // atualiza título
      >
        <ListItemIcon sx={{ minWidth: compact ? 0 : 34 }}>
          <Icon
            sx={{
              color: (theme) =>
                theme.palette.mode === "dark"
                  ? "#81c784"
                  : isSelected
                    ? colorSelected
                    : "#788279",
              fontSize: 21,
            }}
          />
        </ListItemIcon>
        {!compact && <ListItemText
          primary={label}
          primaryTypographyProps={{
            sx: {
              color: (theme) =>
                theme.palette.mode === "dark"
                  ? "#81c784"
                  : isSelected
                    ? colorSelected
                    : "#525e55",
              fontSize: 14,
              fontWeight: isSelected ? 600 : 400,
            },
          }}
        />}
      </ListItemButton></Tooltip>
    </ListItem>
  );
};

export default MenuItem;
