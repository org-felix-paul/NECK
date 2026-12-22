function pause(time) {
    return new Promise( resolve => {
            setTimeout(function(){
                resolve('');
                return;
            },time);
        }
    )
}


// canvas scale start
const MIN_SCALE = .2;
const MAX_SCALE = 2;
let canvasScale = 1;

// wende canvasScale auf die Canvas an, ohne die Größe des Hintergrunds neu zu berechnen
function applyCanvasScale() {
    const canvas = document.getElementById('canvas');
    canvas.style.transform = 'scale('+canvasScale+')';
    canvas.style.width = (1/canvasScale)*100 + '%';
    canvas.style.height = (1/canvasScale)*100 + '%';
}

function resizeCanvas() {
    const canvas = document.getElementById('canvas');
    applyCanvasScale();

    let width = 0, height = 0; // TODO: Linien werden noch nicht richtig beachtet...
    canvas.querySelectorAll('*:not(#canvas-background)').forEach(child => {
        const style = getComputedStyle(child);
        width = Math.max(width, (parseFloat(style.left) || 0) + child.offsetWidth);
        height = Math.max(height, (parseFloat(style.top) || 0) + child.offsetHeight);
    });
    const bg = document.getElementById('canvas-background');
    bg.style.width = width+'px';
    bg.style.height = height+'px';
}

// setze den Zoom so, dass der Punkt (clientX, clientY) an seiner Stelle bleibt (Standard: Mitte der Canvas)
function setCanvasScale(scale, clientX = null, clientY = null) {
    const canvas = document.getElementById('canvas');
    const box = canvas.getBoundingClientRect();
    const x = clientX === null ? box.width/2 : clientX - box.left;
    const y = clientY === null ? box.height/2 : clientY - box.top;
    const contentX = x/canvasScale + canvas.scrollLeft;
    const contentY = y/canvasScale + canvas.scrollTop;

    canvasScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
    applyCanvasScale();
    canvas.scrollLeft = contentX - x/canvasScale;
    canvas.scrollTop = contentY - y/canvasScale;
}

function zoomIn(){
    setCanvasScale(canvasScale + .1);
}

function zoomOut(){
    setCanvasScale(canvasScale - .1);
}

function zoomReset(){
    setCanvasScale(1);
}

// zoome so, dass das ganze Netz sichtbar ist (nie größer als 1:1)
function zoomFit(){
    const canvas = document.getElementById('canvas');
    const wrapper = document.getElementById('canvas-wrapper');
    const elements = [...canvas.querySelectorAll('.canvas-element')];
    if (elements.length === 0) {
        zoomReset();
        return;
    }

    // Bereich, den das Netz einnimmt (in Canvas-Koordinaten)
    const reference = document.getElementById('referencePoint').getBoundingClientRect();
    const boxes = elements.map(element => element.getBoundingClientRect());
    const left = (Math.min(...boxes.map(box => box.left)) - reference.left)/canvasScale;
    const right = (Math.max(...boxes.map(box => box.right)) - reference.left)/canvasScale;
    const top = (Math.min(...boxes.map(box => box.top)) - reference.top)/canvasScale;
    const bottom = (Math.max(...boxes.map(box => box.bottom)) - reference.top)/canvasScale;

    const margin = 20;
    const controls = 55; // Platz für die Zoom-Buttons am unteren Rand
    const viewWidth = wrapper.clientWidth;
    const viewHeight = wrapper.clientHeight - controls;
    canvasScale = Math.max(MIN_SCALE, Math.min(
        1,
        viewWidth/(right - left + 2*margin),
        viewHeight/(bottom - top + 2*margin)
    ));
    resizeCanvas();
    // zentriere das Netz; passt es nicht ganz drauf, zeige den Anfang
    canvas.scrollLeft = left - Math.max(margin, (viewWidth/canvasScale - (right - left))/2);
    canvas.scrollTop = top - Math.max(margin, (viewHeight/canvasScale - (bottom - top))/2);
}
// canvas scale end



function toggleActivationFunctionFields() { // TODO: kann diese Funktion gelöscht werden?
    document.getElementById('eigeneFunktionContainer').classList.toggle('hideActivationInputs');
}

// Auf kleinen Bildschirmen liegen die Leisten als Schubladen über der Canvas, es ist immer nur eine offen.
// Die Bedingung muss zu den Media Queries in css/main.css passen.
const compactLayout = window.matchMedia('(max-width: 991.98px), (max-height: 500px)');

function isPanelOpen(name) {
    switch (name) {
        case 'training': return !document.getElementById('navbarsExample07XL').classList.contains('topBarHidden');
        case 'sidebar': return !document.getElementById('wrapper').classList.contains('sideBarHidden');
        case 'expert': return document.getElementById('expertPanel').classList.contains('open');
    }
}

function setPanel(name, open) {
    if (open && compactLayout.matches) {
        closePanels();
    }
    switch (name) {
        case 'training':
            document.getElementById('navbarsExample07XL').classList.toggle('topBarHidden', !open);
            break;
        case 'sidebar':
            document.getElementById('wrapper').classList.toggle('sideBarHidden', !open);
            break;
        case 'expert':
            document.getElementById('expertPanel').classList.toggle('open', open);
            break;
    }
    updatePanelState();
}

function updatePanelState() {
    let anyOpen = false;
    document.querySelectorAll('[data-panel]').forEach(button => {
        const open = isPanelOpen(button.dataset.panel);
        anyOpen = anyOpen || open;
        button.classList.toggle('active', open);
        button.setAttribute('aria-expanded', open);
    });
    document.getElementById('backdrop').classList.toggle('visible', anyOpen);
}

function closePanels() {
    document.getElementById('navbarsExample07XL').classList.add('topBarHidden');
    document.getElementById('wrapper').classList.add('sideBarHidden');
    document.getElementById('expertPanel').classList.remove('open');
    updatePanelState();
}

function showSidebar() {
    setPanel('sidebar', true);
}
function hideSidebar() {
    setPanel('sidebar', false);
}
function toggleSidebar() {
    setPanel('sidebar', !isPanelOpen('sidebar'));
}

function showTopBar() {
    setPanel('training', true);
}
function hideTopBar() {
    setPanel('training', false);
}
function toggleTopBar() {
    setPanel('training', !isPanelOpen('training'));
}

// Schublade mit den Profi-Einstellungen (nur auf kleinen Bildschirmen, sonst sind sie Teil der Toolbar)
function toggleExpertPanel() {
    setPanel('expert', !isPanelOpen('expert'));
}

function toggleMenu(open) {
    document.getElementById('fileMenu').classList.toggle('open', open);
}

function setOptionVisible(option, visible) {
    option.hidden = !visible;
    option.disabled = !visible; // iOS zeigt versteckte Optionen trotzdem an
}

// übernehme den Zustand des Profi-Schalters
function toggleExpertMode() {
    const active = document.getElementById('expertMode').checked;
    document.getElementById('experModeContainer').classList.toggle('expertModeHidden', !active);
    setOptionVisible(document.getElementById('trainingMethod')[2], active);
    setOptionVisible(document.getElementById('linearityFunction')[3], active);
}



// rufe callback() auf, sobald sich etwas im HTML-Baum von elem ändert
function observeSubtree(elem, callback, init = false) {
    const observer = new MutationObserver(mutations => {
        callback();
    });
    observer.observe(elem, {
        childList: true,
        subtree: true
    });
    if (init) {
        callback();
    }
}

let ID_canvasScale = 0;
function generateUniqueId() {
    let id = 'unique_id_'+ID_canvasScale;
    ID_canvasScale++;
    if (document.getElementById(id) != null) {
        id = generateUniqueId();
    }
    return id;
}

// Gibt ein zufalliges Element aus dem Array items zurück
function randomElement(items) {
    return items[Math.floor(Math.random()*items.length)];
}

// Initialisiere die Variable bias-active mit dem Status des Bias, und 
// ändere ihn wenn Bias an/aus gestellt wird. 
// Mache das so, um sie im css auch sehen zu können.
function getIsBiasActive() {
    return document.getElementById('inputBiasActive').checked;
}
document.querySelector('#canvas').setAttribute('data-bias-active', getIsBiasActive());  
function onChangeBias() {
    document.querySelector('#canvas').setAttribute('data-bias-active', getIsBiasActive());
}

function predictNetwork(){
    let layers = sortNetwork(false)[0]; 
    updateNetwork(layers);
}