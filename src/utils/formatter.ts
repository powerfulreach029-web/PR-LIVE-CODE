import beautify from 'js-beautify';

export function formatCode(code: string, language: 'html' | 'css' | 'js'): string {
  try {
    const options = {
      indent_size: 2,
      indent_char: ' ',
      max_preserve_newlines: 2,
      preserve_newlines: true,
      wrap_line_length: 100,
      end_with_newline: false,
    };

    if (language === 'html') {
      return beautify.html(code, {
        ...options,
        indent_inner_html: true,
        extra_liners: [],
      });
    } else if (language === 'css') {
      return beautify.css(code, options);
    } else if (language === 'js') {
      return beautify.js(code, options);
    }
    return code;
  } catch (error) {
    console.error('Erreur lors du formatage du code:', error);
    return code;
  }
}
