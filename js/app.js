// Global state
let pyodide = null;
let isLoading = false;

// DOM Elements
const codeEditor = document.getElementById('codeEditor');
const outputElement = document.getElementById('output');
const runBtn = document.getElementById('runBtn');
const clearBtn = document.getElementById('clearBtn');
const shareBtn = document.getElementById('shareBtn');
const languageSelect = document.getElementById('language');
const statusElement = document.getElementById('status');
const lineNumbers = document.getElementById('lineNumbers');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializePyodide();
    setupEventListeners();
    updateLineNumbers();
    loadFromURL();
});

// Setup Event Listeners
function setupEventListeners() {
    runBtn.addEventListener('click', runCode);
    clearBtn.addEventListener('click', clearEditor);
    shareBtn.addEventListener('click', shareCode);
    
    codeEditor.addEventListener('input', updateLineNumbers);
    codeEditor.addEventListener('scroll', syncScroll);
    codeEditor.addEventListener('keydown', handleTabKey);
    
    languageSelect.addEventListener('change', handleLanguageChange);
    
    // Example cards
    document.querySelectorAll('.example-card').forEach(card => {
        card.addEventListener('click', () => {
            const code = card.dataset.code;
            const lang = card.dataset.lang;
            codeEditor.value = code;
            languageSelect.value = lang;
            updateLineNumbers();
            scrollToEditor();
        });
    });
}

// Initialize Pyodide
async function initializePyodide() {
    try {
        setStatus('Loading Python environment...', 'running');
        updateOutput('Initializing Python (Pyodide)...\nThis may take a moment on first load.\n');
        
        pyodide = await loadPyodide({
            indexURL: "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/"
        });
        
        // Redirect stdout and stderr
        await pyodide.runPythonAsync(`
            import sys
            from io import StringIO
            sys.stdout = StringIO()
            sys.stderr = StringIO()
        `);
        
        setStatus('Ready', 'ready');
        updateOutput('Click "Run Code" to see output...');
    } catch (error) {
        setStatus('Error', 'error');
        updateOutput(`Failed to initialize Python: ${error.message}`);
        console.error('Pyodide initialization error:', error);
    }
}

// Run Code
async function runCode() {
    const code = codeEditor.value.trim();
    const language = languageSelect.value;
    
    if (!code) {
        updateOutput('Please write some code first!');
        return;
    }
    
    setStatus('Running...', 'running');
    runBtn.disabled = true;
    updateOutput('Running code...\n');
    
    try {
        if (language === 'python') {
            await runPython(code);
        } else if (language === 'javascript') {
            runJavaScript(code);
        }
        setStatus('Success', 'success');
    } catch (error) {
        setStatus('Error', 'error');
        updateOutput(`Error: ${error.message}\n\n${error.stack || ''}`);
    } finally {
        runBtn.disabled = false;
    }
}

// Run Python Code
async function runPython(code) {
    if (!pyodide) {
        throw new Error('Python environment not loaded yet. Please wait...');
    }
    
    try {
        // Clear previous output
        await pyodide.runPythonAsync(`
            sys.stdout = StringIO()
            sys.stderr = StringIO()
        `);
        
        // Run the code
        await pyodide.runPythonAsync(code);
        
        // Get output
        const stdout = await pyodide.runPythonAsync('sys.stdout.getvalue()');
        const stderr = await pyodide.runPythonAsync('sys.stderr.getvalue()');
        
        let output = '';
        if (stdout) output += stdout;
        if (stderr) output += 'Errors:\n' + stderr;
        
        updateOutput(output || 'Code executed successfully (no output)');
    } catch (error) {
        throw new Error(error.message);
    }
}

// Run JavaScript Code
function runJavaScript(code) {
    // Capture console output
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;
    let output = '';
    
    console.log = (...args) => {
        output += args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' ') + '\n';
        originalLog.apply(console, args);
    };
    
    console.error = (...args) => {
        output += 'Error: ' + args.join(' ') + '\n';
        originalError.apply(console, args);
    };
    
    console.warn = (...args) => {
        output += 'Warning: ' + args.join(' ') + '\n';
        originalWarn.apply(console, args);
    };
    
    try {
        // Execute code
        const result = eval(code);
        
        // If there's a return value and no console output, show it
        if (result !== undefined && !output) {
            output = String(result);
        }
        
        updateOutput(output || 'Code executed successfully (no output)');
    } catch (error) {
        throw error;
    } finally {
        // Restore console
        console.log = originalLog;
        console.error = originalError;
        console.warn = originalWarn;
    }
}

// UI Helper Functions
function updateOutput(text) {
    outputElement.textContent = text;
}

function setStatus(text, type) {
    statusElement.textContent = text;
    statusElement.className = `status ${type}`;
}

function clearEditor() {
    codeEditor.value = '';
    updateOutput('Click "Run Code" to see output...');
    setStatus('Ready', 'ready');
    updateLineNumbers();
}

function updateLineNumbers() {
    const lines = codeEditor.value.split('\n').length;
    lineNumbers.innerHTML = Array.from(
        { length: lines },
        (_, i) => i + 1
    ).join('\n');
}

function syncScroll() {
    lineNumbers.scrollTop = codeEditor.scrollTop;
}

function handleTabKey(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = codeEditor.selectionStart;
        const end = codeEditor.selectionEnd;
        codeEditor.value = 
            codeEditor.value.substring(0, start) + 
            '    ' + 
            codeEditor.value.substring(end);
        codeEditor.selectionStart = codeEditor.selectionEnd = start + 4;
    }
}

function handleLanguageChange() {
    const lang = languageSelect.value;
    
    if (lang === 'python') {
        codeEditor.placeholder = '# Write Python code here...\nprint("Hello, World!")';
    } else if (lang === 'javascript') {
        codeEditor.placeholder = '// Write JavaScript code here...\nconsole.log("Hello, World!");';
    }
    
    setStatus('Ready', 'ready');
}

function scrollToEditor() {
    codeEditor.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Share functionality
function shareCode() {
    const code = codeEditor.value;
    const language = languageSelect.value;
    
    // Encode code to base64
    const encoded = btoa(unescape(encodeURIComponent(code)));
    const url = `${window.location.origin}${window.location.pathname}?lang=${language}&code=${encoded}`;
    
    // Copy to clipboard
    navigator.clipboard.writeText(url).then(() => {
        // Visual feedback
        const originalText = shareBtn.innerHTML;
        shareBtn.innerHTML = '<span class="btn-icon">✓</span> Copied!';
        shareBtn.style.background = 'var(--success-color)';
        
        setTimeout(() => {
            shareBtn.innerHTML = originalText;
            shareBtn.style.background = '';
        }, 2000);
    }).catch(err => {
        alert('Failed to copy URL. Please copy manually:\n' + url);
    });
}

// Load code from URL
function loadFromURL() {
    const params = new URLSearchParams(window.location.search);
    const lang = params.get('lang');
    const encodedCode = params.get('code');
    
    if (lang && encodedCode) {
        try {
            const code = decodeURIComponent(escape(atob(encodedCode)));
            languageSelect.value = lang;
            codeEditor.value = code;
            updateLineNumbers();
        } catch (error) {
            console.error('Failed to load code from URL:', error);
        }
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to run
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runCode();
    }
    
    // Ctrl/Cmd + K to clear
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        clearEditor();
    }
});