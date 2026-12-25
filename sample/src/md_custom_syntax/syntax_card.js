export const cardDirective = {
  level: 'block',
  marker: '::', // ::card[タイトル]{url="..." desc="..."}
  renderer(token) {
    if (token.meta.name !== 'card') return false;
    const { url = '', desc = '' } = token.attrs || {};
    return `<md-card url="${url}" desc="${desc}">${token.text}</md-card>`;
  },
};
