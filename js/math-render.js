/**
 * 安全數學公式與富文本 DOM 渲染器（零 innerHTML，防範 XSS）
 * 支援區塊公式 $$...$$、行內公式 $...$ 與粗體 **...**
 */
(function () {
  function renderBoldText(parent, text) {
    const boldRegex = /\*\*([^*]+)\*\*/g;
    let lastIdx = 0;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        parent.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }
      const strong = document.createElement('strong');
      strong.textContent = match[1];
      parent.appendChild(strong);
      lastIdx = boldRegex.lastIndex;
    }

    if (lastIdx < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
  }

  function renderLatexNode(tex, displayMode) {
    const el = document.createElement(displayMode ? 'div' : 'span');
    el.className = displayMode ? 'math-display-block' : 'math-inline';

    if (window.katex && typeof window.katex.render === 'function') {
      try {
        window.katex.render(tex, el, {
          displayMode: displayMode,
          throwOnError: false,
          strict: false
        });
        return el;
      } catch (_err) {
        // 離線或語法例外時退回純文字顯示
      }
    }

    el.textContent = tex;
    el.classList.add('math-fallback');
    return el;
  }

  function appendRichText(container, text) {
    if (!text) return;
    // 優先匹配 $$...$$，再匹配 $...$
    const tokenRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
    let lastIdx = 0;
    let match;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        renderBoldText(container, text.slice(lastIdx, match.index));
      }
      const token = match[0];
      if (token.startsWith('$$') && token.endsWith('$$')) {
        const tex = token.slice(2, -2).trim();
        container.appendChild(renderLatexNode(tex, true));
      } else {
        const tex = token.slice(1, -1).trim();
        container.appendChild(renderLatexNode(tex, false));
      }
      lastIdx = tokenRegex.lastIndex;
    }

    if (lastIdx < text.length) {
      renderBoldText(container, text.slice(lastIdx));
    }
  }

  function createRichElement(tagName, text, className) {
    const el = document.createElement(tagName);
    if (className) el.className = className;
    appendRichText(el, text);
    return el;
  }

  window.MathRender = {
    appendRichText,
    createRichElement
  };
})();
