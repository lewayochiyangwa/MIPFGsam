import React from 'react';
import Toolbar, { Item } from 'devextreme-react/toolbar';
import notify from 'devextreme/ui/notify';
import 'devextreme/ui/text_box';

const showMessage = (name) => {
    notify(
        {
            message: `${name} button has been clicked!`,
            width: 300
        },
        'info',
        500
    );
}
 
const textBoxOptions = {
    placeholder: 'Search...',
    showClearButton: true
}
 
const searchButtonOptions = {
    icon: 'search',
    onClick() {
        showMessage('Search');
    }
}

const saveButtonOptions = {
    icon: "save",
    text: "Save",
    onClick: () => {
        // Add your save logic here
        console.log("Save button clicked");
    }
};

const editButtonOptions = {
    icon: "binoculars",
    text: "binoculars", 
    onClick: () => {
        // Add your edit logic here
        console.log("Edit button clicked");
    }
};
function ToolbarComponent() {
    return (
 <Toolbar>
    <Item  
        widget="dxTextBox" 
        options={textBoxOptions}
    >
    </Item>
    <Item 
        widget="dxButton" 
        options={searchButtonOptions}
    >
    </Item>
    <Item 
        widget="dxButton" 
        options={saveButtonOptions}
    >
    </Item>
    <Item 
        widget="dxButton" 
        options={editButtonOptions}
    >
    </Item>
</Toolbar>
    );
}
 
export default ToolbarComponent;