// Bedienung auf Touch-Geräten und Anpassung des Layouts an die Bildschirmgröße

(function () {
    const canvas = document.getElementById('canvas');

    // Auf kleinen Bildschirmen sind alle Schubladen zu, auf großen ist die Datensatz-Leiste offen
    function applyLayout() {
        closePanels();
        toggleMenu(false);
        if (!compactLayout.matches) {
            showSidebar();
        }
    }
    compactLayout.addEventListener('change', applyLayout);
    applyLayout();

    // zeige nach dem Drehen des Geräts wieder das ganze Netz
    window.matchMedia('(orientation: portrait)').addEventListener('change', () => {
        setTimeout(zoomFit, 100);
    });

    // Schließe das Datei-Menü, sobald irgendwo anders oder auf einen Eintrag geklickt wird
    document.addEventListener('click', event => {
        if (!event.target.closest('.menu-toggle')) {
            toggleMenu(false);
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && compactLayout.matches) {
            closePanels();
        }
    });

    // Wird ein Werkzeug aus der Profi-Schublade gewählt, muss die Canvas wieder erreichbar sein
    document.getElementById('expertPanel').addEventListener('click', event => {
        if (event.target.closest('.tool') && compactLayout.matches) {
            closePanels();
        }
    });

    // Zeige an, welche Datei ausgewählt ist
    document.getElementById('csvFile').addEventListener('change', event => {
        document.getElementById('csvFileName').textContent = event.target.files[0]?.name || 'Lade Datensatz hoch';
    });

    // Zoomen mit zwei Fingern
    let pinch = null;

    function pinchInfo(touches) {
        const [a, b] = touches;
        return {
            distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
            x: (a.clientX + b.clientX)/2,
            y: (a.clientY + b.clientY)/2
        };
    }

    canvas.addEventListener('touchstart', event => {
        if (event.touches.length !== 2) {
            return;
        }
        event.preventDefault();
        // der erste Finger könnte schon ein Element bewegen
        Object.values(canvas_elements).forEach(element => {
            if (element.dragging) {
                element.dragging = false;
                element.DOM.classList.remove('dragging');
            }
        });
        pinch = pinchInfo(event.touches);
        pinch.scale = canvasScale;
    }, {passive: false});

    canvas.addEventListener('touchmove', event => {
        if (pinch === null || event.touches.length !== 2) {
            return;
        }
        event.preventDefault();
        const current = pinchInfo(event.touches);
        // verschiebe den Ausschnitt mit den Fingern und zoome um deren Mitte
        canvas.scrollLeft -= (current.x - pinch.x)/canvasScale;
        canvas.scrollTop -= (current.y - pinch.y)/canvasScale;
        pinch.x = current.x;
        pinch.y = current.y;
        setCanvasScale(pinch.scale * current.distance/pinch.distance, current.x, current.y);
    }, {passive: false});

    ['touchend', 'touchcancel'].forEach(type => {
        canvas.addEventListener(type, event => {
            if (event.touches.length < 2) {
                pinch = null;
            }
        });
    });

    // Zoomen mit Strg + Mausrad bzw. Trackpad
    canvas.addEventListener('wheel', event => {
        if (event.ctrlKey) {
            event.preventDefault();
            const delta = Math.max(-50, Math.min(50, event.deltaY));
            setCanvasScale(canvasScale * Math.exp(-delta/200), event.clientX, event.clientY);
        }
    }, {passive: false});

    // iOS zoomt beim Antippen kleiner Eingabefelder die ganze Seite, das verhindert maximum-scale.
    // Das manuelle Zoomen bleibt auf iOS davon unberührt.
    if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
        document.querySelector('meta[name="viewport"]').content += ', maximum-scale=1';
    }
})();
