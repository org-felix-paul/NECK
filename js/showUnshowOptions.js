// Schalte die Optionen um, sobald ein anderes Verfahren oder eine andere Aktivierungsfunktion gewählt wird.
// Dafür wird 'change' am <select> genutzt: 'click' auf <option> feuert in Chrome und auf dem Handy nicht.

const heatFactorHTML =
    '<div id="heatFactor-inner">'+
    '<div title="Gebe die Anpassungsgeschwindigkeit der Gewichte an.">'+
    '   <label for="heatFactor">Heat-Faktor</label>'+
    '   <div class="range">'+
    '       <input type="range" id="heatFactor" min="1" max="100" step="0.5" value="50" oninput="this.nextElementSibling.value=this.value">'+
    '       <output>50</output>'+
    '   </div>'+
    '   <div class="current">Aktueller Heatfaktor: <div id="currentHeatFactor"></div></div>'+
    '</div>'+
    '<div title="Gebe die Abnahme der Anpassungsgeschwindigkeit der Gewichte an.">'+
    '   <label for="heatFactorRate">Heat-Faktor Abnehmrate</label>'+
    '   <div class="range">'+
    '       <input type="range" id="heatFactorRate" min="1" max="99" step="0.5" value="50" oninput="this.nextElementSibling.value=this.value">'+
    '       <output>50</output>'+
    '   </div>'+
    '</div>'+
    '</div>';

const learningRateHTML =
    '<div id="lernrate-inner">'+
    '<div title="Gebe die Lernrate ein. Hier bietet es sich an 10er Potenzen durchzuprobieren von 10^3 bis 10^-3">'+
    '   <label class="field"><span>Lernrate</span><input type="number" id="heatFactor" value="0.1" step="any"></label>'+
    '   <div class="current">Aktuelle Lernrate: <div id="currentHeatFactor"></div></div>'+
    '</div>'+
    '</div>';

const ownFunctionHTML =
    '<div id="eigeneFunktionInneres">'+
    '<textarea id="box" rows="2" placeholder="Gib deine Funktion hier ein: &#10;2*x + x**2+ Math.sin(x)"></textarea>'+
    '<textarea id="box2" rows="2" placeholder="Gib die Ableitung deiner Funktion hier ein: &#10;2+2*x+ Math.cos(x)"></textarea>'+
    '</div>';

// Backpropagation: zeige die Lernrate statt Heatfaktor und Verschlechterungswahrscheinlichkeit
document.getElementById('trainingMethod').addEventListener('change', event => {
    const backpropagation = event.target.selectedIndex === 1;
    const learningRateShown = document.getElementById('lernrate-inner') !== null;
    if (backpropagation !== learningRateShown) {
        document.getElementById('heatFactor-container').innerHTML = backpropagation ? learningRateHTML : heatFactorHTML;
    }
    document.getElementById('acceptErrorPossibility').style.display = backpropagation ? 'none' : 'block';
    // Backpropagation unterstützt nur den quadratischen Fehler
    setOptionVisible(document.getElementById('errorMetrik')[1], !backpropagation);
});

// zeige die Eingabefelder nur, wenn die eigene Aktivierungsfunktion genutzt werden soll
document.getElementById('linearityFunction').addEventListener('change', event => {
    const container = document.getElementById('eigeneFunktionContainer');
    if (event.target.selectedIndex !== 3) {
        container.innerHTML = '';
    } else if (document.getElementById('eigeneFunktionInneres') === null) {
        container.innerHTML = ownFunctionHTML;
    }
});

// blende textfeld zur eingabe eines skripts ein oder aus je nachdem ob man die online oder offline version der website nutzt
document.addEventListener('change',(e)=>{
    if(e.target.getAttribute('name')=="OnlineToggleButton") {
        if (e.target.value == "online") {
            // füge browse button und textfeld um skript einzugeben hinzu
            this.document.getElementById('OnlineContainer').innerHTML += ' ' +
                '<div id="OnlineContainerInneres">' +
                '<textarea id="box" rows="10" cols="15" placeholder="Im ONLINE MODUS: Gib deine eigene Trainingsmethode' + 
'hier als Javascript Code ein oder lade eine Datei die analog wie  <Datensätze/scripte/exampleScript.js> aufgebaut ist ' + 
'oder schreibe im OFFLINE MODUS  direkt in die Datei' + 
'js/training/eigenesTraining. Hier findest du ebenfalls ein Beispiel,' + 
'wie du ein eigenes Verfahren implementieren kannst"' + 

                '></textarea>' +
                '       <!-- Button um eigenes Skript aus Datei in Textfeld zu laden-->' +
                '       <form id="ScriptForm">' +
                '           <p>' +
                '               Lade dein Skript: <input id="loadScriptFile" name="files[]" multiple="" type="file" />' +
                '           </p>' +
                '       </form>' +
                '   </div>'
        } else {
            // lösche den button zum hochladen eines skripts und das textfeld aus der sidebar
            deleteElement = this.document.getElementById('OnlineContainerInneres')
            deleteElement.remove();
        }
    }
})

