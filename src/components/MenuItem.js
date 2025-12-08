import React from "react";
import { ListItem, ListItemButton, ListItemIcon, ListItemText } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import { usePageTitle } from "./usePageTitle"; // novo

const MenuItem = ({ to, icon: Icon, label, colorSelected = "#1976d2", colorDefault = "#888" }) => {
  const location = useLocation();
  const isSelected = location.pathname === to;
  const { setTitle } = usePageTitle();

  const handleClick = () => {
    setTitle(label);
  };
 return (
    <ListItem disablePadding>
      <ListItemButton
        component={Link}
        to={to}
        selected={isSelected}
        onClick={handleClick} // atualiza título
      >
        <ListItemIcon>
          <Icon sx={{ color: isSelected ? colorSelected : colorDefault }} />
        </ListItemIcon>
        <ListItemText
          primary={label}
          primaryTypographyProps={{
            sx: { color: isSelected ? colorSelected : colorDefault },
          }}
        />
      </ListItemButton>
    </ListItem>
  );
};

export default MenuItem;