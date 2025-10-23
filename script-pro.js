// ===== SISTEMA DE EDITOR PROFISSIONAL =====
class LogoMasterPro {
    constructor() {
        this.canvas = null;
        this.objects = [];
        this.currentZoom = 1;
        this.history = [];
        this.currentHistoryIndex = -1;
        this.layers = [];
        this.activeLayer = null;
        this.init();
    }

    init() {
        this.setupCanvas();
        this.setupEventListeners();
        this.setupTabs();
        this.loadFromLocalStorage();
        this.startAutoSave();
        this.setupRealTimeStats();
    }

    setupCanvas() {
        this.canvas = new fabric.Canvas('canvasPro', {
            width: 800,
            height: 600,
            backgroundColor: '#ffffff',
            preserveObjectStacking: true
        });

        // Adicionar primeiro layer
        this.addLayer('Background');
        this.setActiveLayer(0);
    }

    setupEventListeners() {
        // Controles de texto
        document.getElementById('textoPrincipal').addEventListener('input', (e) => {
            this.updateTextObjects(e.target.value);
        });

        document.getElementById('sloganTexto').addEventListener('input', (e) => {
            this.updateSlogan(e.target.value);
        });

        // Controles de cor
        document.getElementById('corPrimaria').addEventListener('input', (e) => {
            this.updatePrimaryColor(e.target.value);
        });

        document.getElementById('corSecundaria').addEventListener('input', (e) => {
            this.updateSecondaryColor(e.target.value);
        });

        document.getElementById('corFundo').addEventListener('input', (e) => {
            this.updateBackgroundColor(e.target.value);
        });

        // Controles de fonte
        document.getElementById('fonteSelecao').addEventListener('change', (e) => {
            this.updateFontFamily(e.target.value);
        });

        // Zoom
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey) {
                if (e.key === '=') {
                    e.preventDefault();
                    this.zoomIn();
                } else if (e.key === '-') {
                    e.preventDefault();
                    this.zoomOut();
                } else if (e.key === '0') {
                    e.preventDefault();
                    this.zoomReset();
                }
            }
        });

        // Atalhos profissionais
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey) {
                switch(e.key) {
                    case 's':
                        e.preventDefault();
                        this.saveProject();
                        break;
                    case 'z':
                        e.preventDefault();
                        if (e.shiftKey) {
                            this.redo();
                        } else {
                            this.undo();
                        }
                        break;
                    case 'd':
                        e.preventDefault();
                        this.duplicateSelected();
                        break;
                    case 'g':
                        e.preventDefault();
                        this.groupSelected();
                        break;
                }
            }
        });
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.textContent.toLowerCase();
                this.openTab(tabName);
            });
        });
    }

    openTab(tabName) {
        // Atualizar botões
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`.tab-btn:nth-child(${this.getTabIndex(tabName)})`).classList.add('active');

        // Atualizar conteúdo
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.remove('active');
        });
        document.getElementById(`tab-${tabName}`).classList.add('active');
    }

    getTabIndex(tabName) {
        const tabs = ['texto', 'elementos', 'efeitos', 'camadas'];
        return tabs.indexOf(tabName) + 1;
    }

    // ===== SISTEMA DE TEXTO AVANÇADO =====
    updateTextObjects(text) {
        let textObj = this.canvas.getObjects('text').find(obj => obj.name === 'main-text');
        
        if (!textObj) {
            textObj = new fabric.Text(text, {
                left: 100,
                top: 100,
                fontFamily: document.getElementById('fonteSelecao').value,
                fontSize: 60,
                fill: document.getElementById('corPrimaria').value,
                name: 'main-text'
            });
            this.canvas.add(textObj);
        } else {
            textObj.set('text', text);
        }
        
        this.canvas.renderAll();
        this.saveToHistory();
    }

    updateSlogan(text) {
        let sloganObj = this.canvas.getObjects('text').find(obj => obj.name === 'slogan-text');
        
        if (!text.trim()) {
            if (sloganObj) {
                this.canvas.remove(sloganObj);
            }
            return;
        }

        if (!sloganObj) {
            sloganObj = new fabric.Text(text, {
                left: 100,
                top: 180,
                fontFamily: document.getElementById('fonteSelecao').value,
                fontSize: 24,
                fill: document.getElementById('corSecundaria').value,
                name: 'slogan-text'
            });
            this.canvas.add(sloganObj);
        } else {
            sloganObj.set('text', text);
        }
        
        this.canvas.renderAll();
        this.saveToHistory();
    }

    // ===== SISTEMA DE CORES =====
    updatePrimaryColor(color) {
        const textObj = this.canvas.getObjects('text').find(obj => obj.name === 'main-text');
        if (textObj) {
            textObj.set('fill', color);
            this.canvas.renderAll();
            this.saveToHistory();
        }
    }

    updateSecondaryColor(color) {
        const sloganObj = this.canvas.getObjects('text').find(obj => obj.name === 'slogan-text');
        if (sloganObj) {
            sloganObj.set('fill', color);
            this.canvas.renderAll();
            this.saveToHistory();
        }
    }

    updateBackgroundColor(color) {
        this.canvas.setBackgroundColor(color, () => {
            this.canvas.renderAll();
            this.saveToHistory();
        });
    }

    updateFontFamily(fontFamily) {
        const textObjects = this.canvas.getObjects('text');
        textObjects.forEach(obj => {
            obj.set('fontFamily', fontFamily);
        });
        this.canvas.renderAll();
        this.saveToHistory();
    }

    // ===== SISTEMA DE ELEMENTOS =====
    adicionarForma(tipo) {
        let shape;
        const color = document.getElementById('corPrimaria').value;

        switch(tipo) {
            case 'circulo':
                shape = new fabric.Circle({
                    radius: 50,
                    fill: color,
                    left: 50,
                    top: 50,
                    name: `circle-${Date.now()}`
                });
                break;
            case 'quadrado':
                shape = new fabric.Rect({
                    width: 100,
                    height: 100,
                    fill: color,
                    left: 50,
                    top: 50,
                    name: `square-${Date.now()}`
                });
                break;
            case 'triangulo':
                shape = new fabric.Triangle({
                    width: 100,
                    height: 100,
                    fill: color,
                    left: 50,
                    top: 50,
                    name: `triangle-${Date.now()}`
                });
                break;
            case 'linha':
                shape = new fabric.Line([50, 50, 150, 50], {
                    stroke: color,
                    strokeWidth: 3,
                    name: `line-${Date.now()}`
                });
                break;
        }

        if (shape) {
            this.canvas.add(shape);
            this.canvas.renderAll();
            this.saveToHistory();
        }
    }

    adicionarSimbolo(tipo) {
        let symbol;
        const color = document.getElementById('corPrimaria').value;

        switch(tipo) {
            case 'estrela':
                symbol = '★';
                break;
            case 'coracao':
                symbol = '♥';
                break;
            case 'seta':
                symbol = '→';
                break;
            case 'check':
                symbol = '✓';
                break;
        }

        const text = new fabric.Text(symbol, {
            left: 50,
            top: 50,
            fontSize: 60,
            fill: color,
            name: `symbol-${tipo}-${Date.now()}`
        });

        this.canvas.add(text);
        this.canvas.renderAll();
        this.saveToHistory();
    }

    adicionarIcone(tipo) {
        let iconClass;
        
        switch(tipo) {
            case 'coroa':
                iconClass = 'fas fa-crown';
                break;
            case 'fogo':
                iconClass = 'fas fa-fire';
                break;
            case 'raio':
                iconClass = 'fas fa-bolt';
                break;
            case 'escudo':
                iconClass = 'fas fa-shield-alt';
                break;
        }

        // Em uma implementação real, você usaria uma biblioteca de ícones vetoriais
        // Por enquanto, vamos usar texto como placeholder
        const iconMap = {
            'coroa': '👑',
            'fogo': '🔥',
            'raio': '⚡',
            'escudo': '🛡️'
        };

        const icon = new fabric.Text(iconMap[tipo], {
            left: 50,
            top: 50,
            fontSize: 60,
            fill: document.getElementById('corPrimaria').value,
            name: `icon-${tipo}-${Date.now()}`
        });

        this.canvas.add(icon);
        this.canvas.renderAll();
        this.saveToHistory();
    }

    // ===== SISTEMA DE EFEITOS =====
    aplicarSombra(valor) {
        document.getElementById('sombraValue').textContent = valor + 'px';
        
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            activeObject.set({
                shadow: valor > 0 ? `rgba(0,0,0,0.5) 0px 0px ${valor}px` : ''
            });
            this.canvas.renderAll();
            this.saveToHistory();
        }
    }

    aplicarBrilho(valor) {
        document.getElementById('brilhoValue').textContent = valor + '%';
        // Implementação de brilho seria mais complexa - placeholder por enquanto
    }

    aplicarOpacidade(valor) {
        document.getElementById('opacidadeValue').textContent = valor + '%';
        
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            activeObject.set('opacity', valor / 100);
            this.canvas.renderAll();
            this.saveToHistory();
        }
    }

    aplicarGradiente() {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            const gradient = new fabric.Gradient({
                type: 'linear',
                gradientUnits: 'pixels',
                coords: { x1: 0, y1: 0, x2: activeObject.width, y2: 0 },
                colorStops: [
                    { offset: 0, color: document.getElementById('corPrimaria').value },
                    { offset: 1, color: document.getElementById('corSecundaria').value }
                ]
            });

            activeObject.set('fill', gradient);
            this.canvas.renderAll();
            this.saveToHistory();
        }
    }

    aplicarBordas() {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            activeObject.set({
                stroke: document.getElementById('corSecundaria').value,
                strokeWidth: 2
            });
            this.canvas.renderAll();
            this.saveToHistory();
        }
    }

    // ===== SISTEMA DE CAMADAS =====
    addLayer(name) {
        const layer = {
            id: this.layers.length,
            name: name || `Layer ${this.layers.length + 1}`,
            visible: true,
            locked: false,
            objects: []
        };
        
        this.layers.push(layer);
        this.updateLayersList();
        return layer;
    }

    setActiveLayer(layerId) {
        this.activeLayer = layerId;
        this.updateLayersList();
    }

    updateLayersList() {
        const layersList = document.getElementById('listaCamadas');
        layersList.innerHTML = '';

        this.layers.forEach((layer, index) => {
            const layerItem = document.createElement('div');
            layerItem.className = `layer-item ${index === this.activeLayer ? 'active' : ''}`;
            layerItem.innerHTML = `
                <div class="layer-preview"></div>
                <div class="layer-name">${layer.name}</div>
                <div class="layer-controls">
                    <i class="fas fa-eye${!layer.visible ? '-slash' : ''}"></i>
                </div>
            `;
            
            layerItem.addEventListener('click', () => this.setActiveLayer(index));
            layersList.appendChild(layerItem);
        });
    }

    novaCamada() {
        const name = prompt('Nome da nova camada:', `Layer ${this.layers.length + 1}`);
        if (name) {
            this.addLayer(name);
        }
    }

    duplicarCamada() {
        if (this.activeLayer !== null) {
            const original = this.layers[this.activeLayer];
            this.addLayer(`${original.name} Copy`);
        }
    }

    removerCamada() {
        if (this.activeLayer !== null && this.layers.length > 1) {
            this.layers.splice(this.activeLayer, 1);
            this.setActiveLayer(Math.max(0, this.activeLayer - 1));
        }
    }

    // ===== SISTEMA DE ZOOM =====
    zoomIn() {
        this.currentZoom = Math.min(this.currentZoom * 1.2, 5);
        this.updateZoom();
    }

    zoomOut() {
        this.currentZoom = Math.max(this.currentZoom / 1.2, 0.1);
        this.updateZoom();
    }

    zoomReset() {
        this.currentZoom = 1;
        this.updateZoom();
    }

    updateZoom() {
        document.getElementById('zoomLevel').textContent = Math.round(this.currentZoom * 100) + '%';
        this.canvas.setZoom(this.currentZoom);
        this.canvas.renderAll();
    }

    // ===== SISTEMA DE HISTÓRICO =====
    saveToHistory() {
        const json = JSON.stringify(this.canvas.toJSON());
        
        // Remover itens futuros se estamos no meio do histórico
        if (this.currentHistoryIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.currentHistoryIndex + 1);
        }
        
        this.history.push(json);
        this.currentHistoryIndex = this.history.length - 1;
        
        // Limitar histórico a 50 estados
        if (this.history.length > 50) {
            this.history.shift();
            this.currentHistoryIndex--;
        }
    }

    undo() {
        if (this.currentHistoryIndex > 0) {
            this.currentHistoryIndex--;
            this.loadFromHistory();
        }
    }

    redo() {
        if (this.currentHistoryIndex < this.history.length - 1) {
            this.currentHistoryIndex++;
            this.loadFromHistory();
        }
    }

    loadFromHistory() {
        if (this.history[this.currentHistoryIndex]) {
            this.canvas.loadFromJSON(this.history[this.currentHistoryIndex], () => {
                this.canvas.renderAll();
            });
        }
    }

    // ===== SISTEMA DE ARQUIVOS =====
    saveProject() {
        const project = {
            canvas: this.canvas.toJSON(),
            layers: this.layers,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };

        localStorage.setItem('logomaster-current-project', JSON.stringify(project));
        this.showNotification('Projeto salvo com sucesso!', 'success');
    }

    loadProject() {
        const saved = localStorage.getItem('logomaster-current-project');
        if (saved) {
            const project = JSON.parse(saved);
            this.canvas.loadFromJSON(project.canvas, () => {
                this.canvas.renderAll();
                this.layers = project.layers || [];
                this.updateLayersList();
                this.showNotification('Projeto carregado!', 'success');
            });
        }
    }

    exportarPNG() {
        const dataURL = this.canvas.toDataURL({
            format: 'png',
            quality: 1
        });
        
        this.downloadFile(dataURL, 'logo-profissional.png');
        this.showNotification('PNG exportado com sucesso!', 'success');
    }

    exportarSVG() {
        const svg = this.canvas.toSVG();
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        
        this.downloadFile(url, 'logo-profissional.svg');
        this.showNotification('SVG exportado com sucesso!', 'success');
    }

    downloadFile(url, filename) {
        const link = document.createElement('a');
        link.download = filename;
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // ===== SISTEMA DE GALERIA =====
    salvarGaleria() {
        const projetos = JSON.parse(localStorage.getItem('logomaster-projetos') || '[]');
        const projeto = {
            id: Date.now(),
            nome: document.getElementById('textoPrincipal').value || 'Projeto Sem Nome',
            data: new Date().toISOString(),
            thumbnail: this.canvas.toDataURL({ format: 'png', quality: 0.5 }),
            data: this.canvas.toJSON()
        };

        projetos.push(projeto);
        localStorage.setItem('logomaster-projetos', JSON.stringify(projetos));
        this.showNotification('Projeto salvo na galeria!', 'success');
    }

    // ===== UTILITÁRIOS =====
    showNotification(message, type = 'info') {
        // Implementar sistema de notificações bonito
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    loadFromLocalStorage() {
        this.loadProject();
    }

    startAutoSave() {
        setInterval(() => {
            this.saveProject();
        }, 30000); // Auto-save a cada 30 segundos
    }

    setupRealTimeStats() {
        // Simular usuários online
        setInterval(() => {
            const onlineUsers = Math.floor(Math.random() * 50) + 20;
            document.getElementById('onlineUsers').textContent = onlineUsers;
        }, 5000);
    }

    // ===== FUNÇÕES DE ATALHO =====
    duplicateSelected() {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            activeObject.clone((cloned) => {
                cloned.set({
                    left: activeObject.left + 20,
                    top: activeObject.top + 20
                });
                this.canvas.add(cloned);
                this.canvas.setActiveObject(cloned);
                this.canvas.renderAll();
                this.saveToHistory();
            });
        }
    }

    groupSelected() {
        const objects = this.canvas.getActiveObjects();
        if (objects.length > 1) {
            const group = new fabric.Group(objects);
            this.canvas.discardActiveObject();
            this.canvas.add(group);
            this.canvas.setActiveObject(group);
            this.canvas.renderAll();
            this.saveToHistory();
        }
    }

    limparTudo() {
        if (confirm('Tem certeza que deseja limpar tudo?')) {
            this.canvas.clear();
            this.canvas.setBackg
