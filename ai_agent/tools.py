"""
ZenithAI Tools Registry
Provides autonomous capabilities (Web Search, File I/O, Safe Command Execution, System Info, Math)
to the AI Agent.
"""

import ast
import json
import math
import operator
import os
import platform
import re
import shlex
import subprocess
import urllib.parse
import urllib.request
from typing import Any, Dict

WORKSPACE_ROOT = os.path.realpath(os.getcwd())

SAFE_COMMANDS = {
    "ls",
    "pwd",
    "echo",
    "cat",
    "head",
    "tail",
    "wc",
    "grep",
    "find",
    "git",
    "python3",
    "python",
    "node",
    "npm",
    "which",
    "uname",
    "date",
}

BLOCKED_BASENAMES = {".env", ".env.local", ".env.production", ".env.development"}

BINARY_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.FloorDiv: operator.floordiv,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
}

UNARY_OPS = {
    ast.UAdd: operator.pos,
    ast.USub: operator.neg,
}

MATH_CONSTANTS = {
    "pi": math.pi,
    "e": math.e,
}


def _resolve_workspace_path(filepath: str) -> str:
    """Resolves a path strictly within WORKSPACE_ROOT and blocks secret files."""
    resolved = os.path.realpath(os.path.join(WORKSPACE_ROOT, filepath))
    if resolved != WORKSPACE_ROOT and not resolved.startswith(WORKSPACE_ROOT + os.sep):
        raise PermissionError(f"Access outside workspace is blocked: '{filepath}'")

    rel_parts = os.path.relpath(resolved, WORKSPACE_ROOT).split(os.sep)
    if ".git" in rel_parts:
        raise PermissionError("Access to .git metadata is blocked.")
    if os.path.basename(resolved) in BLOCKED_BASENAMES or os.path.basename(resolved).startswith(".env."):
        raise PermissionError("Access to .env secret files is blocked.")
    return resolved


def _eval_math_ast(node: ast.AST) -> float:
    """Evaluates pure arithmetic AST nodes without calling eval()."""
    if isinstance(node, ast.Expression):
        return _eval_math_ast(node.body)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)) and not isinstance(node.value, bool):
        return node.value
    if isinstance(node, ast.Name) and node.id in MATH_CONSTANTS:
        return MATH_CONSTANTS[node.id]
    if isinstance(node, ast.UnaryOp) and type(node.op) in UNARY_OPS:
        return UNARY_OPS[type(node.op)](_eval_math_ast(node.operand))
    if isinstance(node, ast.BinOp) and type(node.op) in BINARY_OPS:
        left = _eval_math_ast(node.left)
        right = _eval_math_ast(node.right)
        if isinstance(node.op, ast.Pow) and (abs(right) > 1000 or abs(left) > 100_000):
            raise ValueError("Exponent or base too large.")
        return BINARY_OPS[type(node.op)](left, right)
    raise ValueError(f"Unsupported expression element: {type(node).__name__}")


# ─── TOOL IMPLEMENTATIONS ───────────────────────────────────────────────────


def tool_web_search(query: str) -> str:
    """Searches the web for recent information, documentation, or news using DuckDuckGo."""
    try:
        encoded = urllib.parse.quote_plus(query)
        url = f"https://html.duckduckgo.com/html/?q={encoded}"
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
            },
        )
        with urllib.request.urlopen(req, timeout=8) as response:
            html = response.read().decode("utf-8", errors="ignore")

        results = []
        snippets = re.findall(r'<a class="result__snippet[^"]*"[^>]*>(.*?)</a>', html, re.DOTALL)
        titles = re.findall(r'<a class="result__url[^"]*"[^>]*href="([^"]*)"[^>]*>(.*?)</a>', html, re.DOTALL)

        for i, snippet in enumerate(snippets[:5]):
            clean_snippet = re.sub(r"<[^>]+>", "", snippet).strip()
            title_text = re.sub(r"<[^>]+>", "", titles[i][1]).strip() if i < len(titles) else "Result"
            link = titles[i][0] if i < len(titles) else ""
            if clean_snippet:
                results.append(f"[{i+1}] {title_text}\nLink: {link}\nSummary: {clean_snippet}")

        if not results:
            return f"No direct web results found for query: {query}"

        return "\n\n".join(results)
    except Exception as e:
        return f"Web search error: {str(e)}"


def tool_fetch_url(url: str) -> str:
    """Fetches and extracts clean text content from a given web URL."""
    try:
        if not url.startswith(("http://", "https://")):
            url = "https://" + url
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
            },
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            content = response.read().decode("utf-8", errors="ignore")

        content = re.sub(r"<script[^>]*>.*?</script>", "", content, flags=re.DOTALL | re.IGNORECASE)
        content = re.sub(r"<style[^>]*>.*?</style>", "", content, flags=re.DOTALL | re.IGNORECASE)
        clean_text = re.sub(r"<[^>]+>", " ", content)
        clean_text = re.sub(r"\s+", " ", clean_text).strip()

        return clean_text[:3000] + ("..." if len(clean_text) > 3000 else "")
    except Exception as e:
        return f"Failed to fetch URL {url}: {str(e)}"


def tool_execute_command(command: str) -> str:
    """Executes an allowlisted non-shell command safely within the workspace."""
    if not isinstance(command, str) or not command.strip():
        return "Error: Command must be a non-empty string."

    if any(token in command for token in (";", "&&", "||", "|", "`", "$(", ">", "<")):
        return "Error: Shell chaining and redirection operators are not permitted."

    try:
        argv = shlex.split(command)
    except ValueError as e:
        return f"Error parsing command: {str(e)}"

    if not argv or os.path.basename(argv[0]) not in SAFE_COMMANDS:
        return f"Error: Command '{argv[0] if argv else ''}' is not in the allowed safe command list."

    base_cmd = os.path.basename(argv[0])
    if base_cmd in {"python", "python3", "node"} and any(
        a in {"-c", "-e", "--eval", "-p", "--print", "-"} or a.startswith(("-c", "-e"))
        for a in argv[1:]
    ):
        return "Error: Inline code execution flags are not permitted."

    for arg in argv[1:]:
        normalized = arg.replace("\\", "/")
        if normalized.startswith("-"):
            continue
        if (
            normalized == ".env"
            or normalized.startswith(".env.")
            or "/.env" in normalized
            or ".git" in normalized.split("/")
            or ".." in normalized.split("/")
        ):
            return f"Error: Access to restricted or parent path '{arg}' is blocked."
        if os.path.isabs(arg):
            try:
                _resolve_workspace_path(arg)
            except PermissionError as err:
                return f"Error: {err}"

    try:
        result = subprocess.run(
            argv,
            shell=False,
            capture_output=True,
            text=True,
            timeout=30,
            cwd=WORKSPACE_ROOT,
        )
        output = []
        if result.stdout:
            output.append(f"STDOUT:\n{result.stdout.strip()}")
        if result.stderr:
            output.append(f"STDERR:\n{result.stderr.strip()}")
        output.append(f"Exit Code: {result.returncode}")
        return "\n\n".join(output) if output else "Command executed with no output."
    except subprocess.TimeoutExpired:
        return "Error: Command timed out after 30 seconds."
    except Exception as e:
        return f"Execution error: {str(e)}"


def tool_read_file(filepath: str) -> str:
    """Reads the contents of a local file within the workspace."""
    try:
        path = _resolve_workspace_path(filepath)
        if not os.path.exists(path):
            return f"Error: File does not exist at '{filepath}'."
        with open(path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
        return f"File '{filepath}' (Size: {len(content)} chars):\n\n{content}"
    except Exception as e:
        return f"Error reading file: {str(e)}"


def tool_write_file(filepath: str, content: str) -> str:
    """Creates or overwrites a local file within the workspace."""
    try:
        path = _resolve_workspace_path(filepath)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
        return f"Successfully wrote {len(content)} characters to '{filepath}'."
    except Exception as e:
        return f"Error writing file: {str(e)}"


def tool_list_directory(directory: str = ".") -> str:
    """Lists files and folders inside a specified workspace directory path."""
    try:
        path = _resolve_workspace_path(directory)
        if not os.path.exists(path):
            return f"Error: Directory '{directory}' does not exist."
        items = os.listdir(path)
        formatted = []
        for item in sorted(items):
            full = os.path.join(path, item)
            is_dir = os.path.isdir(full)
            prefix = "[DIR] " if is_dir else "[FILE]"
            formatted.append(f"{prefix} {item}")
        return f"Contents of '{directory}':\n" + "\n".join(formatted[:60])
    except Exception as e:
        return f"Error listing directory: {str(e)}"


def tool_calculate(expression: str) -> str:
    """Evaluates an arithmetic mathematical expression safely via AST parsing."""
    if not isinstance(expression, str) or len(expression) > 200:
        return "Error: Invalid or overly long expression."
    clean_expr = expression.replace("^", "**").strip()
    try:
        tree = ast.parse(clean_expr, mode="eval")
        result = _eval_math_ast(tree)
        return f"Result: {result}"
    except Exception as e:
        return f"Calculation error: {str(e)}"


def tool_get_system_info() -> str:
    """Retrieves current operating system, CPU architecture, Python version, and working directory."""
    return json.dumps(
        {
            "os": platform.system(),
            "os_release": platform.release(),
            "architecture": platform.machine(),
            "python_version": platform.python_version(),
            "cwd": os.getcwd(),
            "user": os.getenv("USER", "developer"),
        },
        indent=2,
    )


# ─── TOOL DEFINITIONS / SCHEMAS ─────────────────────────────────────────────

AVAILABLE_TOOLS: Dict[str, Dict[str, Any]] = {
    "web_search": {
        "function": tool_web_search,
        "description": "Searches the web for latest articles, code snippets, documentation, or news.",
        "parameters": {"query": "The search query string (e.g. 'latest PyTorch features')"},
    },
    "fetch_url": {
        "function": tool_fetch_url,
        "description": "Fetches and reads text content from a given web page URL.",
        "parameters": {"url": "The full website URL to scrape (e.g. 'https://docs.python.org')"},
    },
    "execute_command": {
        "function": tool_execute_command,
        "description": "Runs an allowlisted read-only/dev command safely in the workspace without a shell.",
        "parameters": {"command": "The command to execute (e.g. 'ls -la', 'git status')"},
    },
    "read_file": {
        "function": tool_read_file,
        "description": "Reads the entire content of a workspace file from disk.",
        "parameters": {"filepath": "The workspace-relative file path to read"},
    },
    "write_file": {
        "function": tool_write_file,
        "description": "Creates or updates a workspace file with the provided text content.",
        "parameters": {
            "filepath": "The workspace-relative file path to write to",
            "content": "The full code or text to write inside the file",
        },
    },
    "list_directory": {
        "function": tool_list_directory,
        "description": "Lists all files and subdirectories in a workspace directory path.",
        "parameters": {"directory": "The folder path (defaults to '.')"},
    },
    "calculate": {
        "function": tool_calculate,
        "description": "Performs mathematical and arithmetic calculations.",
        "parameters": {"expression": "The math equation to solve (e.g. '2 ** 10 + 50 * 3')"},
    },
    "get_system_info": {
        "function": tool_get_system_info,
        "description": "Returns details about the host OS, Python environment, and CPU.",
        "parameters": {},
    },
}


def get_tools_prompt_description() -> str:
    """Generates the tool specification section for the LLM system prompt."""
    lines = ["You have access to the following tools:"]
    for name, data in AVAILABLE_TOOLS.items():
        params = ", ".join(f"{k}: {v}" for k, v in data["parameters"].items())
        lines.append(f"- `{name}({params})`: {data['description']}")
    return "\n".join(lines)


def execute_tool_call(tool_name: str, arguments: Dict[str, Any]) -> str:
    """Executes a tool by name with provided keyword arguments."""
    if tool_name not in AVAILABLE_TOOLS:
        return f"Error: Tool '{tool_name}' not found. Available tools: {list(AVAILABLE_TOOLS.keys())}"

    tool = AVAILABLE_TOOLS[tool_name]
    fn = tool["function"]
    try:
        return fn(**arguments)
    except TypeError as e:
        return f"Error calling '{tool_name}' with args {arguments}: {str(e)}"
    except Exception as e:
        return f"Unhandled error in tool '{tool_name}': {str(e)}"
