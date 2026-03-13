const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const { exec } = require("child_process");
const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Temporary directory for COBOL files
const TEMP_DIR = path.join(__dirname, "temp");

// Ensure temp directory exists
(async () => {
  try {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  } catch (err) {
    console.error("Failed to create temp directory:", err);
  }
})();

// Clean up old temp files (older than 1 hour)
const cleanupOldFiles = async () => {
  try {
    const files = await fs.readdir(TEMP_DIR);
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    for (const file of files) {
      const filePath = path.join(TEMP_DIR, file);
      const stats = await fs.stat(filePath);
      if (now - stats.mtimeMs > oneHour) {
        await fs.unlink(filePath).catch(() => {});
      }
    }
  } catch (err) {
    console.error("Cleanup error:", err);
  }
};

// Run cleanup every 15 minutes
setInterval(cleanupOldFiles, 15 * 60 * 1000);

// Execute COBOL code
app.post("/api/execute", async (req, res) => {
  const { code } = req.body;

  if (!code || typeof code !== "string") {
    return res.status(400).json({ error: "Invalid code provided" });
  }

  // Generate unique filename
  const id = crypto.randomBytes(8).toString("hex");
  const cobolFile = path.join(TEMP_DIR, `${id}.cbl`);
  const outputFile = path.join(TEMP_DIR, `${id}.out`);

  try {
    // Write COBOL code to file
    await fs.writeFile(cobolFile, code, "utf8");

    // Compile COBOL code (with free format flag)
    const compileCmd = `cobc -x -free "${cobolFile}" -o "${outputFile}" 2>&1`;

    exec(
      compileCmd,
      { timeout: 10000 },
      async (compileError, compileStdout, compileStderr) => {
        if (compileError) {
          // Compilation failed
          await cleanup(cobolFile, outputFile);
          return res.json({
            success: false,
            error: "Compilation failed",
            output: compileStdout || compileStderr,
          });
        }

        // Execute the compiled program
        exec(
          `"${outputFile}"`,
          { timeout: 5000 },
          async (execError, execStdout, execStderr) => {
            const result = {
              success: !execError,
              output: execStdout || execStderr,
              error: execError ? execError.message : null,
            };

            // Cleanup
            await cleanup(cobolFile, outputFile);

            res.json(result);
          },
        );
      },
    );
  } catch (err) {
    await cleanup(cobolFile, outputFile);
    res.status(500).json({
      success: false,
      error: "Server error",
      output: err.message,
    });
  }
});

// Helper function to cleanup files
async function cleanup(...files) {
  for (const file of files) {
    try {
      await fs.unlink(file);
    } catch (err) {
      // Ignore errors
    }
  }
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Example COBOL programs endpoint
app.get("/api/examples", (req, res) => {
  res.json({
    examples: [
      {
        name: "Hello World",
        code: `IDENTIFICATION DIVISION.
PROGRAM-ID. HELLO-WORLD.
PROCEDURE DIVISION.
    DISPLAY 'Hello, World!'.
    STOP RUN.`,
      },
      {
        name: "Simple Math",
        code: `IDENTIFICATION DIVISION.
PROGRAM-ID. SIMPLE-MATH.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 NUM1 PIC 9(3) VALUE 100.
01 NUM2 PIC 9(3) VALUE 50.
01 RESULT PIC 9(4).
PROCEDURE DIVISION.
    ADD NUM1 TO NUM2 GIVING RESULT.
    DISPLAY 'Result: ' RESULT.
    STOP RUN.`,
      },
      {
        name: "Loop Example",
        code: `IDENTIFICATION DIVISION.
PROGRAM-ID. LOOP-EXAMPLE.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 COUNTER PIC 9(2) VALUE 1.
PROCEDURE DIVISION.
    PERFORM UNTIL COUNTER > 5
        DISPLAY 'Count: ' COUNTER
        ADD 1 TO COUNTER
    END-PERFORM.
    STOP RUN.`,
      },
    ],
  });
});

app.listen(PORT, () => {
  console.log(`🚀 COBOL Playground API running on http://localhost:${PORT}`);
  console.log(`📝 Temp directory: ${TEMP_DIR}`);
});
