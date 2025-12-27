document.addEventListener('DOMContentLoaded', () => {
  const textarea = document.getElementById('notepad');
  const wordCount = document.getElementById('word-count');
  const darkToggle = document.getElementById('dark-toggle');
  const modeSelector = document.getElementById('mode-selector');
  const langSelector = document.getElementById('lang-selector');
  const langWrapper = document.getElementById('lang-wrapper');
  const codeEditorContainer = document.getElementById('code-editor');
  const body = document.body;

  let history = [];
  let editor = null;

  const saved = localStorage.getItem('note');
  if (saved) textarea.value = saved;

  updateWordCount();
  history.push(textarea.value);

  function updateWordCount() {
    const content = getCurrentText().trim();
    const words = content ? content.split(/\s+/).length : 0;
    wordCount.textContent = `Words: ${words}`;
  }

  function getCurrentText() {
    return editor ? editor.getValue() : textarea.value;
  }

  textarea.addEventListener('input', () => {
    localStorage.setItem('note', textarea.value);
    history.push(textarea.value);
    updateWordCount();
  });

  darkToggle.addEventListener('click', () => {
    body.classList.toggle('dark');
    if (editor) {
      editor.setOption("theme", body.classList.contains('dark') ? "material-darker" : "default");
    }
  });

  window.undo = function () {
    if (history.length > 1) {
      history.pop();
      const prev = history[history.length - 1];
      if (editor) editor.setValue(prev);
      else textarea.value = prev;
      localStorage.setItem('note', prev);
      updateWordCount();
    }
  };

  window.clearNote = function () {
    if (confirm("Clear everything?")) {
      if (editor) editor.setValue("");
      else textarea.value = "";
      localStorage.removeItem('note');
      history = [""];
      updateWordCount();
    }
  };

  window.copyText = function () {
    const text = getCurrentText();
    navigator.clipboard.writeText(text).then(() => alert("Copied!"));
  };

  window.downloadNote = function () {
    const text = getCurrentText();
    const blob = new Blob([text], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "note.txt";
    link.click();
  };

  function initEditor(mode) {
  if (mode === "programming") {
    textarea.style.display = "none";
    codeEditorContainer.style.display = "block";
    langWrapper.style.display = "inline-block";

    editor = CodeMirror(codeEditorContainer, {
      value: textarea.value,
      mode: langSelector.value,
      lineNumbers: true,
      theme: body.classList.contains('dark') ? "material-darker" : "default"
    });

    editor.on("change", () => {
      localStorage.setItem('note', editor.getValue());
      history.push(editor.getValue());
      updateWordCount();
    });

  } else {
    if (editor) {
      // Copy code from CodeMirror back to textarea
      const code = editor.getValue();
      textarea.value = code;
      localStorage.setItem('note', code);

      // Destroy CodeMirror editor cleanly
      editor.getWrapperElement().remove();
      editor = null;
    }

    codeEditorContainer.innerHTML = "";
    codeEditorContainer.style.display = "none";
    textarea.style.display = "block";
    langWrapper.style.display = "none";
  }

  updateWordCount();
}


  modeSelector.addEventListener('change', () => initEditor(modeSelector.value));
  langSelector.addEventListener('change', () => {
    if (editor) editor.setOption("mode", langSelector.value);
  });

  initEditor(modeSelector.value);
});
