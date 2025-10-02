document.addEventListener('DOMContentLoaded', () => {
    const entradaExpresion = document.getElementById('expressionInput');
    const botonConvertir = document.getElementById('convertBtn');
    const contenedorResultados = document.getElementById('resultsContainer');
    const resultadoInorden = document.getElementById('inorderResult');
    const resultadoPreorden = document.getElementById('preorderResult');
    const resultadoPostorden = document.getElementById('postorderResult');
    const resultadoCalculo = document.getElementById('calculationResult');
    const tiempoInorden = document.getElementById('inorderTime');
    const tiempoPreorden = document.getElementById('preorderTime');
    const tiempoPostorden = document.getElementById('postorderTime');
    const tiempoCalculo = document.getElementById('calculationTime');

    const precedencia = {
        '+': 1,
        '-': 1,
        '*': 2,
        '/': 2,
        '^': 3
    };

    const esOperador = (caracter) => ['+', '-', '*', '/', '^'].includes(caracter);
    
    const esOperando = (caracter) => !isNaN(parseFloat(caracter)) || /^[a-zA-Z]$/.test(caracter);

    const tokenizar = (expresion) => {
        let tokens = [];
        let num = '';
        for (let i = 0; i < expresion.length; i++) {
            const caracter = expresion[i];
            if (caracter === ' ') continue;

            if (esOperando(caracter) || (caracter === '.' && num !== '')) {
                num += caracter;
            } else {
                if (num !== '') {
                    tokens.push(num);
                    num = '';
                }
                if (esOperador(caracter) || caracter === '(' || caracter === ')') {
                    tokens.push(caracter);
                } else if (caracter.match(/[a-zA-Z]/)) {
                    tokens.push(caracter);
                }
            }
        }
        if (num !== '') {
            tokens.push(num);
        }
        return tokens;
    };

    const infijaAPostfija = (tokens) => {
        let salida = [];
        let operadores = [];
        
        for (const token of tokens) {
            if (esOperando(token)) {
                salida.push(token);
            } else if (esOperador(token)) {
                while (operadores.length > 0 && esOperador(operadores[operadores.length - 1]) && 
                       precedencia[operadores[operadores.length - 1]] >= precedencia[token]) {
                    salida.push(operadores.pop());
                }
                operadores.push(token);
            } else if (token === '(') {
                operadores.push(token);
            } else if (token === ')') {
                while (operadores.length > 0 && operadores[operadores.length - 1] !== '(') {
                    salida.push(operadores.pop());
                }
                operadores.pop();
            }
        }
        
        while (operadores.length > 0) {
            salida.push(operadores.pop());
        }
        
        return salida.join(' ');
    };

    const postfijaAPrefija = (postfija) => {
        let pila = [];
        const tokens = postfija.split(' ');
        
        for (const token of tokens) {
            if (esOperando(token)) {
                pila.push(token);
            } else if (esOperador(token)) {
                const operando2 = pila.pop();
                const operando1 = pila.pop();
                const nuevaExpresion = token + ' ' + operando1 + ' ' + operando2;
                pila.push(nuevaExpresion);
            }
        }
        
        return pila.join(' ');
    };

    const evaluarPostfija = (postfija) => {
        const pila = [];
        const tokens = postfija.split(' ');
        
        for (const token of tokens) {
            if (esOperando(token)) {
                pila.push(parseFloat(token));
            } else if (esOperador(token)) {
                const operando2 = pila.pop();
                const operando1 = pila.pop();
                let resultado;
                switch(token) {
                    case '+':
                        resultado = operando1 + operando2;
                        break;
                    case '-':
                        resultado = operando1 - operando2;
                        break;
                    case '*':
                        resultado = operando1 * operando2;
                        break;
                    case '/':
                        resultado = operando1 / operando2;
                        break;
                    case '^':
                        resultado = Math.pow(operando1, operando2);
                        break;
                }
                pila.push(resultado);
            }
        }
        return pila.pop();
    };

    botonConvertir.addEventListener('click', () => {
        const expresion = entradaExpresion.value;
        if (!expresion) {
            alert('Por favor, introduce una expresión matemática.');
            return;
        }

        const tokens = tokenizar(expresion);

        const inicioTiempoInorden = performance.now();
        const textoResultadoInorden = tokens.join(' ');
        const finTiempoInorden = performance.now();
        resultadoInorden.textContent = textoResultadoInorden;
        tiempoInorden.textContent = `Tiempo de procesamiento: ${(finTiempoInorden - inicioTiempoInorden).toFixed(2)} ms`;

        const inicioTiempoPostorden = performance.now();
        const textoResultadoPostorden = infijaAPostfija(tokens);
        const finTiempoPostorden = performance.now();
        resultadoPostorden.textContent = textoResultadoPostorden;
        tiempoPostorden.textContent = `Tiempo de procesamiento: ${(finTiempoPostorden - inicioTiempoPostorden).toFixed(2)} ms`;

        const inicioTiempoPreorden = performance.now();
        const textoResultadoPreorden = postfijaAPrefija(textoResultadoPostorden);
        const finTiempoPreorden = performance.now();
        resultadoPreorden.textContent = textoResultadoPreorden;
        tiempoPreorden.textContent = `Tiempo de procesamiento: ${(finTiempoPreorden - inicioTiempoPreorden).toFixed(2)} ms`;

        const inicioTiempoCalculo = performance.now();
        const resultadoFinal = evaluarPostfija(textoResultadoPostorden);
        const finTiempoCalculo = performance.now();
        resultadoCalculo.textContent = isNaN(resultadoFinal) ? 'Expresión inválida' : resultadoFinal;
        tiempoCalculo.textContent = `Tiempo de procesamiento: ${(finTiempoCalculo - inicioTiempoCalculo).toFixed(2)} ms`;

        contenedorResultados.style.display = 'block';
    });
});