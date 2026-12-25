export const buttonDirective = {
  level: 'inline',
  marker: ':', // :button[ラベル]{variant="primary" copy="..." href="..."}
  renderer(token) {
    if (token.meta.name !== 'button') return false;
    const { variant = 'default', copy = '', href = '' } = token.attrs || {};
    return `<md-button variant="${variant}" copy="${copy}" href="${href}">${token.text}</md-button>`;
  },
};
