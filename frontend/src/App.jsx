import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:3001/api";

const defaultCode = `IDENTIFICATION DIVISION.
PROGRAM-ID. HELLO-WORLD.
PROCEDURE DIVISION.
    DISPLAY 'Hello, World!'.
    STOP RUN.`;

function App() {
  const [code, setCode] = useState(defaultCode);
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [examples, setExamples] = useState([]);

  useEffect(() => {
    axios
      .get(`${API_URL}/examples`)
      .then((res) => setExamples(res.data.examples))
      .catch((err) => console.error("Failed to load examples:", err));
  }, []);

  const handleRun = async () => {
    setIsRunning(true);
    setOutput("Running...");

    try {
      const response = await axios.post(`${API_URL}/execute`, { code });

      if (response.data.success) {
        setOutput(
          response.data.output || "Program executed successfully (no output)",
        );
      } else {
        setOutput(`❌ ${response.data.error}\n\n${response.data.output}`);
      }
    } catch (error) {
      setOutput(`❌ Server error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const loadExample = (exampleCode) => {
    setCode(exampleCode);
    setOutput("");
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🖥️ COBOL Playground</h1>
        <p>Write and execute COBOL code in your browser</p>
      </header>

      <div className="container">
        <div className="sidebar">
          <h3>📚 Examples</h3>
          <div className="examples">
            {examples.map((example, idx) => (
              <button
                key={idx}
                className="example-btn"
                onClick={() => loadExample(example.code)}
              >
                {example.name}
              </button>
            ))}
          </div>
        </div>

        <div className="main-content">
          <div className="editor-section">
            <div className="section-header">
              <h3>📝 Code Editor</h3>
              <button
                className="run-btn"
                onClick={handleRun}
                disabled={isRunning}
              >
                {isRunning ? "⏳ Running..." : "▶️ Run"}
              </button>
            </div>
            <textarea
              className="code-editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
              placeholder="Enter your COBOL code here..."
            />
          </div>

          <div className="output-section">
            <h3>📺 Output</h3>
            <pre className="output">
              {output || 'No output yet. Click "Run" to execute your code.'}
            </pre>
          </div>
        </div>
      </div>

      <footer className="footer">
        <p>Built with GnuCOBOL | Free-format COBOL supported</p>
      </footer>
    </div>
  );
}

export default App;
