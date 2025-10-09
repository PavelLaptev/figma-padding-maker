// This file holds the main code for the Padding Maker plugin.
// The plugin adds padding to selected elements using plugin parameters.

// Handle the run event - this is called when the plugin runs with or without parameters
figma.on('run', ({ parameters }: RunEvent) => {
  // Get the padding amount from plugin parameters
  let paddingAmount = 16; // default value
  
  if (parameters && parameters.paddingAmount) {
    const parsed = parseFloat(parameters.paddingAmount as string);
    if (!isNaN(parsed) && parsed >= 0) {
      paddingAmount = parsed;
    } else {
      figma.notify("Invalid padding amount. Using default value of 16px.");
    }
  }

  // Get currently selected nodes
  const selection = figma.currentPage.selection;

  if (selection.length === 0) {
    figma.notify("Please select a frame or section to add padding to.");
    figma.closePlugin();
    return;
  }

  const processedNodes: SceneNode[] = [];
  
  for (const node of selection) {
    // Check if the selected node is a frame or section
    if (node.type !== 'FRAME' && node.type !== 'SECTION') {
      figma.notify(`"${node.name}" is not a frame or section. Please select a frame or section.`);
      continue;
    }
    
    // Get all children of the frame/section
    const children = [...node.children];
    
    if (children.length === 0) {
      figma.notify(`"${node.name}" has no children to add padding to.`);
      continue;
    }
    
    // Calculate the bounding box of all children
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    
    for (const child of children) {
      minX = Math.min(minX, child.x);
      minY = Math.min(minY, child.y);
      maxX = Math.max(maxX, child.x + child.width);
      maxY = Math.max(maxY, child.y + child.height);
    }
    
    // Calculate the offset needed to add padding
    const offsetX = paddingAmount - minX;
    const offsetY = paddingAmount - minY;
    
    // Move all children to create padding space
    for (const child of children) {
      child.x += offsetX;
      child.y += offsetY;
    }
    
    // Resize the frame/section to accommodate the new padding
    const newWidth = maxX - minX + (paddingAmount * 2);
    const newHeight = maxY - minY + (paddingAmount * 2);
    
    if (node.type === 'SECTION') {
      node.resizeWithoutConstraints(newWidth, newHeight);
    } else if ('resize' in node) {
      node.resize(newWidth, newHeight);
    }
    
    processedNodes.push(node);
  }
  
  if (processedNodes.length > 0) {
    figma.notify(`Added ${paddingAmount}px padding inside ${processedNodes.length} frame(s)/section(s).`);
  }

  // Close the plugin
  figma.closePlugin();
});
