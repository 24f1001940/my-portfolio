// Optical Setup Designer - Main JavaScript

class OpticalDesigner {
    constructor() {
        this.canvas = document.getElementById('opticalCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.components = [];
        this.selectedComponent = null;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.gridSize = 20;
        this.rays = [];
        this.showRays = true;

        this.initCanvas();
        this.setupEventListeners();
        this.render();
    }

    initCanvas() {
        // Set canvas size
        const canvasContainer = this.canvas.parentElement;
        this.canvas.width = canvasContainer.clientWidth - 40;
        this.canvas.height = 600;
    }

    setupEventListeners() {
        // Palette drag and drop
        const paletteItems = document.querySelectorAll('.palette-item');
        paletteItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('componentType', e.target.dataset.type);
            });
        });

        // Canvas events
        this.canvas.addEventListener('dragover', (e) => e.preventDefault());
        this.canvas.addEventListener('drop', (e) => this.handleDrop(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('contextmenu', (e) => this.handleRightClick(e));

        // Button events
        document.getElementById('clearCanvas').addEventListener('click', () => this.clearCanvas());
        document.getElementById('traceRays').addEventListener('click', () => this.traceRays());
        document.getElementById('downloadJSON').addEventListener('click', () => this.downloadJSON());
        document.getElementById('uploadJSON').addEventListener('click', () => {
            document.getElementById('jsonFileInput').click();
        });
        document.getElementById('jsonFileInput').addEventListener('change', (e) => this.loadJSON(e));
        document.getElementById('runSweep').addEventListener('click', () => this.runFrequencySweep());

        // Controls
        document.getElementById('incidenceAngle').addEventListener('input', (e) => {
            document.getElementById('incidenceValue').textContent = e.target.value + '°';
            this.traceRays();
        });
        document.getElementById('showRays').addEventListener('change', (e) => {
            this.showRays = e.target.checked;
            this.render();
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.initCanvas();
            this.render();
        });
    }

    handleDrop(e) {
        e.preventDefault();
        const componentType = e.dataTransfer.getData('componentType');
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.round((e.clientX - rect.left) / this.gridSize) * this.gridSize;
        const y = Math.round((e.clientY - rect.top) / this.gridSize) * this.gridSize;

        this.addComponent(componentType, x, y);
    }

    addComponent(type, x, y) {
        const component = {
            id: Date.now(),
            type: type,
            x: x,
            y: y,
            rotation: 0,
            properties: this.getDefaultProperties(type)
        };

        this.components.push(component);
        this.render();
    }

    getDefaultProperties(type) {
        const defaults = {
            laser: {
                wavelength: 632.8,
                power: 1.0,
                beamDiameter: 2.0,
                divergence: 0.5
            },
            mirror: {
                reflectivity: 0.99,
                surfaceQuality: 'λ/10',
                coating: 'Metallic',
                roc: Infinity
            },
            lens: {
                focalLength: 100,
                diameter: 25.4,
                material: 'BK7',
                coating: 'AR'
            },
            beamsplitter: {
                reflectance: 0.5,
                transmittance: 0.5,
                type: '50:50',
                coating: 'Broadband'
            },
            detector: {
                sensitivity: 0.8,
                activeArea: 10,
                responseTime: 1.0,
                gain: 1.0
            },
            attenuator: {
                attenuation: 0.5,
                type: 'Neutral Density',
                opticalDensity: 0.3
            }
        };

        return defaults[type] || {};
    }

    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Find clicked component
        for (let i = this.components.length - 1; i >= 0; i--) {
            const comp = this.components[i];
            if (this.isPointInComponent(x, y, comp)) {
                this.selectedComponent = comp;
                this.isDragging = true;
                this.dragOffset = {
                    x: x - comp.x,
                    y: y - comp.y
                };
                this.updatePropertiesPanel();
                this.render();
                return;
            }
        }

        this.selectedComponent = null;
        this.updatePropertiesPanel();
        this.render();
    }

    handleMouseMove(e) {
        if (this.isDragging && this.selectedComponent) {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left - this.dragOffset.x;
            const y = e.clientY - rect.top - this.dragOffset.y;

            // Snap to grid
            this.selectedComponent.x = Math.round(x / this.gridSize) * this.gridSize;
            this.selectedComponent.y = Math.round(y / this.gridSize) * this.gridSize;

            this.render();
        }
    }

    handleMouseUp(e) {
        this.isDragging = false;
    }

    handleRightClick(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        for (let i = this.components.length - 1; i >= 0; i--) {
            const comp = this.components[i];
            if (this.isPointInComponent(x, y, comp)) {
                comp.rotation = (comp.rotation + 45) % 360;
                this.render();
                return;
            }
        }
    }

    isPointInComponent(x, y, comp) {
        const size = 40;
        return x >= comp.x - size/2 && x <= comp.x + size/2 &&
               y >= comp.y - size/2 && y <= comp.y + size/2;
    }

    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        this.drawGrid();

        // Draw rays
        if (this.showRays && this.rays.length > 0) {
            this.drawRays();
        }

        // Draw components
        this.components.forEach(comp => {
            this.drawComponent(comp);
        });
    }

    drawGrid() {
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 0.5;

        for (let x = 0; x < this.canvas.width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y < this.canvas.height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    drawComponent(comp) {
        this.ctx.save();
        this.ctx.translate(comp.x, comp.y);
        this.ctx.rotate(comp.rotation * Math.PI / 180);

        const isSelected = comp === this.selectedComponent;

        switch (comp.type) {
            case 'laser':
                this.drawLaser(isSelected);
                break;
            case 'mirror':
                this.drawMirror(isSelected);
                break;
            case 'lens':
                this.drawLens(isSelected);
                break;
            case 'beamsplitter':
                this.drawBeamSplitter(isSelected);
                break;
            case 'detector':
                this.drawDetector(isSelected);
                break;
            case 'attenuator':
                this.drawAttenuator(isSelected);
                break;
        }

        this.ctx.restore();
    }

    drawLaser(isSelected) {
        this.ctx.fillStyle = isSelected ? '#ff6b6b' : '#ff4444';
        this.ctx.strokeStyle = isSelected ? '#333' : '#666';
        this.ctx.lineWidth = isSelected ? 3 : 2;

        // Laser body
        this.ctx.fillRect(-20, -10, 30, 20);
        this.ctx.strokeRect(-20, -10, 30, 20);

        // Beam output
        this.ctx.fillStyle = '#ffeb3b';
        this.ctx.beginPath();
        this.ctx.arc(10, 0, 5, 0, 2 * Math.PI);
        this.ctx.fill();
    }

    drawMirror(isSelected) {
        this.ctx.strokeStyle = isSelected ? '#333' : '#666';
        this.ctx.lineWidth = isSelected ? 4 : 3;
        this.ctx.fillStyle = '#c0c0c0';

        // Mirror surface
        this.ctx.fillRect(-3, -25, 6, 50);
        this.ctx.strokeRect(-3, -25, 6, 50);

        // Reflection indicator
        this.ctx.strokeStyle = '#4CAF50';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(-15, 0);
        this.ctx.lineTo(15, 0);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawLens(isSelected) {
        this.ctx.strokeStyle = isSelected ? '#333' : '#666';
        this.ctx.lineWidth = isSelected ? 3 : 2;
        this.ctx.fillStyle = 'rgba(100, 150, 255, 0.3)';

        // Convex lens shape
        this.ctx.beginPath();
        this.ctx.arc(-15, 0, 30, -Math.PI/3, Math.PI/3);
        this.ctx.arc(15, 0, 30, 2*Math.PI/3, 4*Math.PI/3);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();

        // Focal points
        this.ctx.fillStyle = '#2196F3';
        this.ctx.beginPath();
        this.ctx.arc(-20, 0, 2, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(20, 0, 2, 0, 2 * Math.PI);
        this.ctx.fill();
    }

    drawBeamSplitter(isSelected) {
        this.ctx.strokeStyle = isSelected ? '#333' : '#666';
        this.ctx.lineWidth = isSelected ? 3 : 2;
        this.ctx.fillStyle = 'rgba(150, 150, 150, 0.5)';

        // Diamond shape
        this.ctx.beginPath();
        this.ctx.moveTo(0, -25);
        this.ctx.lineTo(25, 0);
        this.ctx.lineTo(0, 25);
        this.ctx.lineTo(-25, 0);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();

        // Diagonal line
        this.ctx.strokeStyle = '#9C27B0';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(-18, -18);
        this.ctx.lineTo(18, 18);
        this.ctx.stroke();
    }

    drawDetector(isSelected) {
        this.ctx.fillStyle = isSelected ? '#4CAF50' : '#388E3C';
        this.ctx.strokeStyle = isSelected ? '#333' : '#666';
        this.ctx.lineWidth = isSelected ? 3 : 2;

        // Detector body
        this.ctx.fillRect(-20, -15, 40, 30);
        this.ctx.strokeRect(-20, -15, 40, 30);

        // Active area
        this.ctx.fillStyle = '#1B5E20';
        this.ctx.fillRect(-15, -10, 30, 20);

        // Indicator
        this.ctx.fillStyle = '#FFC107';
        this.ctx.beginPath();
        this.ctx.arc(12, -8, 3, 0, 2 * Math.PI);
        this.ctx.fill();
    }

    drawAttenuator(isSelected) {
        this.ctx.strokeStyle = isSelected ? '#333' : '#666';
        this.ctx.lineWidth = isSelected ? 3 : 2;
        this.ctx.fillStyle = 'rgba(100, 100, 100, 0.6)';

        // Circle
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 20, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.stroke();

        // Cross pattern
        this.ctx.strokeStyle = '#FF5722';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(-15, 0);
        this.ctx.lineTo(15, 0);
        this.ctx.moveTo(0, -15);
        this.ctx.lineTo(0, 15);
        this.ctx.stroke();
    }

    drawRays() {
        this.rays.forEach(ray => {
            this.ctx.strokeStyle = ray.color || '#FF6B6B';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([]);

            this.ctx.beginPath();
            this.ctx.moveTo(ray.start.x, ray.start.y);

            if (ray.segments && ray.segments.length > 0) {
                ray.segments.forEach(seg => {
                    this.ctx.lineTo(seg.x, seg.y);
                });
            } else {
                this.ctx.lineTo(ray.end.x, ray.end.y);
            }

            this.ctx.stroke();
            this.ctx.setLineDash([]);
        });
    }
    traceRays() {
        this.rays = [];

        // Find all laser sources
        const lasers = this.components.filter(c => c.type === 'laser');

        if (lasers.length === 0) {
            alert('Please add at least one laser source to trace rays');
            return;
        }

        lasers.forEach(laser => {
            const incidenceAngle = parseFloat(document.getElementById('incidenceAngle').value);
            const angleRad = (laser.rotation + incidenceAngle) * Math.PI / 180;

            const ray = {
                start: { x: laser.x, y: laser.y },
                angle: angleRad,
                intensity: laser.properties.power || 1.0,
                wavelength: laser.properties.wavelength || 632.8,
                segments: []
            };

            this.propagateRay(ray, 0, laser.id);
        });

        this.render();
    }

    propagateRay(ray, depth, sourceId, maxDepth = 10) {
        if (depth > maxDepth) return;

        const rayLength = 2000;
        let currentPos = { ...ray.start };
        let currentAngle = ray.angle;
        let currentIntensity = ray.intensity;

        // Calculate ray endpoint
        const endX = currentPos.x + Math.cos(currentAngle) * rayLength;
        const endY = currentPos.y + Math.sin(currentAngle) * rayLength;

        // Find intersections with components
        const intersections = [];

        this.components.forEach(comp => {
            if (comp.id === sourceId) return; // Skip source component

            const intersection = this.findIntersection(currentPos, { x: endX, y: endY }, comp);
            if (intersection) {
                intersections.push({ ...intersection, component: comp });
            }
        });

        // Sort by distance
        intersections.sort((a, b) => a.distance - b.distance);

        if (intersections.length > 0) {
            const nearest = intersections[0];

            // Draw ray to intersection
            this.rays.push({
                start: currentPos,
                end: nearest.point,
                intensity: currentIntensity,
                color: this.wavelengthToColor(ray.wavelength)
            });

            // Handle interaction
            this.handleRayInteraction(ray, nearest, depth);
        } else {
            // No intersection, draw to canvas edge
            const edgePoint = this.findCanvasEdge(currentPos, { x: endX, y: endY });
            this.rays.push({
                start: currentPos,
                end: edgePoint,
                intensity: currentIntensity,
                color: this.wavelengthToColor(ray.wavelength)
            });
        }
    }

    findIntersection(rayStart, rayEnd, component) {
        const compSize = 40;
        const bounds = {
            left: component.x - compSize / 2,
            right: component.x + compSize / 2,
            top: component.y - compSize / 2,
            bottom: component.y + compSize / 2
        };

        // Simple box intersection
        const intersection = this.lineBoxIntersection(rayStart, rayEnd, bounds);

        if (intersection) {
            const dx = intersection.x - rayStart.x;
            const dy = intersection.y - rayStart.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            return {
                point: intersection,
                distance: distance
            };
        }

        return null;
    }

    lineBoxIntersection(p1, p2, box) {
        const edges = [
            { start: { x: box.left, y: box.top }, end: { x: box.right, y: box.top } },
            { start: { x: box.right, y: box.top }, end: { x: box.right, y: box.bottom } },
            { start: { x: box.right, y: box.bottom }, end: { x: box.left, y: box.bottom } },
            { start: { x: box.left, y: box.bottom }, end: { x: box.left, y: box.top } }
        ];

        let nearest = null;
        let minDist = Infinity;

        edges.forEach(edge => {
            const intersection = this.lineLineIntersection(p1, p2, edge.start, edge.end);
            if (intersection) {
                const dist = Math.sqrt(
                    Math.pow(intersection.x - p1.x, 2) + 
                    Math.pow(intersection.y - p1.y, 2)
                );
                if (dist < minDist) {
                    minDist = dist;
                    nearest = intersection;
                }
            }
        });

        return nearest;
    }

    lineLineIntersection(p1, p2, p3, p4) {
        const x1 = p1.x, y1 = p1.y;
        const x2 = p2.x, y2 = p2.y;
        const x3 = p3.x, y3 = p3.y;
        const x4 = p4.x, y4 = p4.y;

        const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
        if (Math.abs(denom) < 0.0001) return null;

        const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
        const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;

        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
            return {
                x: x1 + t * (x2 - x1),
                y: y1 + t * (y2 - y1)
            };
        }

        return null;
    }

    handleRayInteraction(ray, intersection, depth) {
        const comp = intersection.component;

        switch (comp.type) {
            case 'mirror':
                this.handleMirrorReflection(ray, intersection, depth);
                break;
            case 'beamsplitter':
                this.handleBeamSplitter(ray, intersection, depth);
                break;
            case 'lens':
                this.handleLens(ray, intersection, depth);
                break;
            case 'detector':
                // Ray absorbed by detector
                break;
            case 'attenuator':
                this.handleAttenuator(ray, intersection, depth);
                break;
        }
    }

    handleMirrorReflection(ray, intersection, depth) {
        const comp = intersection.component;
        const normal = (comp.rotation * Math.PI / 180) + Math.PI / 2;
        const incident = ray.angle;
        const reflected = 2 * normal - incident;

        const reflectivity = comp.properties.reflectivity || 0.99;

        const newRay = {
            start: intersection.point,
            angle: reflected,
            intensity: ray.intensity * reflectivity,
            wavelength: ray.wavelength,
            segments: []
        };

        this.propagateRay(newRay, depth + 1, comp.id);
    }

    handleBeamSplitter(ray, intersection, depth) {
        const comp = intersection.component;
        const normal = (comp.rotation * Math.PI / 180) + Math.PI / 2;
        const incident = ray.angle;

        // Reflected ray
        const reflected = 2 * normal - incident;
        const reflectance = comp.properties.reflectance || 0.5;

        const reflectedRay = {
            start: intersection.point,
            angle: reflected,
            intensity: ray.intensity * reflectance,
            wavelength: ray.wavelength,
            segments: []
        };

        // Transmitted ray
        const transmittance = comp.properties.transmittance || 0.5;
        const transmittedRay = {
            start: intersection.point,
            angle: incident,
            intensity: ray.intensity * transmittance,
            wavelength: ray.wavelength,
            segments: []
        };

        this.propagateRay(reflectedRay, depth + 1, comp.id);
        this.propagateRay(transmittedRay, depth + 1, comp.id);
    }

    handleLens(ray, intersection, depth) {
        const comp = intersection.component;
        const focalLength = comp.properties.focalLength || 100;

        // Simplified lens refraction
        const lensAngle = comp.rotation * Math.PI / 180;
        const deflection = Math.atan2(intersection.point.y - comp.y, intersection.point.x - comp.x) / (focalLength / 100);

        const newRay = {
            start: intersection.point,
            angle: ray.angle + deflection,
            intensity: ray.intensity * 0.95, // Small loss
            wavelength: ray.wavelength,
            segments: []
        };

        this.propagateRay(newRay, depth + 1, comp.id);
    }

    handleAttenuator(ray, intersection, depth) {
        const comp = intersection.component;
        const attenuation = comp.properties.attenuation || 0.5;

        const newRay = {
            start: intersection.point,
            angle: ray.angle,
            intensity: ray.intensity * attenuation,
            wavelength: ray.wavelength,
            segments: []
        };

        this.propagateRay(newRay, depth + 1, comp.id);
    }

    findCanvasEdge(start, end) {
        const edges = [
            { x1: 0, y1: 0, x2: this.canvas.width, y2: 0 },
            { x1: this.canvas.width, y1: 0, x2: this.canvas.width, y2: this.canvas.height },
            { x1: this.canvas.width, y1: this.canvas.height, x2: 0, y2: this.canvas.height },
            { x1: 0, y1: this.canvas.height, x2: 0, y2: 0 }
        ];

        for (let edge of edges) {
            const intersection = this.lineLineIntersection(
                start, end,
                { x: edge.x1, y: edge.y1 },
                { x: edge.x2, y: edge.y2 }
            );
            if (intersection) return intersection;
        }

        return end;
    }

    wavelengthToColor(wavelength) {
        // Convert wavelength (nm) to RGB color
        if (wavelength >= 380 && wavelength < 440) {
            return '#8B00FF';
        } else if (wavelength >= 440 && wavelength < 490) {
            return '#0000FF';
        } else if (wavelength >= 490 && wavelength < 510) {
            return '#00FFFF';
        } else if (wavelength >= 510 && wavelength < 580) {
            return '#00FF00';
        } else if (wavelength >= 580 && wavelength < 645) {
            return '#FFFF00';
        } else if (wavelength >= 645 && wavelength < 781) {
            return '#FF0000';
        }
        return '#FF6B6B'; // Default red
    }

    updatePropertiesPanel() {
        const panel = document.getElementById('propertiesContent');

        if (!this.selectedComponent) {
            panel.innerHTML = '<p class="no-selection">Select a component to edit properties</p>';
            return;
        }

        const comp = this.selectedComponent;
        let html = `<div class="component-info">
            <h4>${comp.type.charAt(0).toUpperCase() + comp.type.slice(1)}</h4>
            <div class="property-item">
                <label>Position X</label>
                <input type="number" value="${comp.x}" id="prop_x" step="${this.gridSize}">
            </div>
            <div class="property-item">
                <label>Position Y</label>
                <input type="number" value="${comp.y}" id="prop_y" step="${this.gridSize}">
            </div>
            <div class="property-item">
                <label>Rotation (°)</label>
                <input type="number" value="${comp.rotation}" id="prop_rotation" step="45" min="0" max="315">
            </div>
        `;

        // Add specific properties
        for (let [key, value] of Object.entries(comp.properties)) {
            const displayName = key.replace(/([A-Z])/g, ' $1').trim();
            const capitalizedName = displayName.charAt(0).toUpperCase() + displayName.slice(1);

            if (typeof value === 'number') {
                html += `<div class="property-item">
                    <label>${capitalizedName}</label>
                    <input type="number" value="${value}" id="prop_${key}" step="0.1">
                </div>`;
            } else {
                html += `<div class="property-item">
                    <label>${capitalizedName}</label>
                    <input type="text" value="${value}" id="prop_${key}">
                </div>`;
            }
        }

        html += '<button class="btn-delete" id="deleteComponent">Delete Component</button></div>';
        panel.innerHTML = html;

        // Add event listeners
        document.getElementById('prop_x').addEventListener('change', (e) => {
            comp.x = parseFloat(e.target.value);
            this.render();
        });

        document.getElementById('prop_y').addEventListener('change', (e) => {
            comp.y = parseFloat(e.target.value);
            this.render();
        });

        document.getElementById('prop_rotation').addEventListener('change', (e) => {
            comp.rotation = parseFloat(e.target.value) % 360;
            this.render();
        });

        for (let key of Object.keys(comp.properties)) {
            const element = document.getElementById(`prop_${key}`);
            if (element) {
                element.addEventListener('change', (e) => {
                    const value = e.target.value;
                    comp.properties[key] = isNaN(value) ? value : parseFloat(value);
                });
            }
        }

        document.getElementById('deleteComponent').addEventListener('click', () => {
            this.components = this.components.filter(c => c.id !== comp.id);
            this.selectedComponent = null;
            this.updatePropertiesPanel();
            this.render();
        });
    }
    downloadJSON() {
        const data = {
            metadata: {
                version: '1.0',
                createdAt: new Date().toISOString(),
                author: 'Optical Setup Designer',
                description: 'Optical configuration for simulation'
            },
            setup: {
                gridSize: this.gridSize,
                canvasSize: {
                    width: this.canvas.width,
                    height: this.canvas.height
                }
            },
            components: this.components.map(comp => ({
                id: comp.id,
                type: comp.type,
                position: {
                    x: comp.x,
                    y: comp.y
                },
                rotation: comp.rotation,
                properties: comp.properties
            })),
            simulationSettings: {
                incidenceAngle: parseFloat(document.getElementById('incidenceAngle').value),
                frequencySweep: {
                    start: parseFloat(document.getElementById('freqStart').value),
                    stop: parseFloat(document.getElementById('freqStop').value),
                    points: parseInt(document.getElementById('freqPoints').value)
                }
            }
        };

        const jsonStr = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `optical-setup-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        alert('Configuration exported successfully!');
    }

    loadJSON(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);

                // Clear current setup
                this.components = [];

                // Load components
                if (data.components) {
                    data.components.forEach(comp => {
                        this.components.push({
                            id: comp.id || Date.now() + Math.random(),
                            type: comp.type,
                            x: comp.position.x,
                            y: comp.position.y,
                            rotation: comp.rotation || 0,
                            properties: comp.properties || this.getDefaultProperties(comp.type)
                        });
                    });
                }

                // Load settings
                if (data.simulationSettings) {
                    if (data.simulationSettings.incidenceAngle !== undefined) {
                        document.getElementById('incidenceAngle').value = data.simulationSettings.incidenceAngle;
                        document.getElementById('incidenceValue').textContent = data.simulationSettings.incidenceAngle + '°';
                    }

                    if (data.simulationSettings.frequencySweep) {
                        const sweep = data.simulationSettings.frequencySweep;
                        document.getElementById('freqStart').value = sweep.start;
                        document.getElementById('freqStop').value = sweep.stop;
                        document.getElementById('freqPoints').value = sweep.points;
                    }
                }

                this.render();
                alert('Configuration loaded successfully!');
            } catch (error) {
                alert('Error loading JSON file: ' + error.message);
            }
        };

        reader.readAsText(file);
    }

    async runFrequencySweep() {
        const freqStart = parseFloat(document.getElementById('freqStart').value);
        const freqStop = parseFloat(document.getElementById('freqStop').value);
        const freqPoints = parseInt(document.getElementById('freqPoints').value);

        if (this.components.length === 0) {
            alert('Please add components before running frequency sweep');
            return;
        }

        // Prepare data for backend
        const sweepData = {
            setup: {
                components: this.components.map(comp => ({
                    id: comp.id,
                    type: comp.type,
                    position: { x: comp.x, y: comp.y },
                    rotation: comp.rotation,
                    properties: comp.properties
                }))
            },
            frequencySweep: {
                start: freqStart,
                stop: freqStop,
                points: freqPoints
            },
            incidenceAngle: parseFloat(document.getElementById('incidenceAngle').value)
        };

        // Simulate backend processing (replace with actual API call)
        const results = await this.simulateFrequencySweep(sweepData);

        this.displayResults(results);
    }

    async simulateFrequencySweep(data) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 500));

        const frequencies = [];
        const step = (data.frequencySweep.stop - data.frequencySweep.start) / (data.frequencySweep.points - 1);

        for (let i = 0; i < data.frequencySweep.points; i++) {
            frequencies.push(data.frequencySweep.start + i * step);
        }

        // Calculate mock transmission/reflection data
        const results = {
            frequencies: frequencies,
            transmission: [],
            reflection: [],
            pathLengths: [],
            components: data.setup.components.length,
            totalPathLength: 0
        };

        frequencies.forEach((freq, idx) => {
            // Mock calculations based on component properties
            let transmission = 1.0;
            let reflection = 0.0;
            let pathLength = 0;

            data.setup.components.forEach(comp => {
                switch (comp.type) {
                    case 'mirror':
                        reflection += (comp.properties.reflectivity || 0.99) * transmission;
                        transmission *= (1 - (comp.properties.reflectivity || 0.99));
                        pathLength += 50;
                        break;
                    case 'lens':
                        transmission *= 0.96; // Typical lens transmission
                        pathLength += 20;
                        break;
                    case 'beamsplitter':
                        reflection += (comp.properties.reflectance || 0.5) * transmission;
                        transmission *= (comp.properties.transmittance || 0.5);
                        pathLength += 30;
                        break;
                    case 'attenuator':
                        transmission *= (comp.properties.attenuation || 0.5);
                        pathLength += 10;
                        break;
                    case 'detector':
                        transmission *= (comp.properties.sensitivity || 0.8);
                        pathLength += 5;
                        break;
                }
            });

            // Add frequency-dependent variations
            const freqFactor = 1 - 0.1 * Math.sin(2 * Math.PI * idx / data.frequencySweep.points);
            transmission *= freqFactor;

            results.transmission.push(transmission);
            results.reflection.push(reflection);
            results.pathLengths.push(pathLength);
            results.totalPathLength += pathLength;
        });

        return results;
    }

    displayResults(results) {
        const resultsDiv = document.getElementById('simulationResults');
        const content = document.getElementById('resultsContent');

        let html = '<div class="results-summary">';
        html += `<h4>Frequency Sweep Results</h4>`;
        html += `<p><strong>Components analyzed:</strong> ${results.components}</p>`;
        html += `<p><strong>Frequency range:</strong> ${results.frequencies[0].toFixed(1)} - ${results.frequencies[results.frequencies.length - 1].toFixed(1)} THz</p>`;
        html += `<p><strong>Average transmission:</strong> ${(results.transmission.reduce((a, b) => a + b, 0) / results.transmission.length * 100).toFixed(2)}%</p>`;
        html += `<p><strong>Average reflection:</strong> ${(results.reflection.reduce((a, b) => a + b, 0) / results.reflection.length * 100).toFixed(2)}%</p>`;
        html += `<p><strong>Total optical path length:</strong> ${results.totalPathLength.toFixed(1)} mm</p>`;
        html += '</div>';

        html += '<div class="results-table"><h4>Detailed Data</h4><table style="width: 100%; border-collapse: collapse;">';
        html += '<tr style="background: #667eea; color: white;"><th style="padding: 8px; border: 1px solid #ddd;">Frequency (THz)</th><th style="padding: 8px; border: 1px solid #ddd;">Transmission</th><th style="padding: 8px; border: 1px solid #ddd;">Reflection</th><th style="padding: 8px; border: 1px solid #ddd;">Path Length (mm)</th></tr>';

        results.frequencies.forEach((freq, idx) => {
            const rowColor = idx % 2 === 0 ? '#f9f9f9' : 'white';
            html += `<tr style="background: ${rowColor};">`;
            html += `<td style="padding: 8px; border: 1px solid #ddd;">${freq.toFixed(2)}</td>`;
            html += `<td style="padding: 8px; border: 1px solid #ddd;">${(results.transmission[idx] * 100).toFixed(2)}%</td>`;
            html += `<td style="padding: 8px; border: 1px solid #ddd;">${(results.reflection[idx] * 100).toFixed(2)}%</td>`;
            html += `<td style="padding: 8px; border: 1px solid #ddd;">${results.pathLengths[idx].toFixed(1)}</td>`;
            html += '</tr>';
        });

        html += '</table></div>';

        content.innerHTML = html;
        resultsDiv.style.display = 'block';

        // Scroll to results
        resultsDiv.scrollIntoView({ behavior: 'smooth' });
    }

    clearCanvas() {
        if (confirm('Are you sure you want to clear all components?')) {
            this.components = [];
            this.selectedComponent = null;
            this.rays = [];
            this.updatePropertiesPanel();
            this.render();
            document.getElementById('simulationResults').style.display = 'none';
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const designer = new OpticalDesigner();

    // Make it globally accessible for debugging
    window.opticalDesigner = designer;
});