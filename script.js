class GraphOfThoughts {
    constructor() {
        this.nodes = document.querySelectorAll('.node');
        this.svg = document.querySelector('.connections-svg');
        this.cursor = document.querySelector('.typing-cursor');
        this.connections = [];
        this.isAnimating = false;
        this.showConnections = true;
        
        this.nodePositions = new Map();
        this.connectionPaths = new Map();
        
        this.init();
    }
    
    init() {
        this.calculateNodePositions();
        this.setupEventListeners();
        this.startAnimation();
    }
    
    calculateNodePositions() {
        this.nodes.forEach(node => {
            const rect = node.getBoundingClientRect();
            const containerRect = document.querySelector('.graph-container').getBoundingClientRect();
            
            const x = rect.left - containerRect.left + rect.width / 2;
            const y = rect.top - containerRect.top + rect.height / 2;
            
            this.nodePositions.set(node.dataset.node, { x, y });
        });
    }
    
    setupEventListeners() {
        // Node hover effects
        this.nodes.forEach(node => {
            node.addEventListener('mouseenter', () => this.onNodeHover(node));
            node.addEventListener('mouseleave', () => this.onNodeLeave(node));
            node.addEventListener('click', () => this.onNodeClick(node));
        });
        
        // Control buttons
        document.getElementById('restartAnimation').addEventListener('click', () => this.restartAnimation());
        document.getElementById('toggleConnections').addEventListener('click', () => this.toggleConnections());
        
        // Window resize
        window.addEventListener('resize', () => {
            setTimeout(() => this.calculateNodePositions(), 100);
        });
    }
    
    onNodeHover(node) {
        node.classList.add('glow');
        this.highlightConnections(node);
    }
    
    onNodeLeave(node) {
        node.classList.remove('glow');
        this.clearHighlights();
    }
    
    onNodeClick(node) {
        this.createRippleEffect(node);
        this.animateConnectionsFromNode(node);
    }
    
    createRippleEffect(node) {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(0,255,255,0.3) 0%, transparent 70%);
            transform: translate(-50%, -50%);
            pointer-events: none;
            z-index: 1;
        `;
        
        node.appendChild(ripple);
        
        const animation = ripple.animate([
            { width: '0px', height: '0px', opacity: 1 },
            { width: '300px', height: '300px', opacity: 0 }
        ], {
            duration: 1000,
            easing: 'ease-out'
        });
        
        animation.onfinish = () => ripple.remove();
    }
    
    highlightConnections(node) {
        const nodeId = node.dataset.node;
        const connections = this.getNodeConnections(nodeId);
        
        connections.forEach(connection => {
            const path = this.connectionPaths.get(connection.id);
            if (path) {
                path.classList.add('connection-highlight');
            }
        });
    }
    
    clearHighlights() {
        document.querySelectorAll('.connection-highlight').forEach(path => {
            path.classList.remove('connection-highlight');
        });
    }
    
    getNodeConnections(nodeId) {
        const connectionMap = {
            'audio': ['connectivity', 'smart', 'immersive'],
            'connectivity': ['audio', 'smart', 'energy'],
            'smart': ['audio', 'connectivity', 'immersive', 'energy'],
            'immersive': ['audio', 'smart', 'innovation'],
            'energy': ['connectivity', 'smart', 'innovation'],
            'innovation': ['immersive', 'energy']
        };
        
        return connectionMap[nodeId] || [];
    }
    
    startAnimation() {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        this.createConnections();
        this.animateTypingCursor();
    }
    
    createConnections() {
        // Clear existing connections
        this.svg.innerHTML = `
            <defs>
                <linearGradient id="connectionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" style="stop-color:#00ffff;stop-opacity:0.3" />
                    <stop offset="50%" style="stop-color:#ff00ff;stop-opacity:0.6" />
                    <stop offset="100%" style="stop-color:#00ffff;stop-opacity:0.3" />
                </linearGradient>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge> 
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
        `;
        
        const connections = [
            { from: 'audio', to: 'connectivity', delay: 1000 },
            { from: 'audio', to: 'smart', delay: 1500 },
            { from: 'connectivity', to: 'smart', delay: 2000 },
            { from: 'smart', to: 'immersive', delay: 2500 },
            { from: 'audio', to: 'immersive', delay: 3000 },
            { from: 'connectivity', to: 'energy', delay: 3500 },
            { from: 'smart', to: 'energy', delay: 4000 },
            { from: 'immersive', to: 'innovation', delay: 4500 },
            { from: 'energy', to: 'innovation', delay: 5000 }
        ];
        
        connections.forEach((connection, index) => {
            setTimeout(() => {
                this.drawConnection(connection.from, connection.to, index);
            }, connection.delay);
        });
    }
    
    drawConnection(fromId, toId, index) {
        const fromPos = this.nodePositions.get(fromId);
        const toPos = this.nodePositions.get(toId);
        
        if (!fromPos || !toPos) return;
        
        // Create curved path
        const midX = (fromPos.x + toPos.x) / 2;
        const midY = (fromPos.y + toPos.y) / 2;
        const controlOffset = 50;
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const pathData = `M ${fromPos.x} ${fromPos.y} Q ${midX} ${midY - controlOffset} ${toPos.x} ${toPos.y}`;
        
        path.setAttribute('d', pathData);
        path.setAttribute('class', 'connection-line');
        path.setAttribute('id', `connection-${index}`);
        path.style.strokeDasharray = '10, 5';
        path.style.strokeDashoffset = '15';
        
        this.svg.appendChild(path);
        this.connectionPaths.set(`${fromId}-${toId}`, path);
        
        // Animate path drawing
        const pathLength = path.getTotalLength();
        path.style.strokeDasharray = `${pathLength}, ${pathLength}`;
        path.style.strokeDashoffset = pathLength;
        
        const animation = path.animate([
            { strokeDashoffset: pathLength },
            { strokeDashoffset: 0 }
        ], {
            duration: 1500,
            easing: 'ease-out'
        });
        
        animation.onfinish = () => {
            path.style.strokeDasharray = '10, 5';
            path.style.strokeDashoffset = '0';
        };
    }
    
    animateTypingCursor() {
        const connections = [
            { from: 'audio', to: 'connectivity' },
            { from: 'audio', to: 'smart' },
            { from: 'connectivity', to: 'smart' },
            { from: 'smart', to: 'immersive' },
            { from: 'audio', to: 'immersive' },
            { from: 'connectivity', to: 'energy' },
            { from: 'smart', to: 'energy' },
            { from: 'immersive', to: 'innovation' },
            { from: 'energy', to: 'innovation' }
        ];
        
        let currentConnection = 0;
        
        const animateNextConnection = () => {
            if (currentConnection >= connections.length) {
                currentConnection = 0;
            }
            
            const connection = connections[currentConnection];
            this.animateCursorAlongConnection(connection.from, connection.to, () => {
                currentConnection++;
                setTimeout(animateNextConnection, 2000);
            });
        };
        
        setTimeout(animateNextConnection, 2000);
    }
    
    animateCursorAlongConnection(fromId, toId, onComplete) {
        const fromPos = this.nodePositions.get(fromId);
        const toPos = this.nodePositions.get(toId);
        
        if (!fromPos || !toPos) {
            onComplete();
            return;
        }
        
        this.cursor.style.left = `${fromPos.x}px`;
        this.cursor.style.top = `${fromPos.y}px`;
        this.cursor.style.opacity = '1';
        
        const midX = (fromPos.x + toPos.x) / 2;
        const midY = (fromPos.y + toPos.y) / 2;
        
        const animation = this.cursor.animate([
            { 
                left: `${fromPos.x}px`, 
                top: `${fromPos.y}px`,
                transform: 'translate(-50%, -50%)'
            },
            { 
                left: `${midX}px`, 
                top: `${midY - 50}px`,
                transform: 'translate(-50%, -50%)'
            },
            { 
                left: `${toPos.x}px`, 
                top: `${toPos.y}px`,
                transform: 'translate(-50%, -50%)'
            }
        ], {
            duration: 2000,
            easing: 'ease-in-out'
        });
        
        animation.onfinish = () => {
            setTimeout(() => {
                this.cursor.style.opacity = '0';
                onComplete();
            }, 500);
        };
    }
    
    animateConnectionsFromNode(node) {
        const nodeId = node.dataset.node;
        const connections = this.getNodeConnections(nodeId);
        
        connections.forEach((connectedNodeId, index) => {
            setTimeout(() => {
                const connectedNode = document.querySelector(`[data-node="${connectedNodeId}"]`);
                if (connectedNode) {
                    this.pulseNode(connectedNode);
                }
            }, index * 200);
        });
    }
    
    pulseNode(node) {
        const originalTransform = node.style.transform;
        node.style.transform = 'scale(1.2)';
        node.style.transition = 'transform 0.3s ease';
        
        setTimeout(() => {
            node.style.transform = originalTransform;
        }, 300);
    }
    
    restartAnimation() {
        this.isAnimating = false;
        this.clearHighlights();
        this.cursor.style.opacity = '0';
        
        // Reset nodes
        this.nodes.forEach(node => {
            node.classList.remove('glow');
            node.style.transform = '';
        });
        
        setTimeout(() => {
            this.startAnimation();
        }, 500);
    }
    
    toggleConnections() {
        this.showConnections = !this.showConnections;
        const paths = this.svg.querySelectorAll('.connection-line');
        
        paths.forEach(path => {
            path.style.opacity = this.showConnections ? '1' : '0';
        });
        
        const btn = document.getElementById('toggleConnections');
        btn.textContent = this.showConnections ? 'Hide Connections' : 'Show Connections';
    }
}

// Initialize the Graph of Thoughts when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new GraphOfThoughts();
});

// Add some additional interactive effects
document.addEventListener('mousemove', (e) => {
    const cursor = document.querySelector('.typing-cursor');
    if (cursor && cursor.style.opacity === '0') {
        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
        document.getElementById('restartAnimation').click();
    } else if (e.key === 't' || e.key === 'T') {
        document.getElementById('toggleConnections').click();
    }
});