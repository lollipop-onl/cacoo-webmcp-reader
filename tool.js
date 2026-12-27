document.modelContext.registerTool({
  name: 'cacoo_read_text',
  description: [
    'Read the text on the Cacoo sheet that is currently open, with positions and sizes.',
    'Returns one item per text box, such as a sticky note or heading, including those outside the visible area.',
    'x and y are the top-left corner in sheet coordinates; x increases to the right and y increases downward.',
    'Use the positions to tell which heading a sticky note belongs to.',
  ].join('\n'),
  inputSchema: { type: 'object', properties: {} },
  annotations: { readOnlyHint: true, untrustedContentHint: true },

  execute() {
    const sheet = document.querySelector('.shape-layer');
    const screenToSheet = sheet.getScreenCTM().inverse();
    // 整数に丸めると、1049.5 のような座標が拡大率によって 1049 にも 1050 にもなる
    const round = (value) => Number(value.toFixed(1));

    return Array.from(sheet.querySelectorAll('foreignObject'), (box) => {
      const { e: x, f: y } = screenToSheet.multiply(box.getScreenCTM());
      return {
        text: box.firstElementChild.innerText.trim(),
        x: round(x),
        y: round(y),
        width: round(box.width.baseVal.value),
        height: round(box.height.baseVal.value),
      };
    }).filter(({ text }) => text !== '');
  },
});
