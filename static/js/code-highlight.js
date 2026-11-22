// Load syntax grammars only on pages whose visible content uses them.
const initialize = () => {
  if (document.querySelector('code.language-stata')) {
    import('./stata-highlight.js').catch(error => console.warn('Stata highlighting unavailable.', error));
  }
  if (document.querySelector('code.language-spss')) {
    import('./spss-highlight.js').catch(error => console.warn('SPSS highlighting unavailable.', error));
  }
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize, { once: true });
} else {
  initialize();
}
