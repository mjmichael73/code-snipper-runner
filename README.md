# 🚀 Multi-language Snippet Runner

A browser-based code snippet runner powered by WebAssembly. Run Python and JavaScript code directly in your browser without any installation!

## Features

- ✨ **No Installation Required** - Everything runs in your browser
- 🐍 **Python Support** - Powered by Pyodide (Python compiled to WebAssembly)
- 🟨 **JavaScript Support** - Native browser execution
- 📝 **Syntax Highlighting** - Clean code editor with line numbers
- 🔗 **Share Snippets** - Generate shareable URLs for your code
- 📚 **Example Library** - Quick-start with pre-made examples
- ⌨️ **Keyboard Shortcuts** - Ctrl+Enter to run, Ctrl+K to clear
- 📱 **Responsive Design** - Works on desktop and mobile

## Live Demo

Visit: [https://yourusername.github.io/snippet-runner](https://yourusername.github.io/snippet-runner)

## Usage

1. Select your language (Python or JavaScript)
2. Write or paste your code in the editor
3. Click "Run Code" or press Ctrl+Enter
4. See the output below
5. Share your snippet using the "Share" button

## Keyboard Shortcuts

- `Ctrl/Cmd + Enter` - Run code
- `Ctrl/Cmd + K` - Clear editor
- `Tab` - Insert 4 spaces

## Technologies Used

- **Pyodide** - Python runtime for WebAssembly
- **WebAssembly** - High-performance code execution
- **Vanilla JavaScript** - No framework dependencies
- **CSS3** - Modern, responsive design

## Future Enhancements

- [ ] Rust support (via wasm-pack)
- [ ] Go support (via TinyGo)
- [ ] Code syntax highlighting
- [ ] Multiple file support
- [ ] Package/library imports
- [ ] Code persistence (localStorage)
- [ ] Themes (light/dark mode)
- [ ] Export code as Gist

## Local Development

```bash
# Clone the repository
git clone https://github.com/yourusername/snippet-runner.git

# Navigate to directory
cd snippet-runner

# Serve locally (Python 3)
python -m http.server 8000

# Or use any static file server
npx serve