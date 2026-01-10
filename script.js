/* ===========================
   I2E - Interactive Demo Script
   =========================== */

/* ===========================
   RESULTS GALLERY DATA
   =========================== */
const resultsData = [
    { id: "001", prompt: "Move the **teddy bear** to the left side of the **tree** and resize it to be smaller." },
    { id: "002", prompt: "Move the **person** on the right to sit further to the left **person**" },
    { id: "003", prompt: "Resize the blue and white plate to be larger and place it directly in front of the black cat." },
    { id: "004", prompt: "Move the chair to the left, change the color of the chair to blue and resize the chair to be smaller." },
    { id: "006", prompt: "Remove the **dog**." },
    { id: "007", prompt: "Resize the mouse to be more compact and move it closer to the keyboard." },
    { id: "008", prompt: "Move the female duck from the right side to the center of the image." },
    { id: "009", prompt: "Change the color of the **bag** to red, remove the person." },
    { id: "010", prompt: "Change the color of the **basket** to blue, move the chair to the center of the scene." },
    { id: "011", prompt: "Remove the first and third **person** from the left side of the image, move the second person to the center of the image and resize the person to be smaller." },
    { id: "012", prompt: "Resize the **horse** on the right to be larger and move it closer to the **rock** near the lake." },
    { id: "013", prompt: "Edit the **pelican**'s beak color to bright red while keeping the **post**'s texture unchanged." },
    { id: "014", prompt: "Resize the **cat** near the **grass** to be larger and move it closer to the **person**." },
    { id: "015", prompt: "Remove the **chair**." },
    { id: "016", prompt: "Move the tiger to the right side of the image and then have the tiger cub follow it closely." }
];

/* ===========================
   GLOBAL STATE
   =========================== */
const state = {
    decomposer: {
        uploadedImage: null,
        uploadedImageData: null,
        decomposedData: null
    },
    editor: {
        elements: [],
        selectedElement: null,
        nextZIndex: 1,
        dragState: null
    }
};

/* ===========================
   INITIALIZATION
   =========================== */
document.addEventListener('DOMContentLoaded', () => {
    initResultsGallery();
    initDecomposer();
    initVLAEditor();
});

/* ===========================
   RESULTS GALLERY
   =========================== */
function initResultsGallery() {
    const gallery = document.getElementById('results-gallery');
    
    if (!gallery) return;
    
    resultsData.forEach(item => {
        const example = {
            id: item.id,
            original: `assets/examples/${item.id}/original.jpg`,
            prompt: item.prompt,
            result: `assets/examples/${item.id}/result.jpg`
        };
        const card = createResultCard(example);
        gallery.appendChild(card);
    });
}

function createResultCard(example) {
    const card = document.createElement('div');
    card.className = 'result-card';
    
    // Parse prompt to convert **text** to <strong>text</strong>
    const formattedPrompt = example.prompt.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    card.innerHTML = `
        <div class="result-images">
            <div class="result-image-wrapper">
                <div class="image-label">Original</div>
                <img 
                    src="${example.original}" 
                    alt="Original ${example.id}"
                    class="result-image"
                    onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22%3E%3Crect fill=%22%23f0f0f0%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-family=%22Arial%22 font-size=%2218%22 fill=%22%23999%22 text-anchor=%22middle%22 dy=%22.3em%22%3EImage: ${example.id}%3C/text%3E%3C/svg%3E'"
                >
            </div>
            <div class="result-image-wrapper">
                <div class="image-label">Result</div>
                <img 
                    src="${example.result}" 
                    alt="Result ${example.id}"
                    class="result-image"
                    onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22%3E%3Crect fill=%22%23f0f0f0%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-family=%22Arial%22 font-size=%2218%22 fill=%22%23999%22 text-anchor=%22middle%22 dy=%22.3em%22%3EResult: ${example.id}%3C/text%3E%3C/svg%3E'"
                >
            </div>
        </div>
        <div class="result-prompt-compact">
            <p>${formattedPrompt}</p>
        </div>
    `;
    
    return card;
}

/* ===========================
   DECOMPOSER MODULE
   =========================== */

// Pre-defined decomposition examples
const decomposerExamples = {
    "0089": {
        name: "Halloween Scene",
        original: "assets/decomposer/0089/original.jpg",
        background: "assets/decomposer/0089/background.png",
        instances: [
            { id: "moon", label: "Moon", image: "assets/decomposer/0089/instance_0_moon.png" },
            { id: "crow", label: "Crow", image: "assets/decomposer/0089/instance_1_crow.png" },
            { id: "jar", label: "Jar", image: "assets/decomposer/0089/instance_2_jar.png" },
            { id: "candle1", label: "Candle", image: "assets/decomposer/0089/instance_3_candle.png" },
            { id: "pumpkin1", label: "Pumpkin", image: "assets/decomposer/0089/instance_4_pumpkin.png" },
            { id: "candle2", label: "Candle", image: "assets/decomposer/0089/instance_5_candle.png" },
            { id: "pumpkin2", label: "Pumpkin", image: "assets/decomposer/0089/instance_6_pumpkin.png" },
            { id: "pumpkin3", label: "Pumpkin", image: "assets/decomposer/0089/instance_7_pumpkin.png" }
        ]
    },
    "0099": {
        name: "Group Photo",
        original: "assets/decomposer/0099/original.jpg",
        background: "assets/decomposer/0099/background.png",
        instances: [
            { id: "person1", label: "Person 1", image: "assets/decomposer/0099/instance_0_person.png" },
            { id: "person2", label: "Person 2", image: "assets/decomposer/0099/instance_1_person.png" },
            { id: "person3", label: "Person 3", image: "assets/decomposer/0099/instance_2_person.png" },
            { id: "person4", label: "Person 4", image: "assets/decomposer/0099/instance_3_person.png" }
        ]
    }
};

function initDecomposer() {
    const useInEditorBtn = document.getElementById('use-in-editor-btn');
    const decomposeBtn = document.getElementById('decompose-btn');
    
    // Example thumbnail clicks
    document.querySelectorAll('.example-thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
            const exampleId = thumb.getAttribute('data-example');
            selectExample(exampleId);
            
            // Update active state
            document.querySelectorAll('.example-thumb').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
    });
    
    // Decompose button click
    if (decomposeBtn) {
        decomposeBtn.addEventListener('click', () => {
            startDecomposition();
        });
    }
    
    // Use in editor button
    if (useInEditorBtn) {
        useInEditorBtn.addEventListener('click', loadDecomposedIntoEditor);
    }
}

function selectExample(exampleId) {
    const example = decomposerExamples[exampleId];
    if (!example) return;
    
    // Store selected example
    state.decomposer.selectedExample = exampleId;
    
    // Show decompose input area
    const decomposeInput = document.getElementById('decompose-input');
    decomposeInput.classList.remove('hidden');
    
    // Hide previous results
    const outputSection = document.getElementById('decomposer-output');
    outputSection.classList.add('hidden');
    
    // Scroll to input
    decomposeInput.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function startDecomposition() {
    const exampleId = state.decomposer.selectedExample;
    const example = decomposerExamples[exampleId];
    if (!example) return;
    
    const decomposeBtn = document.getElementById('decompose-btn');
    
    // Start loading animation
    decomposeBtn.classList.add('loading');
    
    // After 3 seconds, show results
    setTimeout(() => {
        // Stop loading animation
        decomposeBtn.classList.remove('loading');
        
        // Prepare decomposed data
        const decomposed = {
            original: example.original,
            background: example.background,
            instances: example.instances.map(inst => ({
                id: inst.id,
                label: inst.label,
                imageData: inst.image
            }))
        };
        
        state.decomposer.decomposedData = decomposed;
        displayDecompositionResults(decomposed);
    }, 3000);
}

function displayDecompositionResults(decomposed) {
    const outputSection = document.getElementById('decomposer-output');
    const originalImg = document.getElementById('output-original');
    const backgroundImg = document.getElementById('output-background');
    const instancesGrid = document.getElementById('output-instances');
    
    // Show output section
    outputSection.classList.remove('hidden');
    
    // Display original
    if (originalImg && decomposed.original) {
        originalImg.src = decomposed.original;
    }
    
    // Display background
    backgroundImg.src = decomposed.background;
    
    // Display instances
    instancesGrid.innerHTML = '';
    decomposed.instances.forEach(instance => {
        const instanceDiv = document.createElement('div');
        instanceDiv.className = 'instance-item';
        instanceDiv.innerHTML = `
            <img src="${instance.imageData}" alt="${instance.label}">
            <p>${instance.label}</p>
        `;
        instancesGrid.appendChild(instanceDiv);
    });
    
    // Scroll to results
    outputSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function loadDecomposedIntoEditor() {
    const decomposed = state.decomposer.decomposedData;
    if (!decomposed) return;
    
    // Clear existing elements in editor
    state.editor.elements = [];
    state.editor.nextZIndex = 1;
    
    // Clear canvas
    const canvas = document.getElementById('editor-canvas');
    canvas.innerHTML = '<p class="canvas-placeholder">Click elements from the library to add them</p>';
    
    // Load elements into library
    const library = document.getElementById('element-library');
    library.innerHTML = '';
    
    // Add background
    const bgItem = createLibraryItem('background', 'Background', decomposed.background);
    library.appendChild(bgItem);
    
    // Add instances
    decomposed.instances.forEach(instance => {
        const item = createLibraryItem(instance.id, instance.label, instance.imageData);
        library.appendChild(item);
    });
    
    // Scroll to VLA Editor
    const vlaEditor = document.getElementById('vla-editor');
    if (vlaEditor) {
        vlaEditor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/* ===========================
   VLA EDITOR MODULE
   =========================== */
function initVLAEditor() {
    const canvas = document.getElementById('editor-canvas');
    const clearBtn = document.getElementById('clear-canvas-btn');
    const exportBtn = document.getElementById('export-canvas-btn');
    const elementLibrary = document.getElementById('element-library');
    
    // Canvas interactions
    if (canvas) {
        canvas.addEventListener('click', handleCanvasClick);
        canvas.addEventListener('mousedown', handleCanvasMouseDown);
        document.addEventListener('mousemove', handleCanvasMouseMove);
        document.addEventListener('mouseup', handleCanvasMouseUp);
    }
    
    // Scroll arrows for element library
    document.querySelectorAll('.scroll-arrow').forEach(arrow => {
        arrow.addEventListener('click', () => {
            const direction = arrow.getAttribute('data-direction');
            const scrollAmount = 80;
            if (elementLibrary) {
                if (direction === 'up') {
                    elementLibrary.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
                } else {
                    elementLibrary.scrollBy({ top: scrollAmount, behavior: 'smooth' });
                }
            }
        });
    });
    
    // Control buttons
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('control-btn')) {
            const action = e.target.getAttribute('data-action');
            if (action) {
                handleControlAction(action, e);
            }
        }
    });
    
    // Layer input
    const layerInput = document.getElementById('layer-input');
    if (layerInput) {
        layerInput.addEventListener('change', (e) => {
            const element = state.editor.selectedElement;
            if (element) {
                const oldZ = element.zIndex;
                const newZ = Math.max(0, Math.min(99, parseInt(e.target.value) || 0));
                
                // Find element at the target layer and swap
                const targetEl = state.editor.elements.find(el => el !== element && el.zIndex === newZ);
                if (targetEl) {
                    targetEl.zIndex = oldZ;
                    targetEl.element.style.zIndex = targetEl.zIndex;
                }
                
                element.zIndex = newZ;
                state.editor.nextZIndex = Math.max(state.editor.nextZIndex, newZ + 1);
                updateElementTransform(element);
            }
        });
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Clear and export
    if (clearBtn) clearBtn.addEventListener('click', clearCanvas);
    if (exportBtn) exportBtn.addEventListener('click', exportCanvas);
}

function createLibraryItem(id, label, imageData) {
    const item = document.createElement('div');
    item.className = 'library-item';
    item.setAttribute('data-element-id', id);
    item.setAttribute('data-element-label', label);
    item.setAttribute('data-element-src', imageData);
    
    item.innerHTML = `
        <img src="${imageData}" alt="${label}">
        <p>${label}</p>
    `;
    
    item.addEventListener('click', () => {
        // Check if element already exists on canvas
        const existingElement = state.editor.elements.find(el => el.id.startsWith(id + '-'));
        if (existingElement) {
            // Select existing element instead of adding new one
            selectElement(existingElement);
        } else {
            addElementToCanvas(id, label, imageData);
            // Mark as on canvas
            item.classList.add('on-canvas');
        }
    });
    
    return item;
}

function updateLibraryItemStates() {
    const libraryItems = document.querySelectorAll('.library-item');
    libraryItems.forEach(item => {
        const id = item.getAttribute('data-element-id');
        const isOnCanvas = state.editor.elements.some(el => el.id.startsWith(id + '-'));
        const isSelected = state.editor.selectedElement && state.editor.selectedElement.id.startsWith(id + '-');
        
        item.classList.toggle('on-canvas', isOnCanvas);
        item.classList.toggle('selected', isSelected);
    });
}

function addElementToCanvas(id, label, imageData) {
    const canvas = document.getElementById('editor-canvas');
    const placeholder = canvas.querySelector('.canvas-placeholder');
    
    // Remove placeholder if exists
    if (placeholder) {
        placeholder.remove();
    }
    
    // Create element
    const element = document.createElement('div');
    element.className = 'canvas-element';
    element.setAttribute('data-element-id', `${id}-${Date.now()}`);
    element.setAttribute('data-label', label);
    
    const img = document.createElement('img');
    img.src = imageData;
    img.draggable = false;
    element.appendChild(img);
    
    // Get canvas dimensions
    const canvasRect = canvas.getBoundingClientRect();
    const canvasWidth = canvasRect.width || 800;
    const canvasHeight = canvasRect.height || 400;
    
    const isBackground = id === 'background';
    
    // Background is layer 0, others start from 1
    const zIndex = isBackground ? 0 : state.editor.nextZIndex++;
    
    // Store element data (will be updated after image loads)
    const elementData = {
        id: element.getAttribute('data-element-id'),
        element: element,
        x: 0,
        y: 0,
        scale: 1.0,
        zIndex: zIndex,
        width: 100,
        height: 100,
        isBackground: isBackground
    };
    
    // Adjust size after image loads
    img.onload = () => {
        const imgWidth = img.naturalWidth;
        const imgHeight = img.naturalHeight;
        const aspectRatio = imgWidth / imgHeight;
        
        let targetWidth, targetHeight;
        
        // Calculate scale factor based on canvas size
        const scaleFactor = Math.min(canvasWidth / 800, canvasHeight / 600);
        
        if (isBackground) {
            // Fit background to canvas while maintaining aspect ratio
            const canvasAspect = canvasWidth / canvasHeight;
            if (aspectRatio > canvasAspect) {
                // Image is wider - fit to width
                targetWidth = canvasWidth;
                targetHeight = canvasWidth / aspectRatio;
            } else {
                // Image is taller - fit to height
                targetHeight = canvasHeight;
                targetWidth = canvasHeight * aspectRatio;
            }
            // Store background scale for other elements
            state.editor.backgroundScale = targetWidth / imgWidth;
        } else {
            // Scale instances proportionally to background
            const bgScale = state.editor.backgroundScale || scaleFactor;
            targetWidth = imgWidth * bgScale;
            targetHeight = imgHeight * bgScale;
        }
        
        // Center element
        elementData.x = (canvasWidth - targetWidth) / 2;
        elementData.y = (canvasHeight - targetHeight) / 2;
        
        elementData.width = targetWidth;
        elementData.height = targetHeight;
        
        element.style.width = `${targetWidth}px`;
        element.style.height = `${targetHeight}px`;
        element.style.left = `${elementData.x}px`;
        element.style.top = `${elementData.y}px`;
        
        updateControlsDisplay(elementData);
    };
    
    element.style.transform = `scale(${elementData.scale})`;
    element.style.zIndex = zIndex;
    
    state.editor.elements.push(elementData);
    canvas.appendChild(element);
    
    // Auto-select the new element
    selectElement(elementData);
}

function handleCanvasClick(e) {
    const element = e.target.closest('.canvas-element');
    
    if (element) {
        const elementData = state.editor.elements.find(
            el => el.element === element
        );
        if (elementData) {
            selectElement(elementData);
        }
    } else if (e.target.id === 'editor-canvas') {
        deselectElement();
    }
}

function handleCanvasMouseDown(e) {
    const element = e.target.closest('.canvas-element');
    
    if (element) {
        e.preventDefault();
        
        const elementData = state.editor.elements.find(
            el => el.element === element
        );
        
        if (elementData) {
            selectElement(elementData);
            
            state.editor.dragState = {
                element: elementData,
                startX: e.clientX,
                startY: e.clientY,
                elementStartX: elementData.x,
                elementStartY: elementData.y
            };
        }
    }
}

function handleCanvasMouseMove(e) {
    if (state.editor.dragState) {
        e.preventDefault();
        
        const { element, startX, startY, elementStartX, elementStartY } = state.editor.dragState;
        
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        
        element.x = elementStartX + deltaX;
        element.y = elementStartY + deltaY;
        
        updateElementTransform(element);
    }
}

function handleCanvasMouseUp(e) {
    if (state.editor.dragState) {
        state.editor.dragState = null;
    }
}

function selectElement(elementData) {
    // Deselect previous
    state.editor.elements.forEach(el => {
        el.element.classList.remove('selected');
    });
    
    // Select new
    elementData.element.classList.add('selected');
    state.editor.selectedElement = elementData;
    
    // Show controls
    showControls(elementData);
    
    // Update library item states
    updateLibraryItemStates();
}

function deselectElement() {
    state.editor.elements.forEach(el => {
        el.element.classList.remove('selected');
    });
    state.editor.selectedElement = null;
    hideControls();
    
    // Update library item states
    updateLibraryItemStates();
}

function showControls(elementData) {
    const controlsPanel = document.getElementById('controls-panel');
    const placeholderText = controlsPanel.querySelector('.placeholder-text');
    const activeControls = document.getElementById('active-controls');
    
    if (placeholderText) placeholderText.style.display = 'none';
    activeControls.classList.remove('hidden');
    
    updateControlsDisplay(elementData);
}

function hideControls() {
    const controlsPanel = document.getElementById('controls-panel');
    const placeholderText = controlsPanel.querySelector('.placeholder-text');
    const activeControls = document.getElementById('active-controls');
    
    if (placeholderText) placeholderText.style.display = 'block';
    activeControls.classList.add('hidden');
}

function updateControlsDisplay(elementData) {
    document.getElementById('scale-value').textContent = `${Math.round(elementData.scale * 100)}%`;
    document.getElementById('info-x').textContent = Math.round(elementData.x);
    document.getElementById('info-y').textContent = Math.round(elementData.y);
    document.getElementById('info-scale').textContent = elementData.scale.toFixed(2);
    document.getElementById('info-z').textContent = elementData.zIndex;
    
    // Update layer input
    const layerInput = document.getElementById('layer-input');
    if (layerInput) {
        layerInput.value = elementData.zIndex;
    }
}

function updateElementTransform(elementData) {
    elementData.element.style.left = `${elementData.x}px`;
    elementData.element.style.top = `${elementData.y}px`;
    elementData.element.style.transform = `scale(${elementData.scale})`;
    elementData.element.style.zIndex = elementData.zIndex;
    
    if (state.editor.selectedElement === elementData) {
        updateControlsDisplay(elementData);
    }
}

function handleControlAction(action, event) {
    const element = state.editor.selectedElement;
    if (!element) return;
    
    const shiftPressed = event.shiftKey;
    const moveStep = shiftPressed ? 20 : 5;
    
    switch (action) {
        case 'move-up':
            element.y -= moveStep;
            break;
        case 'move-down':
            element.y += moveStep;
            break;
        case 'move-left':
            element.x -= moveStep;
            break;
        case 'move-right':
            element.x += moveStep;
            break;
        case 'scale-up':
            element.scale = Math.min(3, element.scale * 1.1);
            break;
        case 'scale-down':
            element.scale = Math.max(0.1, element.scale * 0.9);
            break;
        case 'layer-up':
            {
                const newZ = Math.min(99, element.zIndex + 1);
                // Find element at the target layer and swap
                const targetEl = state.editor.elements.find(el => el !== element && el.zIndex === newZ);
                if (targetEl) {
                    targetEl.zIndex = element.zIndex;
                    targetEl.element.style.zIndex = targetEl.zIndex;
                }
                element.zIndex = newZ;
                state.editor.nextZIndex = Math.max(state.editor.nextZIndex, newZ + 1);
            }
            break;
        case 'layer-down':
            {
                const newZ = Math.max(0, element.zIndex - 1);
                // Find element at the target layer and swap
                const targetEl = state.editor.elements.find(el => el !== element && el.zIndex === newZ);
                if (targetEl) {
                    targetEl.zIndex = element.zIndex;
                    targetEl.element.style.zIndex = targetEl.zIndex;
                }
                element.zIndex = newZ;
            }
            break;
        case 'reset-transform':
            // Reset to center of canvas
            const canvas = document.getElementById('editor-canvas');
            const canvasRect = canvas.getBoundingClientRect();
            element.x = (canvasRect.width - element.width) / 2;
            element.y = (canvasRect.height - element.height) / 2;
            element.scale = 1.0;
            break;
        case 'delete':
            deleteElement(element);
            return;
    }
    
    updateElementTransform(element);
}

function deleteElement(elementData) {
    // Remove from DOM
    elementData.element.remove();
    
    // Remove from state
    const index = state.editor.elements.indexOf(elementData);
    if (index > -1) {
        state.editor.elements.splice(index, 1);
    }
    
    // Deselect
    if (state.editor.selectedElement === elementData) {
        state.editor.selectedElement = null;
        hideControls();
    }
    
    // Update library item states
    updateLibraryItemStates();
    
    // Show placeholder if canvas is empty
    const canvas = document.getElementById('editor-canvas');
    if (state.editor.elements.length === 0) {
        const placeholder = document.createElement('p');
        placeholder.className = 'canvas-placeholder';
        placeholder.textContent = 'Click elements to add them here';
        canvas.appendChild(placeholder);
    }
}

function handleKeyboardShortcuts(e) {
    if (!state.editor.selectedElement) return;
    
    // Arrow keys for movement
    if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        const action = {
            'ArrowUp': 'move-up',
            'ArrowDown': 'move-down',
            'ArrowLeft': 'move-left',
            'ArrowRight': 'move-right'
        }[e.key];
        
        if (action) {
            handleControlAction(action, e);
        }
    }
    
    // Delete key
    if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteElement(state.editor.selectedElement);
    }
    
    // Scale shortcuts
    if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleControlAction('scale-up', e);
    }
    if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleControlAction('scale-down', e);
    }
}

function clearCanvas() {
    if (state.editor.elements.length === 0) return;
    
    if (confirm('Clear all elements from the canvas?')) {
        state.editor.elements.forEach(el => {
            el.element.remove();
        });
        
        state.editor.elements = [];
        state.editor.selectedElement = null;
        state.editor.nextZIndex = 1;
        
        hideControls();
        
        // Show placeholder
        const canvas = document.getElementById('editor-canvas');
        const placeholder = document.createElement('p');
        placeholder.className = 'canvas-placeholder';
        placeholder.textContent = 'Drag elements here to start composing';
        canvas.appendChild(placeholder);
    }
}

function exportCanvas() {
    // TODO: For production, consider using html2canvas library or canvas rendering
    // For now, we'll use a simple approach with html2canvas-like functionality
    // If you want to use html2canvas, include it as a vendored script
    
    const canvas = document.getElementById('editor-canvas');
    
    if (state.editor.elements.length === 0) {
        alert('Canvas is empty. Add some elements first!');
        return;
    }
    
    // Simple export using canvas API
    exportCanvasAsImage(canvas);
}

function exportCanvasAsImage(sourceElement) {
    // Create a canvas element
    const exportCanvas = document.createElement('canvas');
    const ctx = exportCanvas.getContext('2d');
    
    // Set canvas size
    exportCanvas.width = sourceElement.offsetWidth;
    exportCanvas.height = sourceElement.offsetHeight;
    
    // Fill white background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    
    // Draw each element
    const drawPromises = state.editor.elements
        .sort((a, b) => a.zIndex - b.zIndex)
        .map(elementData => {
            return new Promise((resolve) => {
                const img = elementData.element.querySelector('img');
                const tempImg = new Image();
                tempImg.crossOrigin = 'anonymous';
                
                tempImg.onload = () => {
                    ctx.save();
                    
                    // Calculate position and size
                    const x = elementData.x;
                    const y = elementData.y;
                    const width = elementData.width * elementData.scale;
                    const height = elementData.height * elementData.scale;
                    
                    // Draw image centered at position
                    ctx.drawImage(
                        tempImg,
                        x - width / 2,
                        y - height / 2,
                        width,
                        height
                    );
                    
                    ctx.restore();
                    resolve();
                };
                
                tempImg.onerror = () => {
                    console.error('Failed to load image for export');
                    resolve();
                };
                
                tempImg.src = img.src;
            });
        });
    
    Promise.all(drawPromises).then(() => {
        // Convert to blob and download
        exportCanvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `i2e-composition-${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    });
}

/* ===========================
   TODO INTEGRATION HOOKS
   =========================== */

// TODO: Replace performMockDecomposition() with real decomposition
// Example integration:
// async function performRealDecomposition() {
//     const imageData = state.decomposer.uploadedImageData;
//     const prompt = document.getElementById('optional-prompt').value;
//     
//     // Option 1: Load precomputed results
//     const results = await fetch(`/api/decompose/${imageId}`).then(r => r.json());
//     
//     // Option 2: Call ML model
//     const results = await runDecompositionModel(imageData, prompt);
//     
//     state.decomposer.decomposedData = results;
//     displayDecompositionResults(results);
// }

// TODO: For better export quality, consider using html2canvas library
// Include it in your project:
// <script src="html2canvas.min.js"></script>
// Then use:
// function exportCanvasWithHtml2Canvas() {
//     html2canvas(document.getElementById('editor-canvas')).then(canvas => {
//         canvas.toBlob((blob) => {
//             const url = URL.createObjectURL(blob);
//             const a = document.createElement('a');
//             a.href = url;
//             a.download = `i2e-composition-${Date.now()}.png`;
//             a.click();
//             URL.revokeObjectURL(url);
//         });
//     });
// }

