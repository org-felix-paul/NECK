function getCanvasMousePos(event) {
    const canvas = document.getElementById('canvas');
    const box = canvas.getBoundingClientRect();

    switch (event.type) {
        case 'touchmove':
        case 'touchstart':
        case 'touchend':
            return {
                left: (event.touches[0].clientX - box.left)/canvasScale + canvas.scrollLeft,
                top: (event.touches[0].clientY - box.top)/canvasScale + canvas.scrollTop
            }
        default:
            return {
                left: (event.clientX - box.left)/canvasScale + canvas.scrollLeft,
                top: (event.clientY - box.top)/canvasScale + canvas.scrollTop
            }
    }
}